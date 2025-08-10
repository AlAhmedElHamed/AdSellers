/**
 * Performance Optimization Service
 * Implements comprehensive performance optimizations for AdSellers
 * - API response caching with Redis
 * - Database query optimization
 * - AI service response caching
 * - Resource optimization
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { cacheService } from '../config/redis';
import { performance } from 'perf_hooks';

// Performance metrics interface
export interface PerformanceMetrics {
  apiResponseTime: number;
  databaseQueryTime: number;
  aiServiceTime: number;
  cacheHitRate: number;
  memoryUsage: number;
  cpuUsage: number;
}

// Cache configuration
export interface CacheConfig {
  ttl: number; // Time to live in seconds
  tags: string[];
  compress: boolean;
  priority: 'low' | 'medium' | 'high';
}

// Database optimization configuration
export interface DatabaseOptimizationConfig {
  enableQueryLogging: boolean;
  slowQueryThreshold: number; // milliseconds
  connectionPoolSize: number;
  queryTimeout: number;
}

export class PerformanceOptimizationService {
  private prisma: PrismaClient;
  private metrics: PerformanceMetrics;
  private cacheHits = 0;
  private cacheMisses = 0;

  constructor() {
    this.prisma = new PrismaClient({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'event', level: 'error' },
        { emit: 'event', level: 'info' },
        { emit: 'event', level: 'warn' },
      ],
    });

    this.metrics = {
      apiResponseTime: 0,
      databaseQueryTime: 0,
      aiServiceTime: 0,
      cacheHitRate: 0,
      memoryUsage: 0,
      cpuUsage: 0,
    };

    this.setupDatabaseLogging();
  }

  /**
   * Setup database query logging and optimization
   */
  private setupDatabaseLogging(): void {
    this.prisma.$on('query', (e: any) => {
      const duration = Number(e.duration || 0);
      this.metrics.databaseQueryTime = duration;

      // Log slow queries
      if (duration > 1000) { // 1 second threshold
        logger.warn('Slow database query detected', {
          query: e.query || 'Unknown query',
          duration: `${duration}ms`,
          params: e.params || [],
        });
      }

      logger.debug('Database query executed', {
        query: (e.query || 'Unknown query').substring(0, 100) + '...',
        duration: `${duration}ms`,
      });
    });
  }

  /**
   * Cache API response with intelligent TTL
   */
  async cacheAPIResponse<T>(
    key: string,
    data: T,
    config: Partial<CacheConfig> = {}
  ): Promise<void> {
    const defaultConfig: CacheConfig = {
      ttl: 300, // 5 minutes
      tags: [],
      compress: true,
      priority: 'medium',
    };

    const finalConfig = { ...defaultConfig, ...config };

    try {
      // Adjust TTL based on data type and priority
      let adjustedTTL = finalConfig.ttl;
      
      if (finalConfig.priority === 'high') {
        adjustedTTL *= 2; // Cache longer for high priority
      } else if (finalConfig.priority === 'low') {
        adjustedTTL *= 0.5; // Cache shorter for low priority
      }

      await cacheService.set(key, data, adjustedTTL);
      
      logger.debug('API response cached', {
        key,
        ttl: adjustedTTL,
        priority: finalConfig.priority,
        tags: finalConfig.tags,
      });
    } catch (error) {
      logger.error('Failed to cache API response', { key, error });
    }
  }

  /**
   * Get cached API response
   */
  async getCachedAPIResponse<T>(key: string): Promise<T | null> {
    try {
      const cached = await cacheService.get(key);
      
      if (cached) {
        this.cacheHits++;
        logger.debug('Cache hit', { key });
        return cached as T;
      } else {
        this.cacheMisses++;
        logger.debug('Cache miss', { key });
        return null;
      }
    } catch (error) {
      logger.error('Failed to get cached response', { key, error });
      this.cacheMisses++;
      return null;
    }
  }

  /**
   * Optimized database query with caching
   */
  async optimizedQuery<T>(
    queryFn: () => Promise<T>,
    cacheKey: string,
    ttl: number = 300
  ): Promise<T> {
    const startTime = performance.now();

    try {
      // Try to get from cache first
      const cached = await this.getCachedAPIResponse<T>(cacheKey);
      if (cached) {
        const endTime = performance.now();
        this.metrics.databaseQueryTime = endTime - startTime;
        return cached;
      }

      // Execute query
      const result = await queryFn();
      const endTime = performance.now();
      this.metrics.databaseQueryTime = endTime - startTime;

      // Cache the result
      await this.cacheAPIResponse(cacheKey, result, { ttl });

      return result;
    } catch (error) {
      const endTime = performance.now();
      this.metrics.databaseQueryTime = endTime - startTime;
      logger.error('Optimized query failed', { cacheKey, error });
      throw error;
    }
  }

  /**
   * Cache AI service response
   */
  async cacheAIResponse(
    serviceType: string,
    input: any,
    response: any,
    ttl: number = 3600 // 1 hour default for AI responses
  ): Promise<void> {
    const cacheKey = `ai:${serviceType}:${this.generateInputHash(input)}`;
    
    await this.cacheAPIResponse(cacheKey, response, {
      ttl,
      tags: ['ai', serviceType],
      priority: 'high',
      compress: true,
    });

    logger.info('AI response cached', {
      serviceType,
      cacheKey,
      ttl,
    });
  }

  /**
   * Get cached AI response
   */
  async getCachedAIResponse(
    serviceType: string,
    input: any
  ): Promise<any | null> {
    const cacheKey = `ai:${serviceType}:${this.generateInputHash(input)}`;
    return await this.getCachedAPIResponse(cacheKey);
  }

  /**
   * Generate hash for input to create cache key
   */
  private generateInputHash(input: any): string {
    const crypto = require('crypto');
    const inputString = JSON.stringify(input);
    return crypto.createHash('md5').update(inputString).digest('hex');
  }

  /**
   * Optimize database indexes
   */
  async optimizeIndexes(): Promise<void> {
    try {
      logger.info('Starting database index optimization');

      // Create indexes for frequently queried fields
      const indexQueries = [
        // User indexes
        'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);',
        'CREATE INDEX IF NOT EXISTS idx_users_created_at ON users("createdAt");',
        'CREATE INDEX IF NOT EXISTS idx_users_subscription ON users("currentPlan", "subscriptionEndsAt");',
        
        // Campaign indexes
        'CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns("userId");',
        'CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);',
        'CREATE INDEX IF NOT EXISTS idx_campaigns_platform ON campaigns(platform);',
        'CREATE INDEX IF NOT EXISTS idx_campaigns_dates ON campaigns("startDate", "endDate");',
        
        // Lead indexes
        'CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads("userId");',
        'CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);',
        'CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);',
        'CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads("createdAt");',
        
        // AI-related indexes
        'CREATE INDEX IF NOT EXISTS idx_ai_website_analyses_user_id ON "AiWebsiteAnalysis"("userId");',
        'CREATE INDEX IF NOT EXISTS idx_ai_recommendations_user_id ON "AiRecommendation"("userId");',
        'CREATE INDEX IF NOT EXISTS idx_ai_recommendations_status ON "AiRecommendation"(status);',
        
        // Performance-critical composite indexes
        'CREATE INDEX IF NOT EXISTS idx_campaigns_user_status ON campaigns("userId", status);',
        'CREATE INDEX IF NOT EXISTS idx_leads_user_status ON leads("userId", status);',
      ];

      for (const query of indexQueries) {
        try {
          await this.prisma.$executeRawUnsafe(query);
          logger.debug('Index created successfully', { query: query.substring(0, 50) + '...' });
        } catch (error: any) {
          // Ignore "already exists" errors
          if (!error.message.includes('already exists')) {
            logger.warn('Failed to create index', { query, error: error.message });
          }
        }
      }

      logger.info('Database index optimization completed');
    } catch (error) {
      logger.error('Database index optimization failed', { error });
      throw error;
    }
  }

  /**
   * Clear cache by tags
   */
  async clearCacheByTags(tags: string[]): Promise<void> {
    try {
      for (const tag of tags) {
        await cacheService.deletePattern(`*:${tag}:*`);
      }
      logger.info('Cache cleared by tags', { tags });
    } catch (error) {
      logger.error('Failed to clear cache by tags', { tags, error });
    }
  }

  /**
   * Get performance metrics
   */
  getMetrics(): PerformanceMetrics {
    const totalRequests = this.cacheHits + this.cacheMisses;
    this.metrics.cacheHitRate = totalRequests > 0 ? (this.cacheHits / totalRequests) * 100 : 0;
    
    // Get memory usage
    const memUsage = process.memoryUsage();
    this.metrics.memoryUsage = memUsage.heapUsed / 1024 / 1024; // MB

    return { ...this.metrics };
  }

  /**
   * Reset performance metrics
   */
  resetMetrics(): void {
    this.cacheHits = 0;
    this.cacheMisses = 0;
    this.metrics = {
      apiResponseTime: 0,
      databaseQueryTime: 0,
      aiServiceTime: 0,
      cacheHitRate: 0,
      memoryUsage: 0,
      cpuUsage: 0,
    };
  }

  /**
   * Warm up cache with frequently accessed data
   */
  async warmUpCache(): Promise<void> {
    try {
      logger.info('Starting cache warm-up');

      // Warm up user data for active users
      const activeUsers = await this.prisma.user.findMany({
        where: {
          updatedAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
          },
        },
        select: { id: true, email: true, name: true, currentPlan: true },
        take: 100,
      });

      for (const user of activeUsers) {
        await this.cacheAPIResponse(`user:${user.id}`, user, {
          ttl: 1800, // 30 minutes
          tags: ['user'],
          priority: 'high',
        });
      }

      // Warm up campaign data
      const activeCampaigns = await this.prisma.campaign.findMany({
        where: {
          status: 'active',
        },
        include: {
          user: { select: { id: true, name: true } },
        },
        take: 50,
      });

      for (const campaign of activeCampaigns) {
        await this.cacheAPIResponse(`campaign:${campaign.id}`, campaign, {
          ttl: 900, // 15 minutes
          tags: ['campaign'],
          priority: 'medium',
        });
      }

      logger.info('Cache warm-up completed', {
        usersWarmed: activeUsers.length,
        campaignsWarmed: activeCampaigns.length,
      });
    } catch (error) {
      logger.error('Cache warm-up failed', { error });
    }
  }

  /**
   * Cleanup expired cache entries
   */
  async cleanupCache(): Promise<void> {
    try {
      logger.info('Starting cache cleanup');
      
      // This would typically be handled by Redis TTL,
      // but we can implement additional cleanup logic here
      
      logger.info('Cache cleanup completed');
    } catch (error) {
      logger.error('Cache cleanup failed', { error });
    }
  }

  /**
   * Disconnect and cleanup
   */
  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

// Export singleton instance
export const performanceOptimizationService = new PerformanceOptimizationService();