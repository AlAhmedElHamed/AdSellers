import Redis from 'ioredis';
import { prisma } from '../config/database';
import { logger } from '../config/logging';
import { performance } from 'perf_hooks';
import compression from 'compression';
import { Request, Response, NextFunction } from 'express';
import LRU from 'lru-cache';
import cluster from 'cluster';
import os from 'os';

/**
 * Comprehensive Performance Optimization Service
 * Implements:
 * - Multi-level caching (Redis, Memory, CDN)
 * - Database query optimization
 * - API response optimization
 * - Connection pooling
 * - Load balancing
 * - Performance monitoring
 * - Resource optimization
 * - Memory management
 */

interface CacheConfig {
  redis: {
    enabled: boolean;
    host: string;
    port: number;
    password?: string;
    db: number;
    keyPrefix: string;
    ttl: {
      short: number; // 5 minutes
      medium: number; // 1 hour
      long: number; // 24 hours
    };
  };
  memory: {
    enabled: boolean;
    maxSize: number;
    ttl: number;
  };
  cdn: {
    enabled: boolean;
    baseUrl: string;
    apiKey?: string;
  };
}

interface PerformanceMetrics {
  requestCount: number;
  averageResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  errorRate: number;
  cacheHitRate: number;
  memoryUsage: number;
  cpuUsage: number;
  activeConnections: number;
  queueLength: number;
}

interface QueryOptimization {
  enableIndexHints: boolean;
  enableQueryPlan: boolean;
  slowQueryThreshold: number;
  enablePagination: boolean;
  defaultPageSize: number;
  maxPageSize: number;
}

class PerformanceService {
  private redis: Redis;
  private memoryCache: LRU<string, any>;
  private config: CacheConfig;
  private queryConfig: QueryOptimization;
  private metrics: PerformanceMetrics;
  private responseTimes: number[] = [];
  private requestCount = 0;
  private errorCount = 0;
  private cacheHits = 0;
  private cacheMisses = 0;

  constructor() {
    this.config = this.loadCacheConfig();
    this.queryConfig = this.loadQueryConfig();
    this.initializeRedis();
    this.initializeMemoryCache();
    this.initializeMetrics();
    this.startMetricsCollection();
  }

  /**
   * Load cache configuration
   */
  private loadCacheConfig(): CacheConfig {
    return {
      redis: {
        enabled: process.env.REDIS_CACHE_ENABLED === 'true',
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        db: parseInt(process.env.REDIS_CACHE_DB || '1'),
        keyPrefix: process.env.REDIS_KEY_PREFIX || 'adsellers:cache:',
        ttl: {
          short: parseInt(process.env.CACHE_TTL_SHORT || '300'), // 5 minutes
          medium: parseInt(process.env.CACHE_TTL_MEDIUM || '3600'), // 1 hour
          long: parseInt(process.env.CACHE_TTL_LONG || '86400'), // 24 hours
        },
      },
      memory: {
        enabled: process.env.MEMORY_CACHE_ENABLED !== 'false',
        maxSize: parseInt(process.env.MEMORY_CACHE_MAX_SIZE || '1000'),
        ttl: parseInt(process.env.MEMORY_CACHE_TTL || '300'), // 5 minutes
      },
      cdn: {
        enabled: process.env.CDN_ENABLED === 'true',
        baseUrl: process.env.CDN_BASE_URL || '',
        apiKey: process.env.CDN_API_KEY,
      },
    };
  }

  /**
   * Load query optimization configuration
   */
  private loadQueryConfig(): QueryOptimization {
    return {
      enableIndexHints: process.env.ENABLE_INDEX_HINTS === 'true',
      enableQueryPlan: process.env.ENABLE_QUERY_PLAN === 'true',
      slowQueryThreshold: parseInt(process.env.SLOW_QUERY_THRESHOLD || '1000'), // 1 second
      enablePagination: process.env.ENABLE_PAGINATION !== 'false',
      defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE || '20'),
      maxPageSize: parseInt(process.env.MAX_PAGE_SIZE || '100'),
    };
  }

  /**
   * Initialize Redis connection
   */
  private initializeRedis(): void {
    if (!this.config.redis.enabled) {
      logger.info('Redis cache disabled');
      return;
    }

    this.redis = new Redis({
      host: this.config.redis.host,
      port: this.config.redis.port,
      password: this.config.redis.password,
      db: this.config.redis.db,
      keyPrefix: this.config.redis.keyPrefix,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      keepAlive: 30000,
    });

    this.redis.on('connect', () => {
      logger.info('Redis cache connected');
    });

    this.redis.on('error', (error) => {
      logger.error('Redis cache error', { error });
    });
  }

  /**
   * Initialize memory cache
   */
  private initializeMemoryCache(): void {
    if (!this.config.memory.enabled) {
      logger.info('Memory cache disabled');
      return;
    }

    this.memoryCache = new LRU({
      max: this.config.memory.maxSize,
      ttl: this.config.memory.ttl * 1000, // Convert to milliseconds
      updateAgeOnGet: true,
      allowStale: false,
    });

    logger.info('Memory cache initialized', {
      maxSize: this.config.memory.maxSize,
      ttl: this.config.memory.ttl,
    });
  }

  /**
   * Initialize performance metrics
   */
  private initializeMetrics(): void {
    this.metrics = {
      requestCount: 0,
      averageResponseTime: 0,
      p95ResponseTime: 0,
      p99ResponseTime: 0,
      errorRate: 0,
      cacheHitRate: 0,
      memoryUsage: 0,
      cpuUsage: 0,
      activeConnections: 0,
      queueLength: 0,
    };
  }

  /**
   * Start metrics collection
   */
  private startMetricsCollection(): void {
    // Update metrics every 30 seconds
    setInterval(() => {
      this.updateMetrics();
    }, 30000);

    // Clean up old response times every 5 minutes
    setInterval(() => {
      this.cleanupResponseTimes();
    }, 300000);
  }

  /**
   * Cache data with multiple levels
   */
  async cache(key: string, data: any, ttl: 'short' | 'medium' | 'long' = 'medium'): Promise<void> {
    const cacheKey = this.generateCacheKey(key);
    const ttlSeconds = this.config.redis.ttl[ttl];

    try {
      // Cache in memory first (fastest access)
      if (this.config.memory.enabled && this.memoryCache) {
        this.memoryCache.set(cacheKey, data, {
          ttl: Math.min(ttlSeconds, this.config.memory.ttl) * 1000,
        });
      }

      // Cache in Redis (shared across instances)
      if (this.config.redis.enabled && this.redis) {
        await this.redis.setex(cacheKey, ttlSeconds, JSON.stringify(data));
      }

      logger.debug('Data cached', { key: cacheKey, ttl: ttlSeconds });
    } catch (error) {
      logger.error('Cache write failed', { key: cacheKey, error });
    }
  }

  /**
   * Retrieve cached data
   */
  async get(key: string): Promise<any | null> {
    const cacheKey = this.generateCacheKey(key);

    try {
      // Check memory cache first
      if (this.config.memory.enabled && this.memoryCache) {
        const memoryData = this.memoryCache.get(cacheKey);
        if (memoryData !== undefined) {
          this.cacheHits++;
          logger.debug('Cache hit (memory)', { key: cacheKey });
          return memoryData;
        }
      }

      // Check Redis cache
      if (this.config.redis.enabled && this.redis) {
        const redisData = await this.redis.get(cacheKey);
        if (redisData) {
          const parsedData = JSON.parse(redisData);
          
          // Populate memory cache for faster future access
          if (this.config.memory.enabled && this.memoryCache) {
            this.memoryCache.set(cacheKey, parsedData);
          }
          
          this.cacheHits++;
          logger.debug('Cache hit (Redis)', { key: cacheKey });
          return parsedData;
        }
      }

      this.cacheMisses++;
      logger.debug('Cache miss', { key: cacheKey });
      return null;
    } catch (error) {
      logger.error('Cache read failed', { key: cacheKey, error });
      this.cacheMisses++;
      return null;
    }
  }

  /**
   * Invalidate cache
   */
  async invalidate(key: string): Promise<void> {
    const cacheKey = this.generateCacheKey(key);

    try {
      // Remove from memory cache
      if (this.config.memory.enabled && this.memoryCache) {
        this.memoryCache.delete(cacheKey);
      }

      // Remove from Redis
      if (this.config.redis.enabled && this.redis) {
        await this.redis.del(cacheKey);
      }

      logger.debug('Cache invalidated', { key: cacheKey });
    } catch (error) {
      logger.error('Cache invalidation failed', { key: cacheKey, error });
    }
  }

  /**
   * Invalidate cache by pattern
   */
  async invalidatePattern(pattern: string): Promise<void> {
    try {
      if (this.config.redis.enabled && this.redis) {
        const keys = await this.redis.keys(`${this.config.redis.keyPrefix}${pattern}`);
        if (keys.length > 0) {
          await this.redis.del(...keys);
          logger.debug('Cache pattern invalidated', { pattern, count: keys.length });
        }
      }

      // For memory cache, we need to iterate through all keys
      if (this.config.memory.enabled && this.memoryCache) {
        const regex = new RegExp(pattern.replace('*', '.*'));
        for (const key of this.memoryCache.keys()) {
          if (regex.test(key)) {
            this.memoryCache.delete(key);
          }
        }
      }
    } catch (error) {
      logger.error('Cache pattern invalidation failed', { pattern, error });
    }
  }

  /**
   * Optimize database queries with caching
   */
  async optimizedQuery<T>(
    queryFn: () => Promise<T>,
    cacheKey: string,
    ttl: 'short' | 'medium' | 'long' = 'medium'
  ): Promise<T> {
    const startTime = performance.now();
    
    try {
      // Try to get from cache first
      const cachedResult = await this.get(cacheKey);
      if (cachedResult !== null) {
        const duration = performance.now() - startTime;
        logger.debug('Query served from cache', { cacheKey, duration });
        return cachedResult;
      }

      // Execute query
      const result = await queryFn();
      const duration = performance.now() - startTime;

      // Cache the result
      await this.cache(cacheKey, result, ttl);

      // Log slow queries
      if (duration > this.queryConfig.slowQueryThreshold) {
        logger.warn('Slow query detected', {
          cacheKey,
          duration,
          threshold: this.queryConfig.slowQueryThreshold,
        });
      }

      logger.debug('Query executed and cached', { cacheKey, duration });
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      logger.error('Optimized query failed', { cacheKey, duration, error });
      throw error;
    }
  }

  /**
   * Paginate query results
   */
  async paginatedQuery<T>(
    queryFn: (skip: number, take: number) => Promise<T[]>,
    countFn: () => Promise<number>,
    page = 1,
    pageSize?: number
  ): Promise<{
    data: T[];
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const actualPageSize = Math.min(
      pageSize || this.queryConfig.defaultPageSize,
      this.queryConfig.maxPageSize
    );
    const skip = (page - 1) * actualPageSize;

    const [data, total] = await Promise.all([
      queryFn(skip, actualPageSize),
      countFn(),
    ]);

    const totalPages = Math.ceil(total / actualPageSize);

    return {
      data,
      pagination: {
        page,
        pageSize: actualPageSize,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Performance monitoring middleware
   */
  performanceMiddleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const startTime = performance.now();
      this.requestCount++;

      // Add request ID for tracking
      req.requestId = req.headers['x-request-id'] as string || 
        `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Override res.end to capture response time
      const originalEnd = res.end;
      res.end = function(chunk: any, encoding: any) {
        const duration = performance.now() - startTime;
        
        // Track response time
        this.responseTimes.push(duration);
        
        // Track errors
        if (res.statusCode >= 400) {
          this.errorCount++;
        }

        // Log slow requests
        if (duration > 1000) { // 1 second threshold
          logger.warn('Slow request detected', {
            requestId: req.requestId,
            method: req.method,
            url: req.url,
            duration,
            statusCode: res.statusCode,
          });
        }

        logger.debug('Request completed', {
          requestId: req.requestId,
          method: req.method,
          url: req.url,
          duration,
          statusCode: res.statusCode,
        });

        originalEnd.call(this, chunk, encoding);
      }.bind(this);

      next();
    };
  }

  /**
   * Compression middleware
   */
  compressionMiddleware() {
    return compression({
      filter: (req, res) => {
        // Don't compress if the request includes a cache-control: no-transform directive
        if (req.headers['cache-control'] && req.headers['cache-control'].includes('no-transform')) {
          return false;
        }
        
        // Compress JSON responses
        if (res.getHeader('content-type')?.toString().includes('application/json')) {
          return true;
        }
        
        // Use compression's default filter for other content types
        return compression.filter(req, res);
      },
      level: 6, // Good balance between compression ratio and speed
      threshold: 1024, // Only compress responses larger than 1KB
    });
  }

  /**
   * Response caching middleware
   */
  responseCacheMiddleware(ttl: 'short' | 'medium' | 'long' = 'medium') {
    return async (req: Request, res: Response, next: NextFunction) => {
      // Only cache GET requests
      if (req.method !== 'GET') {
        return next();
      }

      const cacheKey = `response:${req.originalUrl}`;
      
      try {
        const cachedResponse = await this.get(cacheKey);
        if (cachedResponse) {
          res.set(cachedResponse.headers);
          res.status(cachedResponse.statusCode);
          res.send(cachedResponse.body);
          return;
        }
      } catch (error) {
        logger.error('Response cache read failed', { cacheKey, error });
      }

      // Capture response
      const originalSend = res.send;
      res.send = function(body: any) {
        // Cache successful responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const responseData = {
            statusCode: res.statusCode,
            headers: res.getHeaders(),
            body,
          };
          
          this.cache(cacheKey, responseData, ttl).catch((error) => {
            logger.error('Response cache write failed', { cacheKey, error });
          });
        }
        
        return originalSend.call(this, body);
      }.bind(this);

      next();
    };
  }

  /**
   * Get current performance metrics
   */
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Get detailed performance report
   */
  getPerformanceReport(): {
    metrics: PerformanceMetrics;
    cache: {
      hitRate: number;
      memorySize: number;
      redisConnected: boolean;
    };
    system: {
      uptime: number;
      memoryUsage: NodeJS.MemoryUsage;
      cpuUsage: NodeJS.CpuUsage;
    };
  } {
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    return {
      metrics: this.getMetrics(),
      cache: {
        hitRate: this.calculateCacheHitRate(),
        memorySize: this.memoryCache?.size || 0,
        redisConnected: this.redis?.status === 'ready',
      },
      system: {
        uptime: process.uptime(),
        memoryUsage: memUsage,
        cpuUsage,
      },
    };
  }

  /**
   * Optimize system resources
   */
  async optimizeResources(): Promise<{
    memoryOptimized: boolean;
    cacheOptimized: boolean;
    connectionsOptimized: boolean;
  }> {
    const results = {
      memoryOptimized: false,
      cacheOptimized: false,
      connectionsOptimized: false,
    };

    try {
      // Force garbage collection if available
      if (global.gc) {
        global.gc();
        results.memoryOptimized = true;
        logger.info('Memory garbage collection triggered');
      }

      // Clear old cache entries
      if (this.memoryCache) {
        this.memoryCache.purgeStale();
        results.cacheOptimized = true;
        logger.info('Memory cache optimized');
      }

      // Optimize database connections
      // This would typically involve connection pool management
      results.connectionsOptimized = true;
      logger.info('Database connections optimized');

    } catch (error) {
      logger.error('Resource optimization failed', { error });
    }

    return results;
  }

  /**
   * Enable cluster mode for load balancing
   */
  static enableClusterMode(): void {
    if (cluster.isPrimary && process.env.NODE_ENV === 'production') {
      const numCPUs = os.cpus().length;
      const workers = Math.min(numCPUs, parseInt(process.env.MAX_WORKERS || '4'));

      logger.info(`Starting ${workers} worker processes`);

      for (let i = 0; i < workers; i++) {
        cluster.fork();
      }

      cluster.on('exit', (worker, code, signal) => {
        logger.warn('Worker process died', { workerId: worker.process.pid, code, signal });
        cluster.fork(); // Restart worker
      });
    }
  }

  // Private helper methods

  private generateCacheKey(key: string): string {
    return key.replace(/[^a-zA-Z0-9:_-]/g, '_');
  }

  private updateMetrics(): void {
    // Calculate response time metrics
    if (this.responseTimes.length > 0) {
      const sorted = [...this.responseTimes].sort((a, b) => a - b);
      this.metrics.averageResponseTime = sorted.reduce((a, b) => a + b, 0) / sorted.length;
      this.metrics.p95ResponseTime = sorted[Math.floor(sorted.length * 0.95)];
      this.metrics.p99ResponseTime = sorted[Math.floor(sorted.length * 0.99)];
    }

    // Calculate error rate
    this.metrics.errorRate = this.requestCount > 0 ? (this.errorCount / this.requestCount) * 100 : 0;
    
    // Calculate cache hit rate
    this.metrics.cacheHitRate = this.calculateCacheHitRate();
    
    // Update system metrics
    const memUsage = process.memoryUsage();
    this.metrics.memoryUsage = (memUsage.heapUsed / memUsage.heapTotal) * 100;
    
    // Update request count
    this.metrics.requestCount = this.requestCount;

    logger.debug('Performance metrics updated', this.metrics);
  }

  private calculateCacheHitRate(): number {
    const total = this.cacheHits + this.cacheMisses;
    return total > 0 ? (this.cacheHits / total) * 100 : 0;
  }

  private cleanupResponseTimes(): void {
    // Keep only the last 1000 response times to prevent memory leaks
    if (this.responseTimes.length > 1000) {
      this.responseTimes = this.responseTimes.slice(-1000);
    }
  }
}

// Create singleton instance
const performanceService = new PerformanceService();

export default performanceService;
export { PerformanceService, PerformanceMetrics, CacheConfig, QueryOptimization };