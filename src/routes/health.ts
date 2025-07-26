import { Router, Request, Response } from 'express';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';
import { monitoringService } from '../middleware/monitoring';
import Redis from 'ioredis';
import os from 'os';
import process from 'process';
import { performance } from 'perf_hooks';

/**
 * Health Check and System Status Routes
 * Implements comprehensive health monitoring for:
 * - Basic health status
 * - Database connectivity
 * - Redis connectivity
 * - System metrics
 * - Performance metrics
 * - Dependency status
 * - Readiness and liveness probes
 */

const router = Router();
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
});

interface HealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  services: {
    database: ServiceHealth;
    redis: ServiceHealth;
    external_apis: {
      openai: ServiceHealth;
      meta: ServiceHealth;
    };
  };
  metrics: {
    memory: MemoryMetrics;
    cpu: number;
    requests: RequestMetrics;
    errors: ErrorMetrics;
  };
  checks: HealthCheck[];
}

interface ServiceHealth {
  status: 'healthy' | 'unhealthy' | 'degraded';
  responseTime?: number;
  lastCheck: string;
  error?: string;
}

interface MemoryMetrics {
  used: number;
  total: number;
  percentage: number;
  heap: {
    used: number;
    total: number;
  };
}

interface RequestMetrics {
  total: number;
  rate: number;
  averageResponseTime: number;
  p95ResponseTime: number;
}

interface ErrorMetrics {
  total: number;
  rate: number;
  last24h: number;
}

interface HealthCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  time: string;
  output?: string;
}

class HealthService {
  private startTime = Date.now();
  private healthChecks: Map<string, HealthCheck> = new Map();

  /**
   * Basic health check - lightweight endpoint for load balancers
   */
  async basicHealth(): Promise<{ status: string; timestamp: string }> {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Comprehensive health check with all system components
   */
  async fullHealth(): Promise<HealthStatus> {
    const startTime = performance.now();
    
    try {
      // Run all health checks in parallel
      const [dbHealth, redisHealth, externalAPIs, systemMetrics] = await Promise.allSettled([
        this.checkDatabase(),
        this.checkRedis(),
        this.checkExternalAPIs(),
        this.getSystemMetrics(),
      ]);

      const dbStatus = dbHealth.status === 'fulfilled' ? dbHealth.value : { status: 'unhealthy' as const, lastCheck: new Date().toISOString(), error: 'Check failed' };
      const redisStatus = redisHealth.status === 'fulfilled' ? redisHealth.value : { status: 'unhealthy' as const, lastCheck: new Date().toISOString(), error: 'Check failed' };
      const externalStatus = externalAPIs.status === 'fulfilled' ? externalAPIs.value : { openai: { status: 'unhealthy' as const, lastCheck: new Date().toISOString() }, meta: { status: 'unhealthy' as const, lastCheck: new Date().toISOString() } };
      const metrics = systemMetrics.status === 'fulfilled' ? systemMetrics.value : this.getDefaultMetrics();

      // Determine overall status
      const overallStatus = this.determineOverallStatus([
        dbStatus.status,
        redisStatus.status,
        externalStatus.openai.status,
        externalStatus.meta.status,
      ]);

      const healthStatus: HealthStatus = {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        uptime: Date.now() - this.startTime,
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        services: {
          database: dbStatus,
          redis: redisStatus,
          external_apis: externalStatus,
        },
        metrics,
        checks: Array.from(this.healthChecks.values()),
      };

      // Log health check performance
      const duration = performance.now() - startTime;
      logger.info('Health check completed', { duration, status: overallStatus });

      return healthStatus;
    } catch (error) {
      logger.error('Health check failed', { error });
      throw error;
    }
  }

  /**
   * Readiness probe - checks if the application is ready to serve traffic
   */
  async readinessProbe(): Promise<{ status: string; checks: HealthCheck[] }> {
    const checks: HealthCheck[] = [];
    
    try {
      // Database connectivity
      const dbStart = performance.now();
      await prisma.$queryRaw`SELECT 1`;
      checks.push({
        name: 'database',
        status: 'pass',
        time: `${(performance.now() - dbStart).toFixed(2)}ms`,
      });
    } catch (error) {
      checks.push({
        name: 'database',
        status: 'fail',
        time: '0ms',
        output: error instanceof Error ? error.message : 'Database connection failed',
      });
    }

    try {
      // Redis connectivity
      const redisStart = performance.now();
      await redis.ping();
      checks.push({
        name: 'redis',
        status: 'pass',
        time: `${(performance.now() - redisStart).toFixed(2)}ms`,
      });
    } catch (error) {
      checks.push({
        name: 'redis',
        status: 'fail',
        time: '0ms',
        output: error instanceof Error ? error.message : 'Redis connection failed',
      });
    }

    // Check if any critical checks failed
    const hasFailures = checks.some(check => check.status === 'fail');
    
    return {
      status: hasFailures ? 'not_ready' : 'ready',
      checks,
    };
  }

  /**
   * Liveness probe - checks if the application is alive
   */
  async livenessProbe(): Promise<{ status: string; uptime: number }> {
    return {
      status: 'alive',
      uptime: Date.now() - this.startTime,
    };
  }

  /**
   * Database health check
   */
  private async checkDatabase(): Promise<ServiceHealth> {
    const startTime = performance.now();
    
    try {
      // Test basic connectivity
      await prisma.$queryRaw`SELECT 1`;
      
      // Test a simple query
      const userCount = await prisma.user.count();
      
      const responseTime = performance.now() - startTime;
      
      this.healthChecks.set('database', {
        name: 'database',
        status: 'pass',
        time: `${responseTime.toFixed(2)}ms`,
        output: `Connected, ${userCount} users`,
      });
      
      return {
        status: 'healthy',
        responseTime,
        lastCheck: new Date().toISOString(),
      };
    } catch (error) {
      this.healthChecks.set('database', {
        name: 'database',
        status: 'fail',
        time: '0ms',
        output: error instanceof Error ? error.message : 'Database check failed',
      });
      
      return {
        status: 'unhealthy',
        lastCheck: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Database check failed',
      };
    }
  }

  /**
   * Redis health check
   */
  private async checkRedis(): Promise<ServiceHealth> {
    const startTime = performance.now();
    
    try {
      // Test basic connectivity
      const pong = await redis.ping();
      
      if (pong !== 'PONG') {
        throw new Error('Redis ping failed');
      }
      
      // Test set/get operation
      const testKey = `health_check_${Date.now()}`;
      await redis.set(testKey, 'test', 'EX', 10);
      const value = await redis.get(testKey);
      await redis.del(testKey);
      
      if (value !== 'test') {
        throw new Error('Redis set/get test failed');
      }
      
      const responseTime = performance.now() - startTime;
      
      this.healthChecks.set('redis', {
        name: 'redis',
        status: 'pass',
        time: `${responseTime.toFixed(2)}ms`,
        output: 'Connected and operational',
      });
      
      return {
        status: 'healthy',
        responseTime,
        lastCheck: new Date().toISOString(),
      };
    } catch (error) {
      this.healthChecks.set('redis', {
        name: 'redis',
        status: 'fail',
        time: '0ms',
        output: error instanceof Error ? error.message : 'Redis check failed',
      });
      
      return {
        status: 'unhealthy',
        lastCheck: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Redis check failed',
      };
    }
  }

  /**
   * External APIs health check
   */
  private async checkExternalAPIs(): Promise<{ openai: ServiceHealth; meta: ServiceHealth }> {
    const [openaiHealth, metaHealth] = await Promise.allSettled([
      this.checkOpenAI(),
      this.checkMetaAPI(),
    ]);

    return {
      openai: openaiHealth.status === 'fulfilled' ? openaiHealth.value : {
        status: 'unhealthy',
        lastCheck: new Date().toISOString(),
        error: 'Health check failed',
      },
      meta: metaHealth.status === 'fulfilled' ? metaHealth.value : {
        status: 'unhealthy',
        lastCheck: new Date().toISOString(),
        error: 'Health check failed',
      },
    };
  }

  /**
   * OpenAI API health check
   */
  private async checkOpenAI(): Promise<ServiceHealth> {
    const startTime = performance.now();
    
    try {
      // Simple API availability check
      const response = await fetch('https://api.openai.com/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });
      
      const responseTime = performance.now() - startTime;
      
      if (response.ok) {
        this.healthChecks.set('openai', {
          name: 'openai',
          status: 'pass',
          time: `${responseTime.toFixed(2)}ms`,
          output: 'API accessible',
        });
        
        return {
          status: 'healthy',
          responseTime,
          lastCheck: new Date().toISOString(),
        };
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      this.healthChecks.set('openai', {
        name: 'openai',
        status: 'warn',
        time: '0ms',
        output: error instanceof Error ? error.message : 'OpenAI API check failed',
      });
      
      return {
        status: 'degraded',
        lastCheck: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'OpenAI API check failed',
      };
    }
  }

  /**
   * Meta API health check
   */
  private async checkMetaAPI(): Promise<ServiceHealth> {
    const startTime = performance.now();
    
    try {
      // Simple API availability check
      const response = await fetch('https://graph.facebook.com/v18.0/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.META_ACCESS_TOKEN}`,
        },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });
      
      const responseTime = performance.now() - startTime;
      
      if (response.ok || response.status === 400) { // 400 is expected without proper token
        this.healthChecks.set('meta', {
          name: 'meta',
          status: 'pass',
          time: `${responseTime.toFixed(2)}ms`,
          output: 'API accessible',
        });
        
        return {
          status: 'healthy',
          responseTime,
          lastCheck: new Date().toISOString(),
        };
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      this.healthChecks.set('meta', {
        name: 'meta',
        status: 'warn',
        time: '0ms',
        output: error instanceof Error ? error.message : 'Meta API check failed',
      });
      
      return {
        status: 'degraded',
        lastCheck: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Meta API check failed',
      };
    }
  }

  /**
   * Get system metrics
   */
  private async getSystemMetrics(): Promise<HealthStatus['metrics']> {
    const memUsage = process.memoryUsage();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    
    // Get performance metrics from monitoring service
    const performanceMetrics = monitoringService.getMetrics();
    
    return {
      memory: {
        used: usedMem,
        total: totalMem,
        percentage: (usedMem / totalMem) * 100,
        heap: {
          used: memUsage.heapUsed,
          total: memUsage.heapTotal,
        },
      },
      cpu: performanceMetrics.cpuUsage,
      requests: {
        total: performanceMetrics.requestCount,
        rate: performanceMetrics.requestCount / 300, // requests per second (5 min window)
        averageResponseTime: performanceMetrics.averageResponseTime,
        p95ResponseTime: performanceMetrics.p95ResponseTime,
      },
      errors: {
        total: performanceMetrics.errorCount,
        rate: (performanceMetrics.errorCount / performanceMetrics.requestCount) * 100 || 0,
        last24h: await this.getErrorCount24h(),
      },
    };
  }

  /**
   * Get error count for last 24 hours
   */
  private async getErrorCount24h(): Promise<number> {
    try {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      const errorCount = await prisma.systemActivity.count({
        where: {
          type: {
            in: ['ERROR', 'CRITICAL_ERROR', 'SECURITY_VIOLATION'],
          },
          createdAt: {
            gte: yesterday,
          },
        },
      });
      
      return errorCount;
    } catch (error) {
      logger.error('Failed to get 24h error count', { error });
      return 0;
    }
  }

  /**
   * Get default metrics when system metrics fail
   */
  private getDefaultMetrics(): HealthStatus['metrics'] {
    const memUsage = process.memoryUsage();
    
    return {
      memory: {
        used: memUsage.rss,
        total: os.totalmem(),
        percentage: 0,
        heap: {
          used: memUsage.heapUsed,
          total: memUsage.heapTotal,
        },
      },
      cpu: 0,
      requests: {
        total: 0,
        rate: 0,
        averageResponseTime: 0,
        p95ResponseTime: 0,
      },
      errors: {
        total: 0,
        rate: 0,
        last24h: 0,
      },
    };
  }

  /**
   * Determine overall system status
   */
  private determineOverallStatus(statuses: Array<'healthy' | 'unhealthy' | 'degraded'>): 'healthy' | 'unhealthy' | 'degraded' {
    if (statuses.includes('unhealthy')) {
      return 'unhealthy';
    }
    if (statuses.includes('degraded')) {
      return 'degraded';
    }
    return 'healthy';
  }
}

const healthService = new HealthService();

// Routes

/**
 * Basic health check - for load balancers
 * GET /health
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const health = await healthService.basicHealth();
    res.status(200).json(health);
  } catch (error) {
    logger.error('Basic health check failed', { error });
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
    });
  }
});

/**
 * Comprehensive health check
 * GET /health/full
 */
router.get('/full', async (req: Request, res: Response) => {
  try {
    const health = await healthService.fullHealth();
    const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;
    res.status(statusCode).json(health);
  } catch (error) {
    logger.error('Full health check failed', { error });
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
    });
  }
});

/**
 * Readiness probe - for Kubernetes
 * GET /health/ready
 */
router.get('/ready', async (req: Request, res: Response) => {
  try {
    const readiness = await healthService.readinessProbe();
    const statusCode = readiness.status === 'ready' ? 200 : 503;
    res.status(statusCode).json(readiness);
  } catch (error) {
    logger.error('Readiness probe failed', { error });
    res.status(503).json({
      status: 'not_ready',
      error: 'Readiness check failed',
    });
  }
});

/**
 * Liveness probe - for Kubernetes
 * GET /health/live
 */
router.get('/live', async (req: Request, res: Response) => {
  try {
    const liveness = await healthService.livenessProbe();
    res.status(200).json(liveness);
  } catch (error) {
    logger.error('Liveness probe failed', { error });
    res.status(503).json({
      status: 'not_alive',
      error: 'Liveness check failed',
    });
  }
});

/**
 * System metrics endpoint
 * GET /health/metrics
 */
router.get('/metrics', async (req: Request, res: Response) => {
  try {
    const metrics = monitoringService.getDetailedMetrics(req.query.range as string);
    res.status(200).json({
      timestamp: new Date().toISOString(),
      metrics,
    });
  } catch (error) {
    logger.error('Metrics endpoint failed', { error });
    res.status(500).json({
      error: 'Failed to retrieve metrics',
    });
  }
});

export default router;
export { healthService, HealthService };
export type { HealthStatus, ServiceHealth, HealthCheck };