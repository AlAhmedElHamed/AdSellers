import { errorLogger, ErrorFactory, ErrorType, ErrorSeverity } from './errorHandling';

// Performance metric types
export interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  category: MetricCategory;
  threshold?: {
    warning: number;
    critical: number;
  };
  metadata?: Record<string, any>;
}

export enum MetricCategory {
  LOADING = 'LOADING',
  RENDERING = 'RENDERING',
  NETWORK = 'NETWORK',
  MEMORY = 'MEMORY',
  USER_INTERACTION = 'USER_INTERACTION',
  BUSINESS = 'BUSINESS'
}

export interface PerformanceAlert {
  id: string;
  metricId: string;
  level: 'warning' | 'critical';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  resolvedAt?: Date;
}

export interface PerformanceReport {
  id: string;
  period: {
    start: Date;
    end: Date;
  };
  metrics: PerformanceMetric[];
  alerts: PerformanceAlert[];
  recommendations: string[];
  score: number; // 0-100
  generatedAt: Date;
}

// Web Vitals interface
export interface WebVitals {
  fcp: number; // First Contentful Paint
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
}

// Performance monitoring service
export class PerformanceMonitoringService {
  private metrics: Map<string, PerformanceMetric[]> = new Map();
  private alerts: PerformanceAlert[] = [];
  private observers: Map<string, PerformanceObserver> = new Map();
  private lastAlertTime: Map<string, number> = new Map();
  private isMonitoring = false;
  private reportingInterval?: number;
  private readonly ALERT_THROTTLE_MS = 5000; // 5 seconds between same alert types

  // Thresholds for different metrics (in milliseconds unless specified)
  private readonly thresholds = {
    fcp: { warning: 1800, critical: 3000 },
    lcp: { warning: 2500, critical: 4000 },
    fid: { warning: 100, critical: 300 },
    cls: { warning: 0.1, critical: 0.25 }, // unitless
    ttfb: { warning: 800, critical: 1800 },
    memoryUsage: { warning: 50, critical: 80 }, // percentage
    networkLatency: { warning: 1000, critical: 3000 },
    renderTime: { warning: 16, critical: 33 }, // 60fps = 16ms, 30fps = 33ms
  };

  constructor() {
    this.setupPerformanceObservers();
  }

  // Start monitoring
  startMonitoring(): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.collectWebVitals();
    this.monitorMemoryUsage();
    this.monitorNetworkPerformance();
    this.monitorUserInteractions();

    // Start periodic reporting
    this.reportingInterval = window.setInterval(() => {
      this.generatePerformanceReport();
    }, 60000); // Every minute

    console.log('🚀 Performance monitoring started');
  }

  // Stop monitoring
  stopMonitoring(): void {
    if (!this.isMonitoring) return;

    this.isMonitoring = false;
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();

    if (this.reportingInterval) {
      clearInterval(this.reportingInterval);
      this.reportingInterval = undefined;
    }

    console.log('⏹️ Performance monitoring stopped');
  }

  // Check if monitoring is active
  isMonitoringActive(): boolean {
    return this.isMonitoring;
  }

  // Record custom metric
  recordMetric(
    name: string,
    value: number,
    category: MetricCategory,
    unit = 'ms',
    metadata?: Record<string, any>
  ): void {
    const metric: PerformanceMetric = {
      id: crypto.randomUUID(),
      name,
      value,
      unit,
      timestamp: new Date(),
      category,
      threshold: this.getThreshold(name),
      metadata
    };

    // Store metric
    const categoryMetrics = this.metrics.get(category) || [];
    categoryMetrics.push(metric);
    this.metrics.set(category, categoryMetrics);

    // Check for alerts
    this.checkThresholds(metric);

    // Log in development
    if (import.meta.env.MODE === 'development') {
      console.log(`📊 Metric recorded: ${name} = ${value}${unit}`);
    }
  }

  // Get metrics by category
  getMetrics(category?: MetricCategory, limit = 100): PerformanceMetric[] {
    if (category) {
      return (this.metrics.get(category) || []).slice(-limit);
    }

    const allMetrics: PerformanceMetric[] = [];
    this.metrics.forEach(metrics => allMetrics.push(...metrics));
    return allMetrics
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  // Get active alerts
  getAlerts(): PerformanceAlert[] {
    return this.alerts.filter(alert => !alert.acknowledged);
  }

  // Acknowledge alert
  acknowledgeAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }

  // Get current Web Vitals
  getWebVitals(): WebVitals {
    const fcpMetrics = this.getMetrics(MetricCategory.LOADING).filter(m => m.name === 'FCP');
    const lcpMetrics = this.getMetrics(MetricCategory.LOADING).filter(m => m.name === 'LCP');
    const fidMetrics = this.getMetrics(MetricCategory.USER_INTERACTION).filter(m => m.name === 'FID');
    const clsMetrics = this.getMetrics(MetricCategory.RENDERING).filter(m => m.name === 'CLS');
    const ttfbMetrics = this.getMetrics(MetricCategory.NETWORK).filter(m => m.name === 'TTFB');

    return {
       fcp: fcpMetrics.length > 0 ? fcpMetrics[fcpMetrics.length - 1].value : 0,
       lcp: lcpMetrics.length > 0 ? lcpMetrics[lcpMetrics.length - 1].value : 0,
       fid: fidMetrics.length > 0 ? fidMetrics[fidMetrics.length - 1].value : 0,
       cls: clsMetrics.length > 0 ? clsMetrics[clsMetrics.length - 1].value : 0,
       ttfb: ttfbMetrics.length > 0 ? ttfbMetrics[ttfbMetrics.length - 1].value : 0,
     };
   }

  // Generate performance report
  generatePerformanceReport(period?: { start: Date; end: Date }): PerformanceReport {
    const now = new Date();
    const reportPeriod = period || {
      start: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Last 24 hours
      end: now
    };

    const periodMetrics = this.getMetrics().filter(
      metric => metric.timestamp >= reportPeriod.start && metric.timestamp <= reportPeriod.end
    );

    const periodAlerts = this.alerts.filter(
      alert => alert.timestamp >= reportPeriod.start && alert.timestamp <= reportPeriod.end
    );

    const score = this.calculatePerformanceScore(periodMetrics);
    const recommendations = this.generateRecommendations(periodMetrics, periodAlerts);

    const report: PerformanceReport = {
      id: crypto.randomUUID(),
      period: reportPeriod,
      metrics: periodMetrics,
      alerts: periodAlerts,
      recommendations,
      score,
      generatedAt: now
    };

    // Send report to analytics service
    this.sendReportToAnalytics(report);

    return report;
  }

  // Setup performance observers
  private setupPerformanceObservers(): void {
    if (!('PerformanceObserver' in window)) {
      console.warn('PerformanceObserver not supported');
      return;
    }

    // Navigation timing
    const navObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'navigation') {
          const navEntry = entry as PerformanceNavigationTiming;
          this.recordMetric('TTFB', navEntry.responseStart - navEntry.requestStart, MetricCategory.NETWORK);
          this.recordMetric('DOM_LOAD', navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart, MetricCategory.LOADING);
          this.recordMetric('PAGE_LOAD', navEntry.loadEventEnd - navEntry.loadEventStart, MetricCategory.LOADING);
        }
      });
    });
    navObserver.observe({ entryTypes: ['navigation'] });
    this.observers.set('navigation', navObserver);

    // Resource timing
    const resourceObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'resource') {
          const resourceEntry = entry as PerformanceResourceTiming;
          this.recordMetric(
            'RESOURCE_LOAD',
            resourceEntry.responseEnd - resourceEntry.requestStart,
            MetricCategory.NETWORK,
            'ms',
            { name: resourceEntry.name, type: resourceEntry.initiatorType }
          );
        }
      });
    });
    resourceObserver.observe({ entryTypes: ['resource'] });
    this.observers.set('resource', resourceObserver);

    // Long tasks
    const longTaskObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'longtask') {
          this.recordMetric('LONG_TASK', entry.duration, MetricCategory.RENDERING);
          
          // Create alert for long tasks (throttled to prevent feedback loops)
          if (entry.duration > 100) { // Only alert for tasks > 100ms
            this.createAlert(
              'long-task',
              'critical',
              `Long task detected: ${entry.duration.toFixed(2)}ms`
            );
          }
        }
      });
    });
    longTaskObserver.observe({ entryTypes: ['longtask'] });
    this.observers.set('longtask', longTaskObserver);
  }

  // Collect Web Vitals
  private collectWebVitals(): void {
    // This would typically use the web-vitals library
    // For now, we'll simulate the collection
    if ('PerformanceObserver' in window) {
      // FCP
      const paintObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.name === 'first-contentful-paint') {
            this.recordMetric('FCP', entry.startTime, MetricCategory.LOADING);
          }
        });
      });
      paintObserver.observe({ entryTypes: ['paint'] });
      this.observers.set('paint', paintObserver);
    }
  }

  // Monitor memory usage
  private monitorMemoryUsage(): void {
    if ('memory' in performance) {
      const checkMemory = () => {
        const memory = (performance as any).memory;
        const usedPercent = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100;
        
        this.recordMetric('MEMORY_USAGE', usedPercent, MetricCategory.MEMORY, '%', {
          used: memory.usedJSHeapSize,
          total: memory.totalJSHeapSize,
          limit: memory.jsHeapSizeLimit
        });
      };

      checkMemory();
      setInterval(checkMemory, 30000); // Every 30 seconds
    }
  }

  // Monitor network performance
  private monitorNetworkPerformance(): void {
    // Monitor fetch requests
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const start = performance.now();
      try {
        const response = await originalFetch(...args);
        const duration = performance.now() - start;
        
        this.recordMetric('NETWORK_REQUEST', duration, MetricCategory.NETWORK, 'ms', {
          url: args[0],
          status: response.status,
          ok: response.ok
        });
        
        return response;
      } catch (error) {
        const duration = performance.now() - start;
        this.recordMetric('NETWORK_ERROR', duration, MetricCategory.NETWORK, 'ms', {
          url: args[0],
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        throw error;
      }
    };
  }

  // Monitor user interactions
  private monitorUserInteractions(): void {
    const interactionTypes = ['click', 'keydown', 'scroll'];
    
    interactionTypes.forEach(type => {
      document.addEventListener(type, (event) => {
        const start = performance.now();
        
        // Use requestAnimationFrame to measure interaction response time
        requestAnimationFrame(() => {
          const duration = performance.now() - start;
          this.recordMetric('INTERACTION_RESPONSE', duration, MetricCategory.USER_INTERACTION, 'ms', {
            type,
            target: (event.target as Element)?.tagName
          });
        });
      }, { passive: true });
    });
  }

  // Get threshold for metric
  private getThreshold(metricName: string): { warning: number; critical: number } | undefined {
    const key = metricName.toLowerCase().replace(/[^a-z]/g, '') as keyof typeof this.thresholds;
    return this.thresholds[key];
  }

  // Check thresholds and create alerts
  private checkThresholds(metric: PerformanceMetric): void {
    if (!metric.threshold) return;

    if (metric.value >= metric.threshold.critical) {
      this.createAlert(
        metric.id,
        'critical',
        `${metric.name} exceeded critical threshold: ${metric.value}${metric.unit} >= ${metric.threshold.critical}${metric.unit}`
      );
    } else if (metric.value >= metric.threshold.warning) {
      this.createAlert(
        metric.id,
        'warning',
        `${metric.name} exceeded warning threshold: ${metric.value}${metric.unit} >= ${metric.threshold.warning}${metric.unit}`
      );
    }
  }

  // Create alert
  private createAlert(metricId: string, level: 'warning' | 'critical', message: string): void {
    const now = Date.now();
    const lastAlert = this.lastAlertTime.get(metricId);
    
    // Throttle alerts to prevent performance feedback loops
    if (lastAlert && (now - lastAlert) < this.ALERT_THROTTLE_MS) {
      return;
    }
    
    this.lastAlertTime.set(metricId, now);
    
    const alert: PerformanceAlert = {
      id: crypto.randomUUID(),
      metricId,
      level,
      message,
      timestamp: new Date(),
      acknowledged: false
    };

    this.alerts.push(alert);

    // Log alert (simplified to reduce performance impact)
    console.warn(`⚠️ Performance Alert [${level.toUpperCase()}]: ${message}`);
  }

  // Calculate performance score
  private calculatePerformanceScore(metrics: PerformanceMetric[]): number {
    if (metrics.length === 0) return 100;

    let totalScore = 0;
    let scoreCount = 0;

    // Score each metric category
    Object.values(MetricCategory).forEach(category => {
      const categoryMetrics = metrics.filter(m => m.category === category);
      if (categoryMetrics.length > 0) {
        const categoryScore = this.calculateCategoryScore(categoryMetrics);
        totalScore += categoryScore;
        scoreCount++;
      }
    });

    return scoreCount > 0 ? Math.round(totalScore / scoreCount) : 100;
  }

  // Calculate category score
  private calculateCategoryScore(metrics: PerformanceMetric[]): number {
    let score = 100;
    
    metrics.forEach(metric => {
      if (metric.threshold) {
        if (metric.value >= metric.threshold.critical) {
          score -= 20;
        } else if (metric.value >= metric.threshold.warning) {
          score -= 10;
        }
      }
    });

    return Math.max(0, score);
  }

  // Generate recommendations
  private generateRecommendations(metrics: PerformanceMetric[], alerts: PerformanceAlert[]): string[] {
    const recommendations: string[] = [];

    // Analyze metrics for recommendations
    const longTasks = metrics.filter(m => m.name === 'LONG_TASK');
    if (longTasks.length > 0) {
      recommendations.push('Consider breaking down long-running tasks into smaller chunks');
    }

    const slowNetworkRequests = metrics.filter(m => m.name === 'NETWORK_REQUEST' && m.value > 1000);
    if (slowNetworkRequests.length > 0) {
      recommendations.push('Optimize slow network requests or implement caching');
    }

    const highMemoryUsage = metrics.filter(m => m.name === 'MEMORY_USAGE' && m.value > 70);
    if (highMemoryUsage.length > 0) {
      recommendations.push('Monitor memory usage and implement memory optimization strategies');
    }

    const criticalAlerts = alerts.filter(a => a.level === 'critical');
    if (criticalAlerts.length > 0) {
      recommendations.push('Address critical performance issues immediately');
    }

    return recommendations;
  }

  // Send report to analytics
  private async sendReportToAnalytics(report: PerformanceReport): Promise<void> {
    try {
      await fetch('/api/v1/analytics/performance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify(report)
      });
    } catch (error) {
      console.warn('Failed to send performance report:', error);
    }
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitoringService();

// Auto-start monitoring in production
if (import.meta.env.MODE === 'production') {
  performanceMonitor.startMonitoring();
}