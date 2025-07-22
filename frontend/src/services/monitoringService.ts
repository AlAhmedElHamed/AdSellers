/**
 * System Monitoring Service
 * Provides comprehensive system monitoring, health checks, and alerting capabilities
 */

// Metric types
type MetricType = 
  | 'performance'
  | 'error'
  | 'user_activity'
  | 'api_response'
  | 'memory_usage'
  | 'network'
  | 'business'
  | 'security'
  | 'availability'

// Metric data point
interface MetricDataPoint {
  timestamp: number
  value: number
  tags?: Record<string, string>
  metadata?: Record<string, any>
}

// Metric definition
interface Metric {
  id: string
  name: string
  type: MetricType
  unit: string
  description: string
  dataPoints: MetricDataPoint[]
  thresholds: {
    warning?: number
    critical?: number
  }
  enabled: boolean
  retention: number // in milliseconds
}

// Alert severity levels
type AlertSeverity = 'info' | 'warning' | 'error' | 'critical'

// Alert interface
interface Alert {
  id: string
  metricId: string
  severity: AlertSeverity
  title: string
  message: string
  timestamp: number
  acknowledged: boolean
  resolved: boolean
  resolvedAt?: number
  resolvedBy?: string
  tags: string[]
  metadata: Record<string, any>
}

// Health check status
type HealthStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown'

// Health check result
interface HealthCheckResult {
  name: string
  status: HealthStatus
  message?: string
  responseTime?: number
  timestamp: number
  metadata?: Record<string, any>
}

// System health overview
interface SystemHealth {
  overall: HealthStatus
  services: HealthCheckResult[]
  metrics: {
    uptime: number
    responseTime: number
    errorRate: number
    memoryUsage: number
    cpuUsage: number
  }
  lastUpdated: number
}

// Performance observer entry
interface PerformanceEntry {
  name: string
  entryType: string
  startTime: number
  duration: number
  metadata?: Record<string, any>
}

// Error tracking entry
interface ErrorEntry {
  id: string
  message: string
  stack?: string
  timestamp: number
  url: string
  lineNumber?: number
  columnNumber?: number
  userAgent: string
  userId?: string
  sessionId: string
  severity: AlertSeverity
  resolved: boolean
  occurrences: number
}

/**
 * Comprehensive System Monitoring Service
 */
export class MonitoringService {
  private metrics = new Map<string, Metric>()
  private alerts: Alert[] = []
  private errors: ErrorEntry[] = []
  private healthChecks = new Map<string, () => Promise<HealthCheckResult>>()
  private performanceObserver?: PerformanceObserver
  private isMonitoring = false
  
  private readonly maxAlerts = 1000
  private readonly maxErrors = 500
  private readonly cleanupInterval = 60 * 60 * 1000 // 1 hour
  private readonly healthCheckInterval = 30 * 1000 // 30 seconds

  constructor() {
    this.initializeDefaultMetrics()
    this.setupPerformanceObserver()
    this.setupErrorTracking()
    this.startMonitoring()
  }

  /**
   * Start monitoring
   */
  startMonitoring(): void {
    if (this.isMonitoring) return

    this.isMonitoring = true
    
    // Start health checks
    this.startHealthChecks()
    
    // Start cleanup timer
    this.startCleanupTimer()
    
    // Start performance monitoring
    this.startPerformanceMonitoring()
    
    console.log('System monitoring started')
  }

  /**
   * Stop monitoring
   */
  stopMonitoring(): void {
    this.isMonitoring = false
    
    if (this.performanceObserver) {
      this.performanceObserver.disconnect()
    }
    
    console.log('System monitoring stopped')
  }

  /**
   * Record metric data point
   */
  recordMetric(
    metricId: string,
    value: number,
    tags?: Record<string, string>,
    metadata?: Record<string, any>
  ): void {
    const metric = this.metrics.get(metricId)
    if (!metric || !metric.enabled) return

    const dataPoint: MetricDataPoint = {
      timestamp: Date.now(),
      value,
      tags,
      metadata
    }

    metric.dataPoints.push(dataPoint)

    // Keep only recent data points based on retention
    const cutoff = Date.now() - metric.retention
    metric.dataPoints = metric.dataPoints.filter(dp => dp.timestamp > cutoff)

    // Check thresholds and create alerts if needed
    this.checkThresholds(metric, dataPoint)

    // Persist metrics
    this.persistMetrics()
  }

  /**
   * Get metric data
   */
  getMetric(metricId: string): Metric | undefined {
    return this.metrics.get(metricId)
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): Metric[] {
    return Array.from(this.metrics.values())
  }

  /**
   * Get metric data points within time range
   */
  getMetricData(
    metricId: string,
    startTime: number,
    endTime: number
  ): MetricDataPoint[] {
    const metric = this.metrics.get(metricId)
    if (!metric) return []

    return metric.dataPoints.filter(dp => 
      dp.timestamp >= startTime && dp.timestamp <= endTime
    )
  }

  /**
   * Create custom metric
   */
  createMetric(metricData: Omit<Metric, 'id' | 'dataPoints'>): string {
    const id = this.generateMetricId(metricData.name)
    
    const metric: Metric = {
      id,
      dataPoints: [],
      ...metricData
    }

    this.metrics.set(id, metric)
    this.persistMetrics()
    
    return id
  }

  /**
   * Update metric configuration
   */
  updateMetric(metricId: string, updates: Partial<Metric>): boolean {
    const metric = this.metrics.get(metricId)
    if (!metric) return false

    Object.assign(metric, updates)
    this.persistMetrics()
    
    return true
  }

  /**
   * Delete metric
   */
  deleteMetric(metricId: string): boolean {
    const deleted = this.metrics.delete(metricId)
    if (deleted) {
      this.persistMetrics()
    }
    return deleted
  }

  /**
   * Get active alerts
   */
  getAlerts(filters?: {
    severity?: AlertSeverity
    acknowledged?: boolean
    resolved?: boolean
    metricId?: string
  }): Alert[] {
    let filteredAlerts = [...this.alerts]

    if (filters) {
      if (filters.severity) {
        filteredAlerts = filteredAlerts.filter(a => a.severity === filters.severity)
      }
      if (filters.acknowledged !== undefined) {
        filteredAlerts = filteredAlerts.filter(a => a.acknowledged === filters.acknowledged)
      }
      if (filters.resolved !== undefined) {
        filteredAlerts = filteredAlerts.filter(a => a.resolved === filters.resolved)
      }
      if (filters.metricId) {
        filteredAlerts = filteredAlerts.filter(a => a.metricId === filters.metricId)
      }
    }

    return filteredAlerts.sort((a, b) => b.timestamp - a.timestamp)
  }

  /**
   * Acknowledge alert
   */
  acknowledgeAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId)
    if (!alert) return false

    alert.acknowledged = true
    this.persistAlerts()
    
    return true
  }

  /**
   * Resolve alert
   */
  resolveAlert(alertId: string, resolvedBy?: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId)
    if (!alert) return false

    alert.resolved = true
    alert.resolvedAt = Date.now()
    alert.resolvedBy = resolvedBy
    this.persistAlerts()
    
    return true
  }

  /**
   * Track error
   */
  trackError(
    error: Error,
    metadata?: Record<string, any>,
    severity: AlertSeverity = 'error'
  ): string {
    const errorId = this.generateErrorId()
    
    // Check if this error already exists
    const existingError = this.errors.find(e => 
      e.message === error.message && 
      e.stack === error.stack &&
      !e.resolved
    )

    if (existingError) {
      existingError.occurrences++
      existingError.timestamp = Date.now()
      return existingError.id
    }

    const errorEntry: ErrorEntry = {
      id: errorId,
      message: error.message,
      stack: error.stack,
      timestamp: Date.now(),
      url: window.location.href,
      lineNumber: (error as any).lineno,
      columnNumber: (error as any).colno,
      userAgent: navigator.userAgent,
      userId: this.getCurrentUserId(),
      sessionId: this.getSessionId(),
      severity,
      resolved: false,
      occurrences: 1
    }

    if (metadata) {
      errorEntry.metadata = metadata
    }

    this.errors.unshift(errorEntry)

    // Keep only recent errors
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(0, this.maxErrors)
    }

    // Create alert for critical errors
    if (severity === 'critical' || severity === 'error') {
      this.createAlert({
        metricId: 'errors',
        severity,
        title: 'Application Error',
        message: error.message,
        tags: ['error', 'application'],
        metadata: { errorId, ...metadata }
      })
    }

    // Record error metric
    this.recordMetric('error_count', 1, { severity }, { errorId })

    this.persistErrors()
    return errorId
  }

  /**
   * Get errors
   */
  getErrors(filters?: {
    severity?: AlertSeverity
    resolved?: boolean
    timeRange?: { start: number; end: number }
  }): ErrorEntry[] {
    let filteredErrors = [...this.errors]

    if (filters) {
      if (filters.severity) {
        filteredErrors = filteredErrors.filter(e => e.severity === filters.severity)
      }
      if (filters.resolved !== undefined) {
        filteredErrors = filteredErrors.filter(e => e.resolved === filters.resolved)
      }
      if (filters.timeRange) {
        filteredErrors = filteredErrors.filter(e => 
          e.timestamp >= filters.timeRange!.start && 
          e.timestamp <= filters.timeRange!.end
        )
      }
    }

    return filteredErrors
  }

  /**
   * Resolve error
   */
  resolveError(errorId: string): boolean {
    const error = this.errors.find(e => e.id === errorId)
    if (!error) return false

    error.resolved = true
    this.persistErrors()
    
    return true
  }

  /**
   * Register health check
   */
  registerHealthCheck(
    name: string,
    checkFunction: () => Promise<HealthCheckResult>
  ): void {
    this.healthChecks.set(name, checkFunction)
  }

  /**
   * Run health checks
   */
  async runHealthChecks(): Promise<SystemHealth> {
    const results: HealthCheckResult[] = []
    
    for (const [name, checkFn] of this.healthChecks.entries()) {
      try {
        const result = await Promise.race([
          checkFn(),
          new Promise<HealthCheckResult>((_, reject) => 
            setTimeout(() => reject(new Error('Health check timeout')), 5000)
          )
        ])
        results.push(result)
      } catch (error) {
        results.push({
          name,
          status: 'unhealthy',
          message: error instanceof Error ? error.message : 'Unknown error',
          timestamp: Date.now()
        })
      }
    }

    // Calculate overall health
    const healthyCount = results.filter(r => r.status === 'healthy').length
    const degradedCount = results.filter(r => r.status === 'degraded').length
    const unhealthyCount = results.filter(r => r.status === 'unhealthy').length

    let overall: HealthStatus = 'healthy'
    if (unhealthyCount > 0) {
      overall = 'unhealthy'
    } else if (degradedCount > 0) {
      overall = 'degraded'
    }

    // Get system metrics
    const uptime = performance.now()
    const responseTimeMetric = this.metrics.get('api_response_time')
    const errorRateMetric = this.metrics.get('error_rate')
    const memoryMetric = this.metrics.get('memory_usage')

    const avgResponseTime = this.calculateAverage(responseTimeMetric?.dataPoints || [])
    const errorRate = this.calculateAverage(errorRateMetric?.dataPoints || [])
    const memoryUsage = this.getLatestValue(memoryMetric?.dataPoints || [])

    return {
      overall,
      services: results,
      metrics: {
        uptime,
        responseTime: avgResponseTime,
        errorRate,
        memoryUsage,
        cpuUsage: 0 // Would need additional API for CPU usage
      },
      lastUpdated: Date.now()
    }
  }

  /**
   * Get monitoring dashboard data
   */
  async getDashboardData(): Promise<{
    health: SystemHealth
    alerts: Alert[]
    errors: ErrorEntry[]
    metrics: {
      performance: MetricDataPoint[]
      errors: MetricDataPoint[]
      users: MetricDataPoint[]
      api: MetricDataPoint[]
    }
  }> {
    const health = await this.runHealthChecks()
    const alerts = this.getAlerts({ resolved: false }).slice(0, 10)
    const errors = this.getErrors({ resolved: false }).slice(0, 10)

    const now = Date.now()
    const last24Hours = now - (24 * 60 * 60 * 1000)

    const metrics = {
      performance: this.getMetricData('page_load_time', last24Hours, now),
      errors: this.getMetricData('error_count', last24Hours, now),
      users: this.getMetricData('active_users', last24Hours, now),
      api: this.getMetricData('api_response_time', last24Hours, now)
    }

    return { health, alerts, errors, metrics }
  }

  /**
   * Initialize default metrics
   */
  private initializeDefaultMetrics(): void {
    const defaultMetrics: Omit<Metric, 'id' | 'dataPoints'>[] = [
      {
        name: 'Page Load Time',
        type: 'performance',
        unit: 'ms',
        description: 'Time taken to load pages',
        thresholds: { warning: 2000, critical: 5000 },
        enabled: true,
        retention: 7 * 24 * 60 * 60 * 1000 // 7 days
      },
      {
        name: 'API Response Time',
        type: 'api_response',
        unit: 'ms',
        description: 'API response time',
        thresholds: { warning: 1000, critical: 3000 },
        enabled: true,
        retention: 7 * 24 * 60 * 60 * 1000
      },
      {
        name: 'Error Count',
        type: 'error',
        unit: 'count',
        description: 'Number of errors',
        thresholds: { warning: 10, critical: 50 },
        enabled: true,
        retention: 30 * 24 * 60 * 60 * 1000 // 30 days
      },
      {
        name: 'Memory Usage',
        type: 'memory_usage',
        unit: 'MB',
        description: 'Memory usage',
        thresholds: { warning: 100, critical: 200 },
        enabled: true,
        retention: 24 * 60 * 60 * 1000 // 24 hours
      },
      {
        name: 'Active Users',
        type: 'user_activity',
        unit: 'count',
        description: 'Number of active users',
        thresholds: {},
        enabled: true,
        retention: 30 * 24 * 60 * 60 * 1000
      }
    ]

    defaultMetrics.forEach(metric => this.createMetric(metric))
  }

  /**
   * Setup performance observer
   */
  private setupPerformanceObserver(): void {
    if (typeof PerformanceObserver === 'undefined') return

    this.performanceObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.handlePerformanceEntry(entry as any)
      }
    })

    try {
      this.performanceObserver.observe({ 
        entryTypes: ['navigation', 'resource', 'measure', 'mark'] 
      })
    } catch (error) {
      console.warn('Performance observer not supported:', error)
    }
  }

  /**
   * Handle performance entry
   */
  private handlePerformanceEntry(entry: PerformanceEntry): void {
    switch (entry.entryType) {
      case 'navigation':
        this.recordMetric('page_load_time', entry.duration, {
          type: 'navigation'
        })
        break
      case 'resource':
        if (entry.name.includes('/api/')) {
          this.recordMetric('api_response_time', entry.duration, {
            endpoint: entry.name
          })
        }
        break
      case 'measure':
        this.recordMetric('custom_timing', entry.duration, {
          name: entry.name
        })
        break
    }
  }

  /**
   * Setup error tracking
   */
  private setupErrorTracking(): void {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.trackError(event.error || new Error(event.message), {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      })
    })

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.trackError(
        event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
        { type: 'unhandled_promise_rejection' },
        'error'
      )
    })
  }

  /**
   * Start performance monitoring
   */
  private startPerformanceMonitoring(): void {
    // Monitor memory usage
    setInterval(() => {
      if ('memory' in performance) {
        const memory = (performance as any).memory
        this.recordMetric('memory_usage', memory.usedJSHeapSize / 1024 / 1024) // MB
      }
    }, 30000) // Every 30 seconds

    // Monitor network status
    if ('connection' in navigator) {
      const connection = (navigator as any).connection
      setInterval(() => {
        this.recordMetric('network_speed', connection.downlink || 0, {
          type: connection.effectiveType || 'unknown'
        })
      }, 60000) // Every minute
    }
  }

  /**
   * Start health checks
   */
  private startHealthChecks(): void {
    // Register default health checks
    this.registerHealthCheck('api', async () => {
      try {
        const start = Date.now()
        const response = await fetch('/api/health', { method: 'HEAD' })
        const responseTime = Date.now() - start
        
        return {
          name: 'api',
          status: response.ok ? 'healthy' : 'unhealthy',
          responseTime,
          timestamp: Date.now()
        }
      } catch (error) {
        return {
          name: 'api',
          status: 'unhealthy',
          message: error instanceof Error ? error.message : 'Unknown error',
          timestamp: Date.now()
        }
      }
    })

    this.registerHealthCheck('localStorage', async () => {
      try {
        const testKey = 'health_check_test'
        localStorage.setItem(testKey, 'test')
        localStorage.removeItem(testKey)
        
        return {
          name: 'localStorage',
          status: 'healthy',
          timestamp: Date.now()
        }
      } catch (error) {
        return {
          name: 'localStorage',
          status: 'unhealthy',
          message: 'localStorage not available',
          timestamp: Date.now()
        }
      }
    })

    // Run health checks periodically
    setInterval(async () => {
      const health = await this.runHealthChecks()
      
      // Create alerts for unhealthy services
      health.services.forEach(service => {
        if (service.status === 'unhealthy') {
          this.createAlert({
            metricId: 'health_check',
            severity: 'critical',
            title: `Service Unhealthy: ${service.name}`,
            message: service.message || 'Service is not responding',
            tags: ['health', 'service', service.name],
            metadata: { service: service.name, responseTime: service.responseTime }
          })
        }
      })
    }, this.healthCheckInterval)
  }

  /**
   * Check metric thresholds
   */
  private checkThresholds(metric: Metric, dataPoint: MetricDataPoint): void {
    const { warning, critical } = metric.thresholds

    if (critical && dataPoint.value >= critical) {
      this.createAlert({
        metricId: metric.id,
        severity: 'critical',
        title: `Critical Threshold Exceeded: ${metric.name}`,
        message: `${metric.name} has exceeded critical threshold (${dataPoint.value} >= ${critical})`,
        tags: ['threshold', 'critical', metric.type],
        metadata: { value: dataPoint.value, threshold: critical }
      })
    } else if (warning && dataPoint.value >= warning) {
      this.createAlert({
        metricId: metric.id,
        severity: 'warning',
        title: `Warning Threshold Exceeded: ${metric.name}`,
        message: `${metric.name} has exceeded warning threshold (${dataPoint.value} >= ${warning})`,
        tags: ['threshold', 'warning', metric.type],
        metadata: { value: dataPoint.value, threshold: warning }
      })
    }
  }

  /**
   * Create alert
   */
  private createAlert(alertData: Omit<Alert, 'id' | 'timestamp' | 'acknowledged' | 'resolved'>): void {
    const alert: Alert = {
      id: this.generateAlertId(),
      timestamp: Date.now(),
      acknowledged: false,
      resolved: false,
      ...alertData
    }

    this.alerts.unshift(alert)

    // Keep only recent alerts
    if (this.alerts.length > this.maxAlerts) {
      this.alerts = this.alerts.slice(0, this.maxAlerts)
    }

    this.persistAlerts()
    
    // Emit alert event
    this.emitAlert(alert)
  }

  /**
   * Emit alert event
   */
  private emitAlert(alert: Alert): void {
    // In a real implementation, this would send notifications
    console.warn(`ALERT [${alert.severity.toUpperCase()}]: ${alert.title}`, alert)
    
    // Could integrate with notification service, email, Slack, etc.
  }

  /**
   * Start cleanup timer
   */
  private startCleanupTimer(): void {
    setInterval(() => {
      this.cleanupOldData()
    }, this.cleanupInterval)
  }

  /**
   * Cleanup old data
   */
  private cleanupOldData(): void {
    const now = Date.now()
    
    // Cleanup old metric data points
    for (const metric of this.metrics.values()) {
      const cutoff = now - metric.retention
      metric.dataPoints = metric.dataPoints.filter(dp => dp.timestamp > cutoff)
    }

    // Cleanup old alerts (keep for 30 days)
    const alertCutoff = now - (30 * 24 * 60 * 60 * 1000)
    this.alerts = this.alerts.filter(alert => alert.timestamp > alertCutoff)

    // Cleanup old errors (keep for 30 days)
    const errorCutoff = now - (30 * 24 * 60 * 60 * 1000)
    this.errors = this.errors.filter(error => error.timestamp > errorCutoff)

    // Persist cleaned data
    this.persistMetrics()
    this.persistAlerts()
    this.persistErrors()
  }

  // Utility methods
  private generateMetricId(name: string): string {
    return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
  }

  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private getCurrentUserId(): string | undefined {
    // In a real implementation, get from auth store
    return undefined
  }

  private getSessionId(): string {
    // Generate or get session ID
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private calculateAverage(dataPoints: MetricDataPoint[]): number {
    if (dataPoints.length === 0) return 0
    const sum = dataPoints.reduce((acc, dp) => acc + dp.value, 0)
    return sum / dataPoints.length
  }

  private getLatestValue(dataPoints: MetricDataPoint[]): number {
    if (dataPoints.length === 0) return 0
    return dataPoints[dataPoints.length - 1].value
  }

  private persistMetrics(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      const metricsData = Array.from(this.metrics.entries())
      localStorage.setItem('adsellers_metrics', JSON.stringify(metricsData))
    } catch (error) {
      console.warn('Failed to persist metrics:', error)
    }
  }

  private persistAlerts(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      localStorage.setItem('adsellers_alerts', JSON.stringify(this.alerts))
    } catch (error) {
      console.warn('Failed to persist alerts:', error)
    }
  }

  private persistErrors(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      localStorage.setItem('adsellers_errors', JSON.stringify(this.errors))
    } catch (error) {
      console.warn('Failed to persist errors:', error)
    }
  }
}

// Global monitoring service instance
export const monitoringService = new MonitoringService()

// Export types for external use
export type {
  MetricType,
  MetricDataPoint,
  Metric,
  AlertSeverity,
  Alert,
  HealthStatus,
  HealthCheckResult,
  SystemHealth,
  ErrorEntry
}

export default monitoringService
