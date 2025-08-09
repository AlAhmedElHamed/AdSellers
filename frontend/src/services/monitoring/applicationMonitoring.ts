import { Request, Response, NextFunction } from 'express';
import { performance } from 'perf_hooks';
import os from 'os';
import { logger } from '../../utils/logger';
import { prisma } from '../../config/database';
import { Redis } from 'ioredis';

/**
 * Application Performance Monitoring Service
 * Implements Phase 4 monitoring and observability requirements:
 * - Application performance metrics
 * - Error tracking and alerting
 * - Health checks
 * - Resource monitoring
 * - Custom metrics collection
 * - Real-time dashboards
 */

interface MetricData {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  tags?: Record<string, string>;
}

interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  responseTime: number;
  error?: string;
  details?: any;
}

interface PerformanceMetrics {
  requestCount: number;
  averageResponseTime: number;
  errorRate: number;
  throughput: number;
  activeConnections: number;
  memoryUsage: NodeJS.MemoryUsage;
  cpuUsage: number;
}

class ApplicationMonitoringService {
  private redis: Redis;
  private metrics: Map<string, MetricData[]> = new Map();
  private requestMetrics: Map<string, { count: number; totalTime: number; errors: number }> = new Map();
  private healthChecks: Map<string, () => Promise<HealthCheckResult>> = new Map();
  private alertThresholds: Map<string, { warning: number; critical: number }> = new Map();
  private isMonitoring = false;
  private monitoringInterval?: NodeJS.Timeout;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      db: 2, // Use separate DB for monitoring
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    });

    this.setupDefaultHealthChecks();
    this.setupDefaultAlertThresholds();
    this.startMonitoring();
  }

  /**
   * Setup default health checks
   */
  private setupDefaultHealthChecks() {
    // Database health check
    this.healthChecks.set('database', async () => {
      const start = performance.now();
      try {
        await prisma.$queryRaw`SELECT 1`;
        return {
          service: 'database',
          status: 'healthy' as const,
          responseTime: performance.now() - start,
        };
      } catch (error: any) {
        return {
          service: 'database',
          status: 'unhealthy' as const,
          responseTime: performance.now() - start,
          error: error.message,
        };
      }
    });

    // Redis health check
    this.healthChecks.set('redis', async () => {
      const start = performance.now();
      try {
        await this.redis.ping();
        return {
          service: 'redis',
          status: 'healthy' as const,
          responseTime: performance.now() - start,
        };
      } catch (error: any) {
        return {
          service: 'redis',
          status: 'unhealthy' as const,
          responseTime: performance.now() - start,
          error: error.message,
        };
      }
    });

    // Memory health check
    this.healthChecks.set('memory', async () => {
      const start = performance.now();
      const memUsage = process.memoryUsage();
      const totalMem = os.totalmem();
      const usedMemPercent = (memUsage.rss / totalMem) * 100;
      
      let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
      if (usedMemPercent > 90) {
        status = 'unhealthy';
      } else if (usedMemPercent > 75) {
        status = 'degraded';
      }
      
      return {
        service: 'memory',
        status,
        responseTime: performance.now() - start,
        details: {
          usedPercent: usedMemPercent,
          rss: memUsage.rss,
          heapUsed: memUsage.heapUsed,
          heapTotal: memUsage.heapTotal,
        },
      };
    });

    // CPU health check
    this.healthChecks.set('cpu', async () => {
      const start = performance.now();
      const cpuUsage = await this.getCPUUsage();
      
      let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
      if (cpuUsage > 90) {
        status = 'unhealthy';
      } else if (cpuUsage > 75) {
        status = 'degraded';
      }
      
      return {
        service: 'cpu',
        status,
        responseTime: performance.now() - start,
        details: {
          usage: cpuUsage,
          loadAverage: os.loadavg(),
        },
      };
    });
  }

  /**
   * Setup default alert thresholds
   */
  private setupDefaultAlertThresholds() {
    this.alertThresholds.set('response_time', { warning: 1000, critical: 5000 });
    this.alertThresholds.set('error_rate', { warning: 5, critical: 10 });
    this.alertThresholds.set('memory_usage', { warning: 75, critical: 90 });
    this.alertThresholds.set('cpu_usage', { warning: 75, critical: 90 });
    this.alertThresholds.set('disk_usage', { warning: 80, critical: 95 });
  }

  /**
   * Start monitoring
   */
  private startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.monitoringInterval = setInterval(async () => {
      await this.collectSystemMetrics();
      await this.checkAlerts();
    }, 60000); // Collect metrics every minute
    
    logger.info('Application monitoring started');
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
    this.isMonitoring = false;
    logger.info('Application monitoring stopped');
  }

  /**
   * Request tracking middleware
   */
  requestTrackingMiddleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const start = performance.now();
      const route = req.route?.path || req.path;
      
      // Track request start
      this.incrementMetric('requests_total', 1, { method: req.method, route });
      
      // Track response
      res.on('finish', () => {
        const duration = performance.now() - start;
        const statusCode = res.statusCode;
        
        // Update request metrics
        const key = `${req.method}:${route}`;
        const existing = this.requestMetrics.get(key) || { count: 0, totalTime: 0, errors: 0 };
        existing.count++;
        existing.totalTime += duration;
        
        if (statusCode >= 400) {
          existing.errors++;
          this.incrementMetric('requests_errors', 1, { 
            method: req.method, 
            route, 
            status: statusCode.toString() 
          });
        }
        
        this.requestMetrics.set(key, existing);
        
        // Record response time
        this.recordMetric('response_time', duration, 'ms', { 
          method: req.method, 
          route, 
          status: statusCode.toString() 
        });
        
        // Log slow requests
        if (duration > 1000) {
          logger.warn('Slow request detected', {
            method: req.method,
            url: req.url,
            duration,
            statusCode,
            userAgent: req.get('User-Agent'),
            ip: req.ip
          });
        }
      });
      
      next();
    };
  }

  /**
   * Error tracking middleware
   */
  errorTrackingMiddleware() {
    return (error: Error, req: Request, res: Response, next: NextFunction) => {
      // Record error metric
      this.incrementMetric('errors_total', 1, {
        type: error.constructor.name,
        route: req.route?.path || req.path,
        method: req.method
      });
      
      // Log error details
      logger.error('Application error', {
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        request: {
          method: req.method,
          url: req.url,
          headers: req.headers,
          body: req.body,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
        },
        user: req.user?.id,
      });
      
      // Store error in database for analysis
      this.storeError(error, req);
      
      next(error);
    };
  }

  /**
   * Record a metric
   */
  recordMetric(name: string, value: number, unit: string = '', tags: Record<string, string> = {}) {
    const metric: MetricData = {
      name,
      value,
      unit,
      timestamp: new Date(),
      tags,
    };
    
    const existing = this.metrics.get(name) || [];
    existing.push(metric);
    
    // Keep only last 1000 metrics per name
    if (existing.length > 1000) {
      existing.splice(0, existing.length - 1000);
    }
    
    this.metrics.set(name, existing);
    
    // Store in Redis for real-time access
    this.redis.lpush(`metrics:${name}`, JSON.stringify(metric));
    this.redis.ltrim(`metrics:${name}`, 0, 999); // Keep last 1000
  }

  /**
   * Increment a counter metric
   */
  incrementMetric(name: string, value: number = 1, tags: Record<string, string> = {}) {
    this.recordMetric(name, value, 'count', tags);
  }

  /**
   * Get metrics by name
   */
  getMetrics(name: string, limit: number = 100): MetricData[] {
    const metrics = this.metrics.get(name) || [];
    return metrics.slice(-limit);
  }

  /**
   * Get performance summary
   */
  async getPerformanceSummary(): Promise<PerformanceMetrics> {
    const now = Date.now();
    const oneHourAgo = now - 3600000;
    
    let totalRequests = 0;
    let totalTime = 0;
    let totalErrors = 0;
    
    for (const [, metrics] of this.requestMetrics) {
      totalRequests += metrics.count;
      totalTime += metrics.totalTime;
      totalErrors += metrics.errors;
    }
    
    const averageResponseTime = totalRequests > 0 ? totalTime / totalRequests : 0;
    const errorRate = totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;
    const throughput = totalRequests / 3600; // requests per second over last hour
    
    return {
      requestCount: totalRequests,
      averageResponseTime,
      errorRate,
      throughput,
      activeConnections: await this.getActiveConnections(),
      memoryUsage: process.memoryUsage(),
      cpuUsage: await this.getCPUUsage(),
    };
  }

  /**
   * Run all health checks
   */
  async runHealthChecks(): Promise<HealthCheckResult[]> {
    const results: HealthCheckResult[] = [];
    
    for (const [name, check] of this.healthChecks) {
      try {
        const result = await check();
        results.push(result);
      } catch (error: any) {
        results.push({
          service: name,
          status: 'unhealthy',
          responseTime: 0,
          error: error.message,
        });
      }
    }
    
    return results;
  }

  /**
   * Get overall health status
   */
  async getHealthStatus(): Promise<{ status: string; checks: HealthCheckResult[]; timestamp: Date }> {
    const checks = await this.runHealthChecks();
    
    let overallStatus = 'healthy';
    if (checks.some(check => check.status === 'unhealthy')) {
      overallStatus = 'unhealthy';
    } else if (checks.some(check => check.status === 'degraded')) {
      overallStatus = 'degraded';
    }
    
    return {
      status: overallStatus,
      checks,
      timestamp: new Date(),
    };
  }

  /**
   * Collect system metrics
   */
  private async collectSystemMetrics() {
    try {
      // Memory metrics
      const memUsage = process.memoryUsage();
      this.recordMetric('memory_rss', memUsage.rss, 'bytes');
      this.recordMetric('memory_heap_used', memUsage.heapUsed, 'bytes');
      this.recordMetric('memory_heap_total', memUsage.heapTotal, 'bytes');
      
      // CPU metrics
      const cpuUsage = await this.getCPUUsage();
      this.recordMetric('cpu_usage', cpuUsage, 'percent');
      
      // System load
      const loadAvg = os.loadavg();
      this.recordMetric('load_average_1m', loadAvg[0], 'load');
      this.recordMetric('load_average_5m', loadAvg[1], 'load');
      this.recordMetric('load_average_15m', loadAvg[2], 'load');
      
      // Active connections
      const activeConnections = await this.getActiveConnections();
      this.recordMetric('active_connections', activeConnections, 'count');
      
      // Database metrics
      await this.collectDatabaseMetrics();
      
    } catch (error) {
      logger.error('Error collecting system metrics', { error });
    }
  }

  /**
   * Collect database metrics
   */
  private async collectDatabaseMetrics() {
    try {
      const start = performance.now();
      await prisma.$queryRaw`SELECT 1`;
      const dbResponseTime = performance.now() - start;
      
      this.recordMetric('database_response_time', dbResponseTime, 'ms');
      
      // Get database connection pool info if available
      // Note: This would need to be implemented based on your database setup
      
    } catch (error) {
      logger.error('Error collecting database metrics', { error });
      this.recordMetric('database_errors', 1, 'count');
    }
  }

  /**
   * Get CPU usage percentage
   */
  private async getCPUUsage(): Promise<number> {
    return new Promise((resolve) => {
      const startUsage = process.cpuUsage();
      const startTime = process.hrtime();
      
      setTimeout(() => {
        const endUsage = process.cpuUsage(startUsage);
        const endTime = process.hrtime(startTime);
        
        const totalTime = endTime[0] * 1000000 + endTime[1] / 1000; // microseconds
        const cpuTime = endUsage.user + endUsage.system; // microseconds
        
        const cpuPercent = (cpuTime / totalTime) * 100;
        resolve(Math.min(100, Math.max(0, cpuPercent)));
      }, 100);
    });
  }

  /**
   * Get active connections count
   */
  private async getActiveConnections(): Promise<number> {
    try {
      // This would need to be implemented based on your server setup
      // For now, return a placeholder
      return 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Check alerts
   */
  private async checkAlerts() {
    try {
      const performance = await this.getPerformanceSummary();
      
      // Check response time
      const responseTimeThreshold = this.alertThresholds.get('response_time');
      if (responseTimeThreshold && performance.averageResponseTime > responseTimeThreshold.critical) {
        await this.triggerAlert('response_time', 'critical', performance.averageResponseTime);
      } else if (responseTimeThreshold && performance.averageResponseTime > responseTimeThreshold.warning) {
        await this.triggerAlert('response_time', 'warning', performance.averageResponseTime);
      }
      
      // Check error rate
      const errorRateThreshold = this.alertThresholds.get('error_rate');
      if (errorRateThreshold && performance.errorRate > errorRateThreshold.critical) {
        await this.triggerAlert('error_rate', 'critical', performance.errorRate);
      } else if (errorRateThreshold && performance.errorRate > errorRateThreshold.warning) {
        await this.triggerAlert('error_rate', 'warning', performance.errorRate);
      }
      
      // Check memory usage
      const memoryPercent = (performance.memoryUsage.rss / os.totalmem()) * 100;
      const memoryThreshold = this.alertThresholds.get('memory_usage');
      if (memoryThreshold && memoryPercent > memoryThreshold.critical) {
        await this.triggerAlert('memory_usage', 'critical', memoryPercent);
      } else if (memoryThreshold && memoryPercent > memoryThreshold.warning) {
        await this.triggerAlert('memory_usage', 'warning', memoryPercent);
      }
      
      // Check CPU usage
      const cpuThreshold = this.alertThresholds.get('cpu_usage');
      if (cpuThreshold && performance.cpuUsage > cpuThreshold.critical) {
        await this.triggerAlert('cpu_usage', 'critical', performance.cpuUsage);
      } else if (cpuThreshold && performance.cpuUsage > cpuThreshold.warning) {
        await this.triggerAlert('cpu_usage', 'warning', performance.cpuUsage);
      }
      
    } catch (error) {
      logger.error('Error checking alerts', { error });
    }
  }

  /**
   * Trigger an alert
   */
  private async triggerAlert(metric: string, severity: 'warning' | 'critical', value: number) {
    const alertKey = `alert:${metric}:${severity}`;
    
    // Check if we've already sent this alert recently (rate limiting)
    const lastAlert = await this.redis.get(alertKey);
    if (lastAlert) {
      return; // Don't spam alerts
    }
    
    // Set rate limiting (don't send same alert for 15 minutes)
    await this.redis.setex(alertKey, 900, Date.now().toString());
    
    logger.warn(`Alert triggered: ${metric}`, {
      metric,
      severity,
      value,
      threshold: this.alertThresholds.get(metric),
    });
    
    // Store alert in database
    try {
      await prisma.systemActivity.create({
        data: {
          type: 'PERFORMANCE_ALERT',
          severity: severity.toUpperCase() as any,
          description: `Performance alert: ${metric} ${severity}`,
          metadata: {
            metric,
            severity,
            value,
            threshold: this.alertThresholds.get(metric),
          },
        },
      });
    } catch (error) {
      logger.error('Failed to store alert', { error });
    }
    
    // Here you could integrate with external alerting systems
    // like Slack, PagerDuty, email, etc.
  }

  /**
   * Store error in database
   */
  private async storeError(error: Error, req: Request) {
    try {
      await prisma.systemActivity.create({
        data: {
          type: 'APPLICATION_ERROR',
          severity: 'HIGH',
          description: `Application error: ${error.message}`,
          metadata: {
            error: {
              name: error.name,
              message: error.message,
              stack: error.stack,
            },
            request: {
              method: req.method,
              url: req.url,
              ip: req.ip,
              userAgent: req.get('User-Agent'),
            },
            userId: req.user?.id,
          },
        },
      });
    } catch (dbError) {
      logger.error('Failed to store error in database', { dbError, originalError: error });
    }
  }

  /**
   * Get monitoring dashboard data
   */
  async getDashboardData() {
    const [performance, health, recentErrors] = await Promise.all([
      this.getPerformanceSummary(),
      this.getHealthStatus(),
      this.getRecentErrors(),
    ]);
    
    return {
      performance,
      health,
      recentErrors,
      metrics: {
        responseTime: this.getMetrics('response_time', 50),
        errorRate: this.getMetrics('errors_total', 50),
        memoryUsage: this.getMetrics('memory_rss', 50),
        cpuUsage: this.getMetrics('cpu_usage', 50),
      },
      timestamp: new Date(),
    };
  }

  /**
   * Get recent errors
   */
  private async getRecentErrors() {
    try {
      const errors = await prisma.systemActivity.findMany({
        where: {
          type: 'APPLICATION_ERROR',
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      });
      
      return errors;
    } catch (error) {
      logger.error('Error fetching recent errors', { error });
      return [];
    }
  }

  /**
   * Add custom health check
   */
  addHealthCheck(name: string, check: () => Promise<HealthCheckResult>) {
    this.healthChecks.set(name, check);
  }

  /**
   * Set alert threshold
   */
  setAlertThreshold(metric: string, warning: number, critical: number) {
    this.alertThresholds.set(metric, { warning, critical });
  }

  /**
   * Cleanup old metrics and data
   */
  async cleanup() {
    try {
      // Clear old metrics from memory
      for (const [name, metrics] of this.metrics) {
        const filtered = metrics.filter(m => 
          Date.now() - m.timestamp.getTime() < 24 * 60 * 60 * 1000 // Keep last 24 hours
        );
        this.metrics.set(name, filtered);
      }
      
      // Clear old request metrics
      this.requestMetrics.clear();
      
      // Clean up old system activities
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      await prisma.systemActivity.deleteMany({
        where: {
          createdAt: {
            lt: thirtyDaysAgo,
          },
          type: {
            in: ['APPLICATION_ERROR', 'PERFORMANCE_ALERT'],
          },
        },
      });
      
      logger.info('Monitoring cleanup completed');
    } catch (error) {
      logger.error('Error during monitoring cleanup', { error });
    }
  }
}

// Create singleton instance
const applicationMonitoringService = new ApplicationMonitoringService();

// Export middleware functions
export const requestTracking = applicationMonitoringService.requestTrackingMiddleware();
export const errorTracking = applicationMonitoringService.errorTrackingMiddleware();

// Export service
export { applicationMonitoringService, ApplicationMonitoringService };

// Export types
export type { MetricData, HealthCheckResult, PerformanceMetrics };