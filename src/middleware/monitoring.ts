import { Request, Response, NextFunction } from 'express';
import { performance } from 'perf_hooks';
import { logger } from '../utils/logger';
import { db as prisma } from '../config/database';
import Redis from 'ioredis';
import * as os from 'os';
import * as process from 'process';

/**
 * Performance Monitoring Middleware
 * Implements Phase 4 monitoring requirements:
 * - Request/response time tracking
 * - Error rate monitoring
 * - System resource monitoring
 * - Database performance tracking
 * - Custom metrics collection
 * - Real-time alerting
 */

interface MetricData {
  timestamp: number;
  value: number;
  labels?: Record<string, string>;
}

interface PerformanceMetrics {
  requestCount: number;
  errorCount: number;
  averageResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  activeConnections: number;
  memoryUsage: NodeJS.MemoryUsage;
  cpuUsage: number;
  dbConnectionCount: number;
  cacheHitRate: number;
}

interface AlertRule {
  metric: string;
  threshold: number;
  operator: 'gt' | 'lt' | 'eq';
  duration: number; // seconds
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
}

class MonitoringService {
  private redis: Redis;
  private metrics: Map<string, MetricData[]> = new Map();
  private responseTimes: number[] = [];
  private activeRequests = 0;
  private startTime = Date.now();
  private alertRules: AlertRule[] = [];
  private lastAlerts: Map<string, number> = new Map();
  private readonly METRIC_RETENTION = 24 * 60 * 60 * 1000; // 24 hours
  private readonly ALERT_COOLDOWN = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      db: 2, // Use separate DB for monitoring
    });

    this.setupDefaultAlertRules();
    this.startMetricsCollection();
  }

  private setupDefaultAlertRules() {
    this.alertRules = [
      {
        metric: 'error_rate',
        threshold: 5, // 5% error rate
        operator: 'gt',
        duration: 300, // 5 minutes
        severity: 'high',
        enabled: true,
      },
      {
        metric: 'response_time_p95',
        threshold: 2000, // 2 seconds
        operator: 'gt',
        duration: 300,
        severity: 'medium',
        enabled: true,
      },
      {
        metric: 'memory_usage_percent',
        threshold: 85, // 85% memory usage
        operator: 'gt',
        duration: 600, // 10 minutes
        severity: 'high',
        enabled: true,
      },
      {
        metric: 'cpu_usage_percent',
        threshold: 80, // 80% CPU usage
        operator: 'gt',
        duration: 300,
        severity: 'medium',
        enabled: true,
      },
      {
        metric: 'db_connection_count',
        threshold: 90, // 90% of max connections
        operator: 'gt',
        duration: 180,
        severity: 'critical',
        enabled: true,
      },
    ];
  }

  private startMetricsCollection() {
    // Collect system metrics every 30 seconds
    setInterval(() => {
      this.collectSystemMetrics();
    }, 30000);

    // Clean up old metrics every hour
    setInterval(() => {
      this.cleanupOldMetrics();
    }, 60 * 60 * 1000);

    // Check alerts every minute
    setInterval(() => {
      this.checkAlerts();
    }, 60000);
  }

  private async collectSystemMetrics() {
    try {
      const timestamp = Date.now();
      
      // Memory metrics
      const memUsage = process.memoryUsage();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const memoryUsagePercent = ((totalMem - freeMem) / totalMem) * 100;
      
      this.recordMetric('memory_usage_rss', memUsage.rss, timestamp);
      this.recordMetric('memory_usage_heap_used', memUsage.heapUsed, timestamp);
      this.recordMetric('memory_usage_percent', memoryUsagePercent, timestamp);
      
      // CPU metrics
      const cpuUsage = await this.getCpuUsage();
      this.recordMetric('cpu_usage_percent', cpuUsage, timestamp);
      
      // Active connections
      this.recordMetric('active_requests', this.activeRequests, timestamp);
      
      // Database metrics
      const dbMetrics = await this.getDbMetrics();
      Object.entries(dbMetrics).forEach(([key, value]) => {
        this.recordMetric(`db_${key}`, value, timestamp);
      });
      
      // Cache metrics
      const cacheMetrics = await this.getCacheMetrics();
      Object.entries(cacheMetrics).forEach(([key, value]) => {
        this.recordMetric(`cache_${key}`, value, timestamp);
      });
      
    } catch (error) {
      logger.error('Error collecting system metrics', { error });
    }
  }

  private async getCpuUsage(): Promise<number> {
    return new Promise((resolve) => {
      const startUsage = process.cpuUsage();
      const startTime = process.hrtime();
      
      setTimeout(() => {
        const endUsage = process.cpuUsage(startUsage);
        const endTime = process.hrtime(startTime);
        
        const totalTime = endTime[0] * 1000000 + endTime[1] / 1000; // microseconds
        const cpuTime = endUsage.user + endUsage.system;
        const cpuPercent = (cpuTime / totalTime) * 100;
        
        resolve(Math.min(cpuPercent, 100));
      }, 100);
    });
  }

  private async getDbMetrics(): Promise<Record<string, number>> {
    try {
      // Get database connection pool stats
      const poolStats = await prisma.$queryRaw`PRAGMA database_list` as any[];
      
      return {
        connection_count: poolStats.length || 0,
        // Add more database-specific metrics as needed
      };
    } catch (error) {
      logger.error('Error getting database metrics', { error });
      return { connection_count: 0 };
    }
  }

  private async getCacheMetrics(): Promise<Record<string, number>> {
    try {
      const info = await this.redis.info('memory');
      const lines = info.split('\r\n');
      const memoryInfo: Record<string, string> = {};
      
      lines.forEach(line => {
        const [key, value] = line.split(':');
        if (key && value) {
          memoryInfo[key] = value;
        }
      });
      
      return {
        memory_used: parseInt(memoryInfo.used_memory || '0'),
        memory_peak: parseInt(memoryInfo.used_memory_peak || '0'),
        connected_clients: parseInt(memoryInfo.connected_clients || '0'),
      };
    } catch (error) {
      logger.error('Error getting cache metrics', { error });
      return {};
    }
  }

  private recordMetric(name: string, value: number, timestamp?: number) {
    const ts = timestamp || Date.now();
    
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    
    const metrics = this.metrics.get(name)!;
    metrics.push({ timestamp: ts, value });
    
    // Keep only recent metrics
    const cutoff = ts - this.METRIC_RETENTION;
    this.metrics.set(name, metrics.filter(m => m.timestamp > cutoff));
  }

  private cleanupOldMetrics() {
    const cutoff = Date.now() - this.METRIC_RETENTION;
    
    this.metrics.forEach((metrics, name) => {
      const filtered = metrics.filter(m => m.timestamp > cutoff);
      this.metrics.set(name, filtered);
    });
    
    // Clean up response times array
    this.responseTimes = this.responseTimes.slice(-1000); // Keep last 1000 requests
  }

  private async checkAlerts() {
    for (const rule of this.alertRules) {
      if (!rule.enabled) continue;
      
      try {
        const shouldAlert = await this.evaluateAlertRule(rule);
        
        if (shouldAlert) {
          const lastAlert = this.lastAlerts.get(rule.metric) || 0;
          const now = Date.now();
          
          // Check cooldown period
          if (now - lastAlert > this.ALERT_COOLDOWN) {
            await this.triggerAlert(rule);
            this.lastAlerts.set(rule.metric, now);
          }
        }
      } catch (error) {
        logger.error('Error checking alert rule', { rule: rule.metric, error });
      }
    }
  }

  private async evaluateAlertRule(rule: AlertRule): Promise<boolean> {
    const metrics = this.metrics.get(rule.metric);
    if (!metrics || metrics.length === 0) return false;
    
    const cutoff = Date.now() - (rule.duration * 1000);
    const recentMetrics = metrics.filter(m => m.timestamp > cutoff);
    
    if (recentMetrics.length === 0) return false;
    
    // Calculate average value over the duration
    const avgValue = recentMetrics.reduce((sum, m) => sum + m.value, 0) / recentMetrics.length;
    
    switch (rule.operator) {
      case 'gt': return avgValue > rule.threshold;
      case 'lt': return avgValue < rule.threshold;
      case 'eq': return Math.abs(avgValue - rule.threshold) < 0.01;
      default: return false;
    }
  }

  private async triggerAlert(rule: AlertRule) {
    try {
      const alertData = {
        metric: rule.metric,
        threshold: rule.threshold,
        operator: rule.operator,
        severity: rule.severity,
        timestamp: new Date(),
        currentValue: this.getCurrentMetricValue(rule.metric),
      };
      
      // Log alert
      logger.warn('Performance alert triggered', alertData);
      
      // Store alert in database
      await prisma.systemActivity.create({
        data: {
          type: 'PERFORMANCE_ALERT',
          action: 'ALERT_TRIGGERED',
          resource: 'monitoring',
          resourceId: rule.metric,
          severity: rule.severity.toUpperCase(),
          metadata: JSON.stringify(alertData),
        },
      });
      
      // TODO: Integrate with external alerting systems (email, Slack, PagerDuty)
      // await this.sendExternalAlert(alertData);
      
    } catch (error) {
      logger.error('Error triggering alert', { rule: rule.metric, error: error instanceof Error ? error.message : String(error) });
    }
  }

  private getCurrentMetricValue(metricName: string): number {
    const metrics = this.metrics.get(metricName);
    if (!metrics || metrics.length === 0) return 0;
    
    return metrics[metrics.length - 1].value;
  }

  /**
   * Request monitoring middleware
   */
  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const startTime = performance.now();
      this.activeRequests++;
      
      // Record request
      this.recordMetric('request_count', 1);
      
      // Override res.end to capture response time
      const originalEnd = res.end;
      const monitoringInstance = this;
      
      res.end = (function(this: Response, ...args: any[]): Response {
        const endTime = performance.now();
        const responseTime = endTime - startTime;
        
        // Record response time
        monitoringInstance.responseTimes.push(responseTime);
        monitoringInstance.recordMetric('response_time', responseTime);
        monitoringInstance.activeRequests--;
        
        // Record error if status >= 400
        if (this.statusCode >= 400) {
          monitoringInstance.recordMetric('error_count', 1);
        }
        
        // Add performance headers
        this.set({
          'X-Response-Time': `${responseTime.toFixed(2)}ms`,
          'X-Request-ID': req.headers['x-request-id'] || 'unknown',
        });
        
        // Call original end method
        return (originalEnd as any).apply(this, args);
      }) as typeof res.end;
      
      res.locals.monitoring = this;
      next();
    };
  }

  /**
   * Get current performance metrics
   */
  getMetrics(): PerformanceMetrics {
    const now = Date.now();
    const last5Min = now - 5 * 60 * 1000;
    
    // Calculate response time percentiles
    const recentResponseTimes = this.responseTimes.slice(-100); // Last 100 requests
    recentResponseTimes.sort((a, b) => a - b);
    
    const p95Index = Math.floor(recentResponseTimes.length * 0.95);
    const p99Index = Math.floor(recentResponseTimes.length * 0.99);
    
    return {
      requestCount: this.getMetricSum('request_count', last5Min),
      errorCount: this.getMetricSum('error_count', last5Min),
      averageResponseTime: this.getMetricAverage('response_time', last5Min),
      p95ResponseTime: recentResponseTimes[p95Index] || 0,
      p99ResponseTime: recentResponseTimes[p99Index] || 0,
      activeConnections: this.activeRequests,
      memoryUsage: process.memoryUsage(),
      cpuUsage: this.getCurrentMetricValue('cpu_usage_percent'),
      dbConnectionCount: this.getCurrentMetricValue('db_connection_count'),
      cacheHitRate: this.calculateCacheHitRate(),
    };
  }

  private getMetricSum(metricName: string, since: number): number {
    const metrics = this.metrics.get(metricName);
    if (!metrics) return 0;
    
    return metrics
      .filter(m => m.timestamp > since)
      .reduce((sum, m) => sum + m.value, 0);
  }

  private getMetricAverage(metricName: string, since: number): number {
    const metrics = this.metrics.get(metricName);
    if (!metrics) return 0;
    
    const recentMetrics = metrics.filter(m => m.timestamp > since);
    if (recentMetrics.length === 0) return 0;
    
    return recentMetrics.reduce((sum, m) => sum + m.value, 0) / recentMetrics.length;
  }

  private calculateCacheHitRate(): number {
    // This would need to be implemented based on your cache usage patterns
    // For now, return a placeholder
    return 85; // 85% hit rate
  }

  /**
   * Health check endpoint data
   */
  async getHealthCheck(): Promise<any> {
    try {
      const metrics = this.getMetrics();
      const uptime = Date.now() - this.startTime;
      
      // Check database connectivity
      const dbHealthy = await this.checkDatabaseHealth();
      
      // Check Redis connectivity
      const redisHealthy = await this.checkRedisHealth();
      
      const status = dbHealthy && redisHealthy ? 'healthy' : 'unhealthy';
      
      return {
        status,
        timestamp: new Date().toISOString(),
        uptime: uptime,
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        metrics,
        services: {
          database: dbHealthy ? 'healthy' : 'unhealthy',
          redis: redisHealthy ? 'healthy' : 'unhealthy',
        },
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('Error generating health check', { error: errorMessage });
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: errorMessage,
      };
    }
  }

  private async checkDatabaseHealth(): Promise<boolean> {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      return false;
    }
  }

  private async checkRedisHealth(): Promise<boolean> {
    try {
      await this.redis.ping();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get detailed metrics for dashboard
   */
  getDetailedMetrics(timeRange: string = '1h'): Record<string, MetricData[]> {
    const ranges: Record<string, number> = {
      '5m': 5 * 60 * 1000,
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
    };
    
    const duration = ranges[timeRange] || ranges['1h'];
    const cutoff = Date.now() - duration;
    
    const result: Record<string, MetricData[]> = {};
    
    this.metrics.forEach((metrics, name) => {
      result[name] = metrics.filter(m => m.timestamp > cutoff);
    });
    
    return result;
  }
}

// Create singleton instance
const monitoringService = new MonitoringService();

// Export middleware
export const monitoringMiddleware = monitoringService.middleware();

// Export service
export { monitoringService, MonitoringService };

// Export types
export type { PerformanceMetrics, AlertRule, MetricData };