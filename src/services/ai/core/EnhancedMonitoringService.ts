/**
 * Enhanced Monitoring Service
 * Provides system monitoring and health check capabilities
 */

import { logger } from '../../../utils/logger';

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptime: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  cpu: {
    usage: number;
  };
  database: {
    status: 'connected' | 'disconnected';
    responseTime?: number;
  };
  services: {
    [key: string]: {
      status: 'up' | 'down';
      lastCheck: string;
    };
  };
}

export class EnhancedMonitoringService {
  private static instance: EnhancedMonitoringService;
  private healthChecks: Map<string, () => Promise<boolean>> = new Map();

  private constructor() {
    // Initialize default health checks
    this.registerHealthCheck('memory', this.checkMemoryUsage.bind(this));
    this.registerHealthCheck('database', this.checkDatabaseConnection.bind(this));
  }

  static getInstance(): EnhancedMonitoringService {
    if (!EnhancedMonitoringService.instance) {
      EnhancedMonitoringService.instance = new EnhancedMonitoringService();
    }
    return EnhancedMonitoringService.instance;
  }

  /**
   * Register a custom health check
   */
  registerHealthCheck(name: string, check: () => Promise<boolean>): void {
    this.healthChecks.set(name, check);
    logger.info(`Health check registered: ${name}`);
  }

  /**
   * Get comprehensive system health status
   */
  async getSystemHealth(): Promise<SystemHealth> {
    try {
      const memoryUsage = process.memoryUsage();
      const uptime = process.uptime();

      // Run all health checks
      const services: SystemHealth['services'] = {};
      for (const [name, check] of this.healthChecks) {
        try {
          const isHealthy = await check();
          services[name] = {
            status: isHealthy ? 'up' : 'down',
            lastCheck: new Date().toISOString()
          };
        } catch (error) {
          logger.error(`Health check failed for ${name}:`, error);
          services[name] = {
            status: 'down',
            lastCheck: new Date().toISOString()
          };
        }
      }

      // Calculate overall status
      const downServices = Object.values(services).filter(s => s.status === 'down').length;
      const totalServices = Object.keys(services).length;
      
      let status: SystemHealth['status'] = 'healthy';
      if (downServices > 0) {
        status = downServices === totalServices ? 'unhealthy' : 'degraded';
      }

      const health: SystemHealth = {
        status,
        uptime,
        memory: {
          used: memoryUsage.heapUsed,
          total: memoryUsage.heapTotal,
          percentage: (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100
        },
        cpu: {
          usage: 0 // CPU usage calculation would require additional libraries
        },
        database: {
          status: services.database?.status === 'up' ? 'connected' : 'disconnected'
        },
        services
      };

      return health;
    } catch (error) {
      logger.error('Failed to get system health:', error);
      return {
        status: 'unhealthy',
        uptime: process.uptime(),
        memory: {
          used: 0,
          total: 0,
          percentage: 0
        },
        cpu: {
          usage: 0
        },
        database: {
          status: 'disconnected'
        },
        services: {}
      };
    }
  }

  /**
   * Check memory usage
   */
  private async checkMemoryUsage(): Promise<boolean> {
    const memoryUsage = process.memoryUsage();
    const usagePercentage = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
    
    // Consider healthy if memory usage is below 90%
    return usagePercentage < 90;
  }

  /**
   * Check database connection
   */
  private async checkDatabaseConnection(): Promise<boolean> {
    try {
      // For now, just return true since we don't have a specific database connection to test
      // In a real implementation, you would test the actual database connection
      return true;
    } catch (error) {
      logger.error('Database health check failed:', error);
      return false;
    }
  }

  /**
   * Get basic system metrics
   */
  getSystemMetrics() {
    const memoryUsage = process.memoryUsage();
    return {
      uptime: process.uptime(),
      memory: {
        rss: memoryUsage.rss,
        heapTotal: memoryUsage.heapTotal,
        heapUsed: memoryUsage.heapUsed,
        external: memoryUsage.external
      },
      pid: process.pid,
      version: process.version,
      platform: process.platform,
      arch: process.arch
    };
  }

  /**
   * Log system metrics
   */
  logSystemMetrics(): void {
    const metrics = this.getSystemMetrics();
    logger.info('System metrics', metrics);
  }

  /**
   * Start periodic health monitoring
   */
  startMonitoring(intervalMs: number = 60000): void {
    setInterval(async () => {
      try {
        const health = await this.getSystemHealth();
        if (health.status !== 'healthy') {
          logger.warn('System health degraded', health);
        } else {
          logger.debug('System health check passed', {
            status: health.status,
            uptime: health.uptime,
            memoryUsage: health.memory.percentage
          });
        }
      } catch (error) {
        logger.error('Health monitoring failed:', error);
      }
    }, intervalMs);

    logger.info(`Health monitoring started with ${intervalMs}ms interval`);
  }
}

// Export singleton instance
export const enhancedMonitoringService = EnhancedMonitoringService.getInstance();