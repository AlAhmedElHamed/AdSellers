import { Request, Response, NextFunction } from 'express';
import { RateLimiterRedis } from 'rate-limiter-flexible';
import Redis from 'ioredis';
import { logger } from '../utils/logger';
import { prisma } from '../config/database';

/**
 * Advanced Rate Limiting Middleware
 * Implements Phase 4 API rate limiting requirements:
 * - User-based rate limiting
 * - IP-based rate limiting
 * - Endpoint-specific limits
 * - Subscription tier-based limits
 * - DDoS protection
 */

interface RateLimitConfig {
  points: number; // Number of requests
  duration: number; // Per duration in seconds
  blockDuration: number; // Block duration in seconds
}

interface UserTierLimits {
  [key: string]: RateLimitConfig;
}

class RateLimitingService {
  private redis: Redis;
  private ipLimiter: RateLimiterRedis;
  private userLimiters: Map<string, RateLimiterRedis> = new Map();
  private endpointLimiters: Map<string, RateLimiterRedis> = new Map();

  // Rate limit configurations by subscription tier
  private readonly tierLimits: UserTierLimits = {
    free: {
      points: 100, // 100 requests
      duration: 3600, // per hour
      blockDuration: 3600, // block for 1 hour
    },
    starter: {
      points: 500, // 500 requests
      duration: 3600, // per hour
      blockDuration: 1800, // block for 30 minutes
    },
    professional: {
      points: 2000, // 2000 requests
      duration: 3600, // per hour
      blockDuration: 900, // block for 15 minutes
    },
    enterprise: {
      points: 10000, // 10000 requests
      duration: 3600, // per hour
      blockDuration: 300, // block for 5 minutes
    },
  };

  // Endpoint-specific rate limits
  private readonly endpointLimits: { [key: string]: RateLimitConfig } = {
    '/api/ai/analyze': {
      points: process.env.NODE_ENV === 'development' ? 1000 : 10, // 1000 in dev, 10 in prod
      duration: 3600, // per hour
      blockDuration: process.env.NODE_ENV === 'development' ? 60 : 3600, // 1 min in dev, 1 hour in prod
    },
    '/api/ai/recommendations': {
      points: process.env.NODE_ENV === 'development' ? 1000 : 20, // 1000 in dev, 20 in prod
      duration: 3600, // per hour
      blockDuration: process.env.NODE_ENV === 'development' ? 60 : 1800, // 1 min in dev, 30 min in prod
    },
    '/api/campaigns/create': {
      points: process.env.NODE_ENV === 'development' ? 1000 : 5, // 1000 in dev, 5 in prod
      duration: 3600, // per hour
      blockDuration: process.env.NODE_ENV === 'development' ? 60 : 3600, // 1 min in dev, 1 hour in prod
    },
    '/api/leads/import': {
      points: process.env.NODE_ENV === 'development' ? 1000 : 3, // 1000 in dev, 3 in prod
      duration: 3600, // per hour
      blockDuration: process.env.NODE_ENV === 'development' ? 60 : 7200, // 1 min in dev, 2 hours in prod
    },
    '/api/auth/login': {
      points: process.env.NODE_ENV === 'development' ? 1000 : 5, // 1000 login attempts in dev, 5 in prod
      duration: process.env.NODE_ENV === 'development' ? 3600 : 900, // per hour in dev, per 15 min in prod
      blockDuration: process.env.NODE_ENV === 'development' ? 10 : 1800, // 10 seconds in dev, 30 min in prod
    },
    '/api/auth/register': {
      points: process.env.NODE_ENV === 'development' ? 1000 : 3, // 1000 in dev, 3 in prod
      duration: 3600, // per hour
      blockDuration: process.env.NODE_ENV === 'development' ? 60 : 3600, // 1 min in dev, 1 hour in prod
    },
  };

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      db: 1, // Use separate DB for rate limiting
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    });

    this.setupLimiters();
  }

  private setupLimiters() {
    // IP-based rate limiter (DDoS protection)
    this.ipLimiter = new RateLimiterRedis({
      storeClient: this.redis,
      keyPrefix: 'rl_ip',
      points: 1000, // 1000 requests
      duration: 3600, // per hour
      blockDuration: 3600, // block for 1 hour
    });

    // Setup user tier limiters
    Object.entries(this.tierLimits).forEach(([tier, config]) => {
      this.userLimiters.set(tier, new RateLimiterRedis({
        storeClient: this.redis,
        keyPrefix: `rl_user_${tier}`,
        points: config.points,
        duration: config.duration,
        blockDuration: config.blockDuration,
      }));
    });

    // Setup endpoint-specific limiters
    Object.entries(this.endpointLimits).forEach(([endpoint, config]) => {
      const key = endpoint.replace(/\//g, '_').replace(/:/g, '_');
      this.endpointLimiters.set(endpoint, new RateLimiterRedis({
        storeClient: this.redis,
        keyPrefix: `rl_endpoint${key}`,
        points: config.points,
        duration: config.duration,
        blockDuration: config.blockDuration,
      }));
    });
  }

  /**
   * Get user's subscription tier
   */
  private async getUserTier(userId: string): Promise<string> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { currentPlan: true },
      });

      return user?.currentPlan?.toLowerCase() || 'free';
    } catch (error) {
      logger.error('Error fetching user tier for rate limiting', { userId, error });
      return 'free'; // Default to most restrictive tier
    }
  }

  /**
   * Check IP-based rate limit
   */
  private async checkIpLimit(ip: string): Promise<void> {
    try {
      await this.ipLimiter.consume(ip);
    } catch (rejRes: any) {
      const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
      throw {
        status: 429,
        message: 'Too many requests from this IP',
        retryAfter: secs,
        type: 'ip_limit',
      };
    }
  }

  /**
   * Check user-based rate limit
   */
  private async checkUserLimit(userId: string): Promise<void> {
    try {
      const tier = await this.getUserTier(userId);
      const limiter = this.userLimiters.get(tier);
      
      if (!limiter) {
        throw new Error(`No rate limiter found for tier: ${tier}`);
      }

      await limiter.consume(userId);
    } catch (rejRes: any) {
      if (rejRes.status) {
        throw rejRes; // Re-throw our custom errors
      }
      
      const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
      throw {
        status: 429,
        message: 'User rate limit exceeded',
        retryAfter: secs,
        type: 'user_limit',
      };
    }
  }

  /**
   * Check endpoint-specific rate limit
   */
  private async checkEndpointLimit(endpoint: string, identifier: string): Promise<void> {
    const limiter = this.endpointLimiters.get(endpoint);
    
    if (!limiter) {
      return; // No specific limit for this endpoint
    }

    try {
      await limiter.consume(identifier);
    } catch (rejRes: any) {
      const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
      throw {
        status: 429,
        message: `Rate limit exceeded for ${endpoint}`,
        retryAfter: secs,
        type: 'endpoint_limit',
        endpoint,
      };
    }
  }

  /**
   * Log rate limit violation
   */
  private async logRateLimitViolation(req: Request, limitType: string, details: any) {
    try {
      await prisma.systemActivity.create({
        data: {
          type: 'RATE_LIMIT_VIOLATION',
          severity: 'MEDIUM',
          description: `Rate limit violation: ${limitType}`,
          metadata: {
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            endpoint: req.path,
            method: req.method,
            userId: req.user?.id,
            limitType,
            ...details,
          },
        },
      });
    } catch (error) {
      logger.error('Failed to log rate limit violation', { error });
    }
  }

  /**
   * Main rate limiting middleware
   */
  async middleware(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ip = req.ip || req.connection.remoteAddress || 'unknown';
      const userId = req.user?.id;
      const endpoint = req.route?.path || req.path;

      // Always check IP-based rate limit (DDoS protection)
      await this.checkIpLimit(ip);

      // Check user-based rate limit if user is authenticated
      if (userId) {
        await this.checkUserLimit(userId);
      }

      // Check endpoint-specific rate limit
      const identifier = userId || ip;
      await this.checkEndpointLimit(endpoint, identifier);

      // Add rate limit headers
      const tier = userId ? await this.getUserTier(userId) : 'free';
      const tierConfig = this.tierLimits[tier];
      
      res.set({
        'X-RateLimit-Limit': tierConfig.points.toString(),
        'X-RateLimit-Window': tierConfig.duration.toString(),
        'X-RateLimit-Policy': `${tierConfig.points};w=${tierConfig.duration}`,
      });

      next();
    } catch (error: any) {
      // Log the violation
      await this.logRateLimitViolation(req, error.type || 'unknown', {
        retryAfter: error.retryAfter,
        endpoint: error.endpoint,
      });

      // Set retry-after header
      if (error.retryAfter) {
        res.set('Retry-After', error.retryAfter.toString());
      }

      // Send rate limit response
      res.status(error.status || 429).json({
        error: 'Rate limit exceeded',
        message: error.message || 'Too many requests',
        type: error.type || 'rate_limit',
        retryAfter: error.retryAfter,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Create rate limiting middleware for specific endpoints
   */
  createEndpointLimiter(config: RateLimitConfig) {
    const limiter = new RateLimiterRedis({
      storeClient: this.redis,
      keyPrefix: 'rl_custom',
      points: config.points,
      duration: config.duration,
      blockDuration: config.blockDuration,
    });

    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        const identifier = req.user?.id || req.ip;
        await limiter.consume(identifier);
        next();
      } catch (rejRes: any) {
        const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
        res.set('Retry-After', secs.toString());
        res.status(429).json({
          error: 'Rate limit exceeded',
          message: 'Custom endpoint rate limit exceeded',
          retryAfter: secs,
          timestamp: new Date().toISOString(),
        });
      }
    };
  }

  /**
   * Get rate limit status for a user
   */
  async getRateLimitStatus(userId: string): Promise<any> {
    try {
      const tier = await this.getUserTier(userId);
      const limiter = this.userLimiters.get(tier);
      
      if (!limiter) {
        return null;
      }

      const res = await limiter.get(userId);
      const tierConfig = this.tierLimits[tier];
      
      return {
        tier,
        limit: tierConfig.points,
        remaining: res ? tierConfig.points - res.hits : tierConfig.points,
        resetTime: res ? new Date(Date.now() + res.msBeforeNext) : null,
        blocked: res ? res.msBeforeNext > 0 && res.hits >= tierConfig.points : false,
      };
    } catch (error) {
      logger.error('Error getting rate limit status', { userId, error });
      return null;
    }
  }

  /**
   * Reset rate limit for a user (admin function)
   */
  async resetUserRateLimit(userId: string): Promise<void> {
    try {
      const tier = await this.getUserTier(userId);
      const limiter = this.userLimiters.get(tier);
      
      if (limiter) {
        await limiter.delete(userId);
        logger.info('Rate limit reset for user', { userId, tier });
      }
    } catch (error) {
      logger.error('Error resetting user rate limit', { userId, error });
      throw error;
    }
  }

  /**
   * Get rate limiting statistics
   */
  async getStatistics(): Promise<any> {
    try {
      const stats = {
        totalViolations: 0,
        violationsByType: {},
        violationsByEndpoint: {},
        topViolatingIPs: [],
        timestamp: new Date(),
      };

      // Get violations from the last 24 hours
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      const violations = await prisma.systemActivity.findMany({
        where: {
          type: 'RATE_LIMIT_VIOLATION',
          createdAt: {
            gte: yesterday,
          },
        },
        select: {
          metadata: true,
          createdAt: true,
        },
      });

      stats.totalViolations = violations.length;

      // Process violations for statistics
      violations.forEach((violation: any) => {
        const metadata = violation.metadata || {};
        const limitType = metadata.limitType || 'unknown';
        const endpoint = metadata.endpoint || 'unknown';
        const ip = metadata.ip || 'unknown';

        // Count by type
        stats.violationsByType[limitType] = (stats.violationsByType[limitType] || 0) + 1;

        // Count by endpoint
        stats.violationsByEndpoint[endpoint] = (stats.violationsByEndpoint[endpoint] || 0) + 1;
      });

      return stats;
    } catch (error) {
      logger.error('Error getting rate limiting statistics', { error });
      throw error;
    }
  }

  /**
   * Cleanup old rate limit data
   */
  async cleanup(): Promise<void> {
    try {
      // Redis automatically handles TTL, but we can clean up old violation logs
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      const deleted = await prisma.systemActivity.deleteMany({
        where: {
          type: 'RATE_LIMIT_VIOLATION',
          createdAt: {
            lt: thirtyDaysAgo,
          },
        },
      });

      logger.info('Rate limiting cleanup completed', { deletedViolations: deleted.count });
    } catch (error) {
      logger.error('Error during rate limiting cleanup', { error });
      throw error;
    }
  }
}

// Create singleton instance
const rateLimitingService = new RateLimitingService();

// Export middleware function
export const rateLimitMiddleware = (req: Request, res: Response, next: NextFunction) => {
  return rateLimitingService.middleware(req, res, next);
};

// Export service for advanced usage
export { rateLimitingService, RateLimitingService };

// Export custom limiter creator
export const createCustomRateLimit = (config: RateLimitConfig) => {
  return rateLimitingService.createEndpointLimiter(config);
};

// Export types
export type { RateLimitConfig, UserTierLimits };