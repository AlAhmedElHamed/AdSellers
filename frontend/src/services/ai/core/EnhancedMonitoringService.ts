import { logger } from '../../../utils/logger';
import { db as prisma } from '../../../config/database';
import { ErrorHandlingService } from './ErrorHandlingService';
import { enhancedCostManagementService } from './EnhancedCostManagementService';

export interface SystemMetrics {
  timestamp: Date;
  cpuUsage: number;
  memoryUsage: number;
  activeConnections: number;
  responseTime: number;
  errorRate: number;
  throughput: number;
  aiServiceHealth: Record<string, 'healthy' | 'degraded' | 'down'>;
  databaseHealth: 'healthy' | 'degraded' | 'down';
  cacheHitRate: number;
}

export interface PerformanceAlert {
  id: string;
  type: 'performance' | 'error' | 'resource' | 'ai_service' | 'cost';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  metrics: Record<string, any>;
  timestamp: Date;
  resolved: boolean;
  resolvedAt?: Date;
  actionsTaken: string[];
}

export interface ServiceHealthCheck {
  service: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number;
  lastCheck: Date;
  errorCount: number;
  uptime: number;
  details?: Record<string, any>;
}

export interface UserSessionMetrics {
  userId: string;
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  actionsCount: number;
  errorsCount: number;
  totalCost: number;
  averageResponseTime: number;
  servicesUsed: string[];
  satisfaction?: number;
}

export class EnhancedMonitoringService {
  private static instance: EnhancedMonitoringService;
  private errorHandlingService: ErrorHandlingService;
  private systemMetrics: SystemMetrics[] = [];
  private activeAlerts = new Map<string, PerformanceAlert>();
  private serviceHealth = new Map<string, ServiceHealthCheck>();
  private userSessions = new Map<string, UserSessionMetrics>();
  private performanceThresholds = {
    responseTime: 2000, // 2 seconds
    errorRate: 0.05, // 5%
    cpuUsage: 80, // 80%
    memoryUsage: 85, // 85%
    cacheHitRate: 0.7 // 70%
  };

  private constructor() {
    this.errorHandlingService = ErrorHandlingService.getInstance();
    this.startMonitoring();
    this.initializeHealthChecks();
  }

  static getInstance(): EnhancedMonitoringService {
    if (!EnhancedMonitoringService.instance) {
      EnhancedMonitoringService.instance = new EnhancedMonitoringService();
    }
    return EnhancedMonitoringService.instance;
  }

  /**
   * Start comprehensive monitoring
   */
  private startMonitoring(): void {
    // Collect system metrics every 30 seconds
    setInterval(() => {
      this.collectSystemMetrics();
    }, 30000);

    // Health checks every 2 minutes
    setInterval(() => {
      this.performHealthChecks();
    }, 120000);

    // Alert processing every minute
    setInterval(() => {
      this.processAlerts();
    }, 60000);

    // Cleanup old data every hour
    setInterval(() => {
      this.cleanupOldData();
    }, 3600000);
  }

  /**
   * Collect comprehensive system metrics
   */
  private async collectSystemMetrics(): Promise<void> {
    try {
      const metrics: SystemMetrics = {
        timestamp: new Date(),
        cpuUsage: await this.getCPUUsage(),
        memoryUsage: await this.getMemoryUsage(),
        activeConnections: await this.getActiveConnections(),
        responseTime: await this.getAverageResponseTime(),
        errorRate: await this.getErrorRate(),
        throughput: await this.getThroughput(),
        aiServiceHealth: await this.getAIServiceHealth(),
        databaseHealth: await this.getDatabaseHealth(),
        cacheHitRate: await this.getCacheHitRate()
      };

      this.systemMetrics.push(metrics);
      
      // Keep only last 1000 metrics (about 8 hours)
      if (this.systemMetrics.length > 1000) {
        this.systemMetrics = this.systemMetrics.slice(-1000);
      }

      // Check for performance issues
      await this.analyzeMetrics(metrics);

      // Store critical metrics in database
      if (this.shouldPersistMetrics(metrics)) {
        await this.persistMetrics(metrics);
      }

    } catch (error) {
      logger.error('Failed to collect system metrics:', error);
    }
  }

  /**
   * Get CPU usage percentage
   */
  private async getCPUUsage(): Promise<number> {
    try {
      // In a real implementation, you'd use system monitoring libraries
      // For now, simulate based on current load
      const usage = Math.random() * 100;
      return Math.min(usage, 100);
    } catch {
      return 0;
    }
  }

  /**
   * Get memory usage percentage
   */
  private async getMemoryUsage(): Promise<number> {
    try {
      const used = process.memoryUsage();
      const total = used.heapTotal;
      return (used.heapUsed / total) * 100;
    } catch {
      return 0;
    }
  }

  /**
   * Get active database connections
   */
  private async getActiveConnections(): Promise<number> {
    try {
      // This would typically query your connection pool
      return 10; // Placeholder
    } catch {
      return 0;
    }
  }

  /**
   * Get average response time from recent requests
   */
  private async getAverageResponseTime(): Promise<number> {
    try {
      const recentSessions = Array.from(this.userSessions.values())
        .filter(session => {
          const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
          return session.startTime > fiveMinutesAgo;
        });

      if (recentSessions.length === 0) return 0;

      const totalResponseTime = recentSessions.reduce(
        (sum, session) => sum + session.averageResponseTime, 0
      );

      return totalResponseTime / recentSessions.length;
    } catch {
      return 0;
    }
  }

  /**
   * Get error rate from recent requests
   */
  private async getErrorRate(): Promise<number> {
    try {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      const [totalRequests, errorRequests] = await Promise.all([
        prisma.userActivity.count({
          where: {
            createdAt: { gte: oneHourAgo }
          }
        }),
        prisma.userActivity.count({
          where: {
            createdAt: { gte: oneHourAgo },
            action: { contains: 'error' }
          }
        })
      ]);

      return totalRequests > 0 ? errorRequests / totalRequests : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Get throughput (requests per minute)
   */
  private async getThroughput(): Promise<number> {
    try {
      const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
      
      const requestCount = await prisma.userActivity.count({
        where: {
          createdAt: { gte: oneMinuteAgo }
        }
      });

      return requestCount;
    } catch {
      return 0;
    }
  }

  /**
   * Get AI service health status
   */
  private async getAIServiceHealth(): Promise<Record<string, 'healthy' | 'degraded' | 'down'>> {
    const services = ['openai', 'anthropic', 'google', 'website-analysis'];
    const health: Record<string, 'healthy' | 'degraded' | 'down'> = {};

    for (const service of services) {
      const serviceHealth = this.serviceHealth.get(service);
      health[service] = serviceHealth?.status || 'down';
    }

    return health;
  }

  /**
   * Get database health status
   */
  private async getDatabaseHealth(): Promise<'healthy' | 'degraded' | 'down'> {
    try {
      const start = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      const responseTime = Date.now() - start;

      if (responseTime > 1000) return 'degraded';
      return 'healthy';
    } catch {
      return 'down';
    }
  }

  /**
   * Get cache hit rate
   */
  private async getCacheHitRate(): Promise<number> {
    // This would integrate with your caching system
    // For now, return a simulated value
    return 0.75;
  }

  /**
   * Initialize health checks for all services
   */
  private initializeHealthChecks(): void {
    const services = [
      'openai',
      'anthropic', 
      'google',
      'website-analysis',
      'meta-ads',
      'database'
    ];

    for (const service of services) {
      this.serviceHealth.set(service, {
        service,
        status: 'healthy',
        responseTime: 0,
        lastCheck: new Date(),
        errorCount: 0,
        uptime: 100
      });
    }
  }

  /**
   * Perform health checks on all services
   */
  private async performHealthChecks(): Promise<void> {
    const services = Array.from(this.serviceHealth.keys());

    for (const serviceName of services) {
      try {
        const start = Date.now();
        const isHealthy = await this.checkServiceHealth(serviceName);
        const responseTime = Date.now() - start;

        const currentHealth = this.serviceHealth.get(serviceName)!;
        
        const updatedHealth: ServiceHealthCheck = {
          ...currentHealth,
          status: isHealthy ? 'healthy' : (responseTime > 5000 ? 'down' : 'degraded'),
          responseTime,
          lastCheck: new Date(),
          errorCount: isHealthy ? 0 : currentHealth.errorCount + 1
        };

        // Calculate uptime
        const totalChecks = Math.floor((Date.now() - currentHealth.lastCheck.getTime()) / 120000) + 1;
        const successfulChecks = totalChecks - updatedHealth.errorCount;
        updatedHealth.uptime = (successfulChecks / totalChecks) * 100;

        this.serviceHealth.set(serviceName, updatedHealth);

        // Create alerts for unhealthy services
        if (!isHealthy) {
          await this.createServiceAlert(serviceName, updatedHealth);
        }

      } catch (error) {
        logger.error(`Health check failed for ${serviceName}:`, error);
      }
    }
  }

  /**
   * Check individual service health
   */
  private async checkServiceHealth(serviceName: string): Promise<boolean> {
    try {
      switch (serviceName) {
        case 'database':
          await prisma.$queryRaw`SELECT 1`;
          return true;
        
        case 'openai':
        case 'anthropic':
        case 'google':
          // These would make actual API calls to check health
          // For now, simulate based on recent error rates
          const recentErrors = await this.getServiceErrorCount(serviceName, 10);
          return recentErrors < 5;
        
        default:
          return true;
      }
    } catch {
      return false;
    }
  }

  /**
   * Get recent error count for a service
   */
  private async getServiceErrorCount(serviceName: string, minutes: number): Promise<number> {
    const since = new Date(Date.now() - minutes * 60 * 1000);
    
    try {
      return await prisma.userActivity.count({
        where: {
          resource: serviceName,
          action: { contains: 'error' },
          createdAt: { gte: since }
        }
      });
    } catch {
      return 0;
    }
  }

  /**
   * Analyze metrics and create alerts
   */
  private async analyzeMetrics(metrics: SystemMetrics): Promise<void> {
    const alerts: PerformanceAlert[] = [];

    // CPU usage alert
    if (metrics.cpuUsage > this.performanceThresholds.cpuUsage) {
      alerts.push({
        id: `cpu-${Date.now()}`,
        type: 'resource',
        severity: metrics.cpuUsage > 95 ? 'critical' : 'high',
        message: `High CPU usage: ${metrics.cpuUsage.toFixed(1)}%`,
        metrics: { cpuUsage: metrics.cpuUsage },
        timestamp: new Date(),
        resolved: false,
        actionsTaken: []
      });
    }

    // Memory usage alert
    if (metrics.memoryUsage > this.performanceThresholds.memoryUsage) {
      alerts.push({
        id: `memory-${Date.now()}`,
        type: 'resource',
        severity: metrics.memoryUsage > 95 ? 'critical' : 'high',
        message: `High memory usage: ${metrics.memoryUsage.toFixed(1)}%`,
        metrics: { memoryUsage: metrics.memoryUsage },
        timestamp: new Date(),
        resolved: false,
        actionsTaken: []
      });
    }

    // Response time alert
    if (metrics.responseTime > this.performanceThresholds.responseTime) {
      alerts.push({
        id: `response-time-${Date.now()}`,
        type: 'performance',
        severity: metrics.responseTime > 5000 ? 'critical' : 'medium',
        message: `Slow response time: ${metrics.responseTime}ms`,
        metrics: { responseTime: metrics.responseTime },
        timestamp: new Date(),
        resolved: false,
        actionsTaken: []
      });
    }

    // Error rate alert
    if (metrics.errorRate > this.performanceThresholds.errorRate) {
      alerts.push({
        id: `error-rate-${Date.now()}`,
        type: 'error',
        severity: metrics.errorRate > 0.1 ? 'critical' : 'high',
        message: `High error rate: ${(metrics.errorRate * 100).toFixed(1)}%`,
        metrics: { errorRate: metrics.errorRate },
        timestamp: new Date(),
        resolved: false,
        actionsTaken: []
      });
    }

    // AI service health alerts
    for (const [service, status] of Object.entries(metrics.aiServiceHealth)) {
      if (status !== 'healthy') {
        alerts.push({
          id: `ai-service-${service}-${Date.now()}`,
          type: 'ai_service',
          severity: status === 'down' ? 'critical' : 'medium',
          message: `AI service ${service} is ${status}`,
          metrics: { service, status },
          timestamp: new Date(),
          resolved: false,
          actionsTaken: []
        });
      }
    }

    // Store alerts
    for (const alert of alerts) {
      this.activeAlerts.set(alert.id, alert);
      await this.persistAlert(alert);
    }
  }

  /**
   * Create service-specific alert
   */
  private async createServiceAlert(serviceName: string, health: ServiceHealthCheck): Promise<void> {
    const alert: PerformanceAlert = {
      id: `service-${serviceName}-${Date.now()}`,
      type: 'ai_service',
      severity: health.status === 'down' ? 'critical' : 'medium',
      message: `Service ${serviceName} is ${health.status} (${health.errorCount} recent errors)`,
      metrics: {
        service: serviceName,
        status: health.status,
        responseTime: health.responseTime,
        errorCount: health.errorCount,
        uptime: health.uptime
      },
      timestamp: new Date(),
      resolved: false,
      actionsTaken: []
    };

    this.activeAlerts.set(alert.id, alert);
    await this.persistAlert(alert);
  }

  /**
   * Process and resolve alerts
   */
  private async processAlerts(): Promise<void> {
    for (const [alertId, alert] of this.activeAlerts) {
      if (!alert.resolved) {
        const shouldResolve = await this.shouldResolveAlert(alert);
        
        if (shouldResolve) {
          alert.resolved = true;
          alert.resolvedAt = new Date();
          alert.actionsTaken.push('Auto-resolved: metrics returned to normal');
          
          await this.persistAlert(alert);
          logger.info(`Alert resolved: ${alert.message}`);
        }
      }
    }

    // Clean up old resolved alerts
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    for (const [alertId, alert] of this.activeAlerts) {
      if (alert.resolved && alert.resolvedAt && alert.resolvedAt < oneDayAgo) {
        this.activeAlerts.delete(alertId);
      }
    }
  }

  /**
   * Check if alert should be resolved
   */
  private async shouldResolveAlert(alert: PerformanceAlert): Promise<boolean> {
    const latestMetrics = this.systemMetrics[this.systemMetrics.length - 1];
    if (!latestMetrics) return false;

    switch (alert.type) {
      case 'resource':
        if (alert.message.includes('CPU')) {
          return latestMetrics.cpuUsage < this.performanceThresholds.cpuUsage;
        }
        if (alert.message.includes('memory')) {
          return latestMetrics.memoryUsage < this.performanceThresholds.memoryUsage;
        }
        break;
      
      case 'performance':
        return latestMetrics.responseTime < this.performanceThresholds.responseTime;
      
      case 'error':
        return latestMetrics.errorRate < this.performanceThresholds.errorRate;
      
      case 'ai_service':
        const serviceName = alert.metrics.service;
        return latestMetrics.aiServiceHealth[serviceName] === 'healthy';
    }

    return false;
  }

  /**
   * Track user session
   */
  trackUserSession(userId: string, sessionId: string): void {
    this.userSessions.set(sessionId, {
      userId,
      sessionId,
      startTime: new Date(),
      actionsCount: 0,
      errorsCount: 0,
      totalCost: 0,
      averageResponseTime: 0,
      servicesUsed: []
    });
  }

  /**
   * Update session metrics
   */
  updateSessionMetrics(sessionId: string, updates: Partial<UserSessionMetrics>): void {
    const session = this.userSessions.get(sessionId);
    if (session) {
      Object.assign(session, updates);
    }
  }

  /**
   * End user session
   */
  async endUserSession(sessionId: string): Promise<void> {
    const session = this.userSessions.get(sessionId);
    if (session) {
      session.endTime = new Date();
      
      try {
        // Verify user exists before creating activity
        const userExists = await prisma.user.findUnique({
          where: { id: session.userId },
          select: { id: true }
        });
        
        if (userExists) {
          // Store session data for valid users
          await prisma.userActivity.create({
            data: {
              userId: session.userId,
              action: 'session_end',
              resource: 'user_session',
              metadata: JSON.stringify(session)
            }
          });
        } else {
          // Log session end for invalid users as system activity
          await prisma.systemActivity.create({
            data: {
              type: 'session',
              action: 'invalid_user_session_end',
              resource: 'user_session',
              metadata: JSON.stringify({ ...session, invalidUserId: session.userId }),
              severity: 'medium'
            }
          });
          logger.warn(`Session ended for non-existent user: ${session.userId}`);
        }
      } catch (error) {
        logger.error('Failed to persist session end:', error);
      }
      
      this.userSessions.delete(sessionId);
    }
  }

  /**
   * Get current system status
   */
  getSystemStatus(): {
    overall: 'healthy' | 'degraded' | 'down';
    metrics: SystemMetrics | null;
    activeAlerts: PerformanceAlert[];
    serviceHealth: ServiceHealthCheck[];
  } {
    const latestMetrics = this.systemMetrics[this.systemMetrics.length - 1] || null;
    const activeAlerts = Array.from(this.activeAlerts.values()).filter(alert => !alert.resolved);
    const serviceHealth = Array.from(this.serviceHealth.values());
    
    // Determine overall status
    let overall: 'healthy' | 'degraded' | 'down' = 'healthy';
    
    if (activeAlerts.some(alert => alert.severity === 'critical')) {
      overall = 'down';
    } else if (activeAlerts.some(alert => alert.severity === 'high' || alert.severity === 'medium')) {
      overall = 'degraded';
    }

    return {
      overall,
      metrics: latestMetrics,
      activeAlerts,
      serviceHealth
    };
  }

  /**
   * Determine if metrics should be persisted
   */
  private shouldPersistMetrics(metrics: SystemMetrics): boolean {
    return (
      metrics.cpuUsage > 70 ||
      metrics.memoryUsage > 70 ||
      metrics.errorRate > 0.02 ||
      metrics.responseTime > 1000 ||
      Object.values(metrics.aiServiceHealth).some(status => status !== 'healthy')
    );
  }

  /**
   * Get metrics severity level
   */
  private getMetricsSeverity(metrics: SystemMetrics): string {
    if (metrics.cpuUsage > 90 || metrics.memoryUsage > 90 || metrics.errorRate > 0.05) {
      return 'critical';
    }
    if (metrics.cpuUsage > 80 || metrics.memoryUsage > 80 || metrics.errorRate > 0.03) {
      return 'high';
    }
    if (metrics.cpuUsage > 70 || metrics.memoryUsage > 70 || metrics.errorRate > 0.02) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * Persist metrics to database
   */
  private async persistMetrics(metrics: SystemMetrics): Promise<void> {
    try {
      await prisma.systemActivity.create({
        data: {
          type: 'metrics',
          action: 'system_metrics_collection',
          resource: 'monitoring',
          metadata: JSON.stringify(metrics),
          severity: this.getMetricsSeverity(metrics)
        }
      });
    } catch (error) {
      logger.error('Failed to persist metrics:', error);
    }
  }

  /**
   * Persist alert to database
   */
  private async persistAlert(alert: PerformanceAlert): Promise<void> {
    try {
      await prisma.systemActivity.create({
        data: {
          type: 'alert',
          action: 'system_alert_triggered',
          resource: 'monitoring',
          metadata: JSON.stringify(alert),
          severity: alert.severity
        }
      });
    } catch (error) {
      logger.error('Failed to persist alert:', error);
    }
  }

  /**
   * Clean up old data
   */
  private cleanupOldData(): void {
    // Keep only last 24 hours of metrics
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    this.systemMetrics = this.systemMetrics.filter(metric => metric.timestamp > oneDayAgo);
    
    // Clean up old user sessions
    for (const [sessionId, session] of this.userSessions) {
      if (session.startTime < oneDayAgo) {
        this.userSessions.delete(sessionId);
      }
    }
  }
}

export const enhancedMonitoringService = EnhancedMonitoringService.getInstance();