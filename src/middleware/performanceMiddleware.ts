/**
 * Performance Middleware
 * Automatically implements caching, monitoring, and optimization for API routes
 */

import { Request, Response, NextFunction } from 'express';
import { performance } from 'perf_hooks';
import { logger } from '../utils/logger';
import { performanceOptimizationService } from '../services/PerformanceOptimizationService';
import { cacheService } from '../config/redis';

// Performance middleware options
export interface PerformanceMiddlewareOptions {
  enableCaching?: boolean;
  cacheTTL?: number;
  cacheKeyGenerator?: (req: Request) => string;
  skipCacheForMethods?: string[];
  enableMetrics?: boolean;
  slowRequestThreshold?: number; // milliseconds
  enableCompression?: boolean;
  rateLimitByUser?: boolean;
}

// Request performance data
interface RequestPerformanceData {
  startTime: number;
  endTime?: number;
  duration?: number;
  cacheHit?: boolean;
  userId?: string;
  route?: string;
  method?: string;
}

// Extend Request interface to include performance data
declare global {
  namespace Express {
    interface Request {
      performanceData?: RequestPerformanceData;
    }
  }
}

/**
 * Default cache key generator
 */
function defaultCacheKeyGenerator(req: Request): string {
  const userId = req.user?.id || 'anonymous';
  const route = req.route?.path || req.path;
  const method = req.method;
  const query = JSON.stringify(req.query);
  const body = req.method === 'GET' ? '' : JSON.stringify(req.body);
  
  return `api:${method}:${route}:${userId}:${Buffer.from(query + body).toString('base64')}`;
}

/**
 * Performance monitoring middleware
 */
export function performanceMonitoring(
  options: PerformanceMiddlewareOptions = {}
) {
  const {
    enableMetrics = true,
    slowRequestThreshold = 1000,
  } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    if (!enableMetrics) {
      return next();
    }

    const startTime = performance.now();
    
    req.performanceData = {
      startTime,
      userId: req.user?.id,
      route: req.route?.path || req.path,
      method: req.method,
    };

    // Override res.end to capture response time
    const originalEnd = res.end;
    res.end = function(chunk?: any, encoding?: any) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (req.performanceData) {
        req.performanceData.endTime = endTime;
        req.performanceData.duration = duration;
      }

      // Log slow requests
      if (duration > slowRequestThreshold) {
        logger.warn('Slow API request detected', {
          method: req.method,
          path: req.path,
          duration: `${duration.toFixed(2)}ms`,
          userId: req.user?.id,
          userAgent: req.get('User-Agent'),
          ip: req.ip,
        });
      }

      // Log performance metrics
      logger.debug('API request completed', {
        method: req.method,
        path: req.path,
        duration: `${duration.toFixed(2)}ms`,
        statusCode: res.statusCode,
        cacheHit: req.performanceData?.cacheHit || false,
      });

      return originalEnd.call(this, chunk, encoding);
    };

    next();
  };
}

/**
 * API response caching middleware
 */
export function apiCaching(
  options: PerformanceMiddlewareOptions = {}
) {
  const {
    enableCaching = true,
    cacheTTL = 300, // 5 minutes default
    cacheKeyGenerator = defaultCacheKeyGenerator,
    skipCacheForMethods = ['POST', 'PUT', 'DELETE', 'PATCH'],
    enableCompression = true,
  } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    if (!enableCaching || skipCacheForMethods.includes(req.method)) {
      return next();
    }

    try {
      const cacheKey = cacheKeyGenerator(req);
      
      // Try to get cached response
      const cachedResponse = await performanceOptimizationService.getCachedAPIResponse(cacheKey);
      
      if (cachedResponse) {
        if (req.performanceData) {
          req.performanceData.cacheHit = true;
        }
        
        logger.debug('Serving cached response', {
          cacheKey,
          method: req.method,
          path: req.path,
        });
        
        // Set cache headers
        res.set({
          'X-Cache': 'HIT',
          'X-Cache-Key': cacheKey,
          'Cache-Control': `public, max-age=${cacheTTL}`,
        });
        
        return res.json(cachedResponse);
      }

      // Cache miss - continue to route handler
      if (req.performanceData) {
        req.performanceData.cacheHit = false;
      }

      // Override res.json to cache the response
      const originalJson = res.json;
      res.json = function(data: any) {
        // Only cache successful responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // Cache the response asynchronously
          performanceOptimizationService.cacheAPIResponse(
            cacheKey,
            data,
            {
              ttl: cacheTTL,
              compress: enableCompression,
              tags: ['api', req.method.toLowerCase()],
              priority: 'medium',
            }
          ).catch(error => {
            logger.error('Failed to cache API response', { cacheKey, error });
          });
        }

        // Set cache headers
        res.set({
          'X-Cache': 'MISS',
          'X-Cache-Key': cacheKey,
          'Cache-Control': `public, max-age=${cacheTTL}`,
        });

        return originalJson.call(this, data);
      };

      next();
    } catch (error) {
      logger.error('API caching middleware error', { error });
      next(); // Continue without caching on error
    }
  };
}

/**
 * Rate limiting middleware based on user
 */
export function userRateLimit(
  options: PerformanceMiddlewareOptions = {}
) {
  const {
    rateLimitByUser = true,
  } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    if (!rateLimitByUser) {
      return next();
    }

    try {
      const userId = req.user?.id || req.ip;
      const rateLimitKey = `rate_limit:${userId}:${req.path}`;
      const windowSize = 60; // 1 minute window
      const maxRequests = 100; // Max requests per window

      // Get current request count
      const currentCount = await cacheService.get(rateLimitKey) || 0;
      
      if (Number(currentCount) >= maxRequests) {
        logger.warn('Rate limit exceeded', {
          userId,
          path: req.path,
          currentCount,
          maxRequests,
        });
        
        return res.status(429).json({
          error: 'Rate limit exceeded',
          retryAfter: windowSize,
        });
      }

      // Increment counter
      await cacheService.set(rateLimitKey, Number(currentCount) + 1, windowSize);
      
      // Set rate limit headers
      res.set({
        'X-RateLimit-Limit': maxRequests.toString(),
        'X-RateLimit-Remaining': (maxRequests - Number(currentCount) - 1).toString(),
        'X-RateLimit-Reset': new Date(Date.now() + windowSize * 1000).toISOString(),
      });

      next();
    } catch (error) {
      logger.error('Rate limiting middleware error', { error });
      next(); // Continue without rate limiting on error
    }
  };
}

/**
 * Combined performance middleware
 */
export function performanceMiddleware(
  options: PerformanceMiddlewareOptions = {}
) {
  return [
    performanceMonitoring(options),
    apiCaching(options),
    userRateLimit(options),
  ];
}

/**
 * Cache invalidation middleware for write operations
 */
export function cacheInvalidation(
  patterns: string[] = []
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Only invalidate cache for write operations
    if (!['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      return next();
    }

    // Override res.end to invalidate cache after successful response
    const originalEnd = res.end;
    res.end = function(chunk?: any, encoding?: any) {
      // Only invalidate cache for successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // Invalidate cache patterns asynchronously
        Promise.all(
          patterns.map(pattern => 
            performanceOptimizationService.clearCacheByTags([pattern])
          )
        ).catch(error => {
          logger.error('Cache invalidation failed', { patterns, error });
        });

        // Also invalidate user-specific cache
        if (req.user?.id) {
          performanceOptimizationService.clearCacheByTags([`user:${req.user.id}`])
            .catch(error => {
              logger.error('User cache invalidation failed', { userId: req.user?.id, error });
            });
        }
      }

      return originalEnd.call(this, chunk, encoding);
    };

    next();
  };
}

/**
 * Middleware to add performance headers
 */
export function performanceHeaders() {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    // Set static headers immediately
    res.set('X-Powered-By', 'AdSellers-Optimized');
    
    // Override res.end to add response time header before sending
    const originalEnd = res.end;
    res.end = function(chunk?: any, encoding?: any) {
      const duration = Date.now() - startTime;
      
      // Only set header if response hasn't been sent yet
      if (!res.headersSent) {
        res.set('X-Response-Time', `${duration}ms`);
      }
      
      return originalEnd.call(this, chunk, encoding);
    };

    next();
  };
}

export default {
  performanceMiddleware,
  performanceMonitoring,
  apiCaching,
  userRateLimit,
  cacheInvalidation,
  performanceHeaders,
};