import { logger } from '../../utils/logger';
import { prisma } from '../../config/database';
import { dataAnonymizer } from '../ai/privacy/anonymizer';
import os from 'os';
import { performance } from 'perf_hooks';

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  category: 'system' | 'database' | 'api' | 'ai' | 'custom';
  tags?: Record<string, string>;
}

interface BenchmarkResult {
  id: string;
  name: string;
  description: string;
  metrics: PerformanceMetric[];
  duration: number;
  status: 'success' | 'failure' | 'warning';
  baseline?: BenchmarkResult;
  comparison?: {
    improvement: number;
    regression: number;
    status: 'better' | 'worse' | 'similar';
  };
  timestamp: Date;
}

interface SystemHealth {
  cpu: {
    usage: number;
    loadAverage: number[];
    cores: number;
  };
  memory: {
    used: number;
    free: number;
    total: number;
    usagePercentage: number;
  };
  disk?: {
    used: number;
    free: number;
    total: number;
    usagePercentage: number;
  };
  network?: {
    bytesReceived: number;
    bytesSent: number;
  };
  uptime: number;
  timestamp: Date;
}

interface PerformanceAlert {
  id: string;
  type: 'threshold_exceeded' | 'performance_degradation' | 'system_overload';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  metrics: PerformanceMetric[];
  threshold?: number;
  currentValue: number;
  timestamp: Date;
  resolved?: boolean;
  resolvedAt?: Date;
}

/**
 * Performance Benchmarking and Monitoring System
 */
export class PerformanceBenchmark {
  private static instance: PerformanceBenchmark;
  private benchmarkResults: Map<string, BenchmarkResult[]> = new Map();
  private performanceAlerts: PerformanceAlert[] = [];
  private monitoringInterval?: NodeJS.Timeout;
  private isMonitoring = false;

  // Performance thresholds
  private readonly thresholds = {
    cpu: { warning: 70, critical: 90 },
    memory: { warning: 80, critical: 95 },
    disk: { warning: 85, critical: 95 },
    apiResponse: { warning: 2000, critical: 5000 }, // milliseconds
    dbQuery: { warning: 1000, critical: 3000 }, // milliseconds
    aiProcessing: { warning: 30000, critical: 60000 } // milliseconds
  };

  private constructor() {
    this.startSystemMonitoring();
  }

  static getInstance(): PerformanceBenchmark {
    if (!PerformanceBenchmark.instance) {
      PerformanceBenchmark.instance = new PerformanceBenchmark();
    }
    return PerformanceBenchmark.instance;
  }

  /**
   * Start system monitoring
   */
  startSystemMonitoring(intervalMs: number = 60000): void {
    if (this.isMonitoring) {
      return;
    }

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(async () => {
      try {
        await this.collectSystemMetrics();
        await this.checkPerformanceThresholds();
      } catch (error) {
        logger.error('Error in system monitoring:', error);
      }
    }, intervalMs);

    logger.info('Started performance monitoring');
  }

  /**
   * Stop system monitoring
   */
  stopSystemMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
    this.isMonitoring = false;
    logger.info('Stopped performance monitoring');
  }

  /**
   * Collect system health metrics
   */
  async collectSystemMetrics(): Promise<SystemHealth> {
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const loadAvg = os.loadavg();

    const systemHealth: SystemHealth = {
      cpu: {
        usage: await this.getCPUUsage(),
        loadAverage: loadAvg,
        cores: cpus.length
      },
      memory: {
        used: usedMem,
        free: freeMem,
        total: totalMem,
        usagePercentage: (usedMem / totalMem) * 100
      },
      uptime: os.uptime(),
      timestamp: new Date()
    };

    // Store metrics
    await this.storeMetrics([
      {
        name: 'cpu_usage',
        value: systemHealth.cpu.usage,
        unit: 'percentage',
        timestamp: systemHealth.timestamp,
        category: 'system'
      },
      {
        name: 'memory_usage',
        value: systemHealth.memory.usagePercentage,
        unit: 'percentage',
        timestamp: systemHealth.timestamp,
        category: 'system'
      },
      {
        name: 'load_average_1m',
        value: loadAvg[0],
        unit: 'load',
        timestamp: systemHealth.timestamp,
        category: 'system'
      }
    ]);

    return systemHealth;
  }

  /**
   * Get CPU usage percentage
   */
  private async getCPUUsage(): Promise<number> {
    return new Promise((resolve) => {
      const startMeasure = this.cpuAverage();
      
      setTimeout(() => {
        const endMeasure = this.cpuAverage();
        const idleDifference = endMeasure.idle - startMeasure.idle;
        const totalDifference = endMeasure.total - startMeasure.total;
        const percentageCPU = 100 - ~~(100 * idleDifference / totalDifference);
        resolve(percentageCPU);
      }, 1000);
    });
  }

  /**
   * Calculate CPU average
   */
  private cpuAverage(): { idle: number; total: number } {
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;

    for (const cpu of cpus) {
      for (const type in cpu.times) {
        totalTick += cpu.times[type as keyof typeof cpu.times];
      }
      totalIdle += cpu.times.idle;
    }

    return {
      idle: totalIdle / cpus.length,
      total: totalTick / cpus.length
    };
  }

  /**
   * Benchmark API endpoint performance
   */
  async benchmarkAPI(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', payload?: any): Promise<BenchmarkResult> {
    const benchmarkId = `api_${endpoint.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}`;
    const startTime = performance.now();
    const timestamp = new Date();

    try {
      // Simulate API call (in real implementation, use actual HTTP client)
      const response = await this.simulateAPICall(endpoint, method, payload);
      const endTime = performance.now();
      const duration = endTime - startTime;

      const metrics: PerformanceMetric[] = [
        {
          name: 'response_time',
          value: duration,
          unit: 'milliseconds',
          timestamp,
          category: 'api',
          tags: { endpoint, method }
        },
        {
          name: 'status_code',
          value: response.status,
          unit: 'code',
          timestamp,
          category: 'api',
          tags: { endpoint, method }
        }
      ];

      const result: BenchmarkResult = {
        id: benchmarkId,
        name: `API Benchmark: ${method} ${endpoint}`,
        description: `Performance benchmark for ${method} ${endpoint}`,
        metrics,
        duration,
        status: duration > this.thresholds.apiResponse.critical ? 'failure' : 
                duration > this.thresholds.apiResponse.warning ? 'warning' : 'success',
        timestamp
      };

      await this.storeBenchmarkResult(result);
      return result;
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;

      const result: BenchmarkResult = {
        id: benchmarkId,
        name: `API Benchmark: ${method} ${endpoint}`,
        description: `Performance benchmark for ${method} ${endpoint}`,
        metrics: [
          {
            name: 'response_time',
            value: duration,
            unit: 'milliseconds',
            timestamp,
            category: 'api',
            tags: { endpoint, method, error: 'true' }
          }
        ],
        duration,
        status: 'failure',
        timestamp
      };

      await this.storeBenchmarkResult(result);
      throw error;
    }
  }

  /**
   * Simulate API call (replace with actual implementation)
   */
  private async simulateAPICall(endpoint: string, method: string, payload?: any): Promise<{ status: number; data: any }> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 100));
    
    return {
      status: 200,
      data: { message: 'Success', endpoint, method, payload }
    };
  }

  /**
   * Benchmark database query performance
   */
  async benchmarkDatabase(queryName: string, queryFn: () => Promise<any>): Promise<BenchmarkResult> {
    const benchmarkId = `db_${queryName}_${Date.now()}`;
    const startTime = performance.now();
    const timestamp = new Date();

    try {
      const result = await queryFn();
      const endTime = performance.now();
      const duration = endTime - startTime;

      const metrics: PerformanceMetric[] = [
        {
          name: 'query_time',
          value: duration,
          unit: 'milliseconds',
          timestamp,
          category: 'database',
          tags: { query: queryName }
        },
        {
          name: 'result_count',
          value: Array.isArray(result) ? result.length : 1,
          unit: 'records',
          timestamp,
          category: 'database',
          tags: { query: queryName }
        }
      ];

      const benchmarkResult: BenchmarkResult = {
        id: benchmarkId,
        name: `Database Benchmark: ${queryName}`,
        description: `Performance benchmark for database query: ${queryName}`,
        metrics,
        duration,
        status: duration > this.thresholds.dbQuery.critical ? 'failure' : 
                duration > this.thresholds.dbQuery.warning ? 'warning' : 'success',
        timestamp
      };

      await this.storeBenchmarkResult(benchmarkResult);
      return benchmarkResult;
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;

      const benchmarkResult: BenchmarkResult = {
        id: benchmarkId,
        name: `Database Benchmark: ${queryName}`,
        description: `Performance benchmark for database query: ${queryName}`,
        metrics: [
          {
            name: 'query_time',
            value: duration,
            unit: 'milliseconds',
            timestamp,
            category: 'database',
            tags: { query: queryName, error: 'true' }
          }
        ],
        duration,
        status: 'failure',
        timestamp
      };

      await this.storeBenchmarkResult(benchmarkResult);
      throw error;
    }
  }

  /**
   * Benchmark AI processing performance
   */
  async benchmarkAIProcessing(processName: string, processFn: () => Promise<any>): Promise<BenchmarkResult> {
    const benchmarkId = `ai_${processName}_${Date.now()}`;
    const startTime = performance.now();
    const timestamp = new Date();
    const initialMemory = process.memoryUsage();

    try {
      const result = await processFn();
      const endTime = performance.now();
      const duration = endTime - startTime;
      const finalMemory = process.memoryUsage();
      const memoryDelta = finalMemory.heapUsed - initialMemory.heapUsed;

      const metrics: PerformanceMetric[] = [
        {
          name: 'processing_time',
          value: duration,
          unit: 'milliseconds',
          timestamp,
          category: 'ai',
          tags: { process: processName }
        },
        {
          name: 'memory_delta',
          value: memoryDelta,
          unit: 'bytes',
          timestamp,
          category: 'ai',
          tags: { process: processName }
        }
      ];

      const benchmarkResult: BenchmarkResult = {
        id: benchmarkId,
        name: `AI Benchmark: ${processName}`,
        description: `Performance benchmark for AI process: ${processName}`,
        metrics,
        duration,
        status: duration > this.thresholds.aiProcessing.critical ? 'failure' : 
                duration > this.thresholds.aiProcessing.warning ? 'warning' : 'success',
        timestamp
      };

      await this.storeBenchmarkResult(benchmarkResult);
      return benchmarkResult;
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;

      const benchmarkResult: BenchmarkResult = {
        id: benchmarkId,
        name: `AI Benchmark: ${processName}`,
        description: `Performance benchmark for AI process: ${processName}`,
        metrics: [
          {
            name: 'processing_time',
            value: duration,
            unit: 'milliseconds',
            timestamp,
            category: 'ai',
            tags: { process: processName, error: 'true' }
          }
        ],
        duration,
        status: 'failure',
        timestamp
      };

      await this.storeBenchmarkResult(benchmarkResult);
      throw error;
    }
  }

  /**
   * Check performance thresholds and create alerts
   */
  private async checkPerformanceThresholds(): Promise<void> {
    const systemHealth = await this.collectSystemMetrics();

    // Check CPU usage
    if (systemHealth.cpu.usage > this.thresholds.cpu.critical) {
      await this.createAlert({
        type: 'threshold_exceeded',
        severity: 'critical',
        message: `CPU usage critically high: ${systemHealth.cpu.usage.toFixed(2)}%`,
        metrics: [{
          name: 'cpu_usage',
          value: systemHealth.cpu.usage,
          unit: 'percentage',
          timestamp: systemHealth.timestamp,
          category: 'system'
        }],
        threshold: this.thresholds.cpu.critical,
        currentValue: systemHealth.cpu.usage
      });
    } else if (systemHealth.cpu.usage > this.thresholds.cpu.warning) {
      await this.createAlert({
        type: 'threshold_exceeded',
        severity: 'medium',
        message: `CPU usage high: ${systemHealth.cpu.usage.toFixed(2)}%`,
        metrics: [{
          name: 'cpu_usage',
          value: systemHealth.cpu.usage,
          unit: 'percentage',
          timestamp: systemHealth.timestamp,
          category: 'system'
        }],
        threshold: this.thresholds.cpu.warning,
        currentValue: systemHealth.cpu.usage
      });
    }

    // Check memory usage
    if (systemHealth.memory.usagePercentage > this.thresholds.memory.critical) {
      await this.createAlert({
        type: 'threshold_exceeded',
        severity: 'critical',
        message: `Memory usage critically high: ${systemHealth.memory.usagePercentage.toFixed(2)}%`,
        metrics: [{
          name: 'memory_usage',
          value: systemHealth.memory.usagePercentage,
          unit: 'percentage',
          timestamp: systemHealth.timestamp,
          category: 'system'
        }],
        threshold: this.thresholds.memory.critical,
        currentValue: systemHealth.memory.usagePercentage
      });
    } else if (systemHealth.memory.usagePercentage > this.thresholds.memory.warning) {
      await this.createAlert({
        type: 'threshold_exceeded',
        severity: 'medium',
        message: `Memory usage high: ${systemHealth.memory.usagePercentage.toFixed(2)}%`,
        metrics: [{
          name: 'memory_usage',
          value: systemHealth.memory.usagePercentage,
          unit: 'percentage',
          timestamp: systemHealth.timestamp,
          category: 'system'
        }],
        threshold: this.thresholds.memory.warning,
        currentValue: systemHealth.memory.usagePercentage
      });
    }
  }

  /**
   * Create performance alert
   */
  private async createAlert(alertData: Omit<PerformanceAlert, 'id' | 'timestamp'>): Promise<PerformanceAlert> {
    const alert: PerformanceAlert = {
      ...alertData,
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };

    this.performanceAlerts.push(alert);

    // Save to database
    await prisma.systemActivity.create({
      data: {
        type: 'PERFORMANCE_ALERT',
        action: 'ALERT_CREATED',
        resource: 'performance_monitor',
        metadata: {
          alertId: alert.id,
          alertType: alert.type,
          severity: alert.severity,
          message: alert.message,
          threshold: alert.threshold,
          currentValue: alert.currentValue,
          metrics: dataAnonymizer.anonymizePII(alert.metrics)
        },
        severity: alert.severity
      }
    });

    logger.warn(`Performance alert created: ${alert.message}`);
    return alert;
  }

  /**
   * Store performance metrics
   */
  private async storeMetrics(metrics: PerformanceMetric[]): Promise<void> {
    try {
      await prisma.systemActivity.create({
        data: {
          type: 'PERFORMANCE_METRICS',
          action: 'METRICS_COLLECTED',
          resource: 'performance_monitor',
          metadata: {
            metricsCount: metrics.length,
            metrics: dataAnonymizer.anonymizePII(metrics)
          },
          severity: 'low'
        }
      });
    } catch (error) {
      logger.error('Failed to store performance metrics:', error);
    }
  }

  /**
   * Store benchmark result
   */
  private async storeBenchmarkResult(result: BenchmarkResult): Promise<void> {
    const category = result.name.split(':')[0].toLowerCase().replace(' benchmark', '');
    
    if (!this.benchmarkResults.has(category)) {
      this.benchmarkResults.set(category, []);
    }
    
    this.benchmarkResults.get(category)!.push(result);

    // Keep only last 100 results per category
    const results = this.benchmarkResults.get(category)!;
    if (results.length > 100) {
      this.benchmarkResults.set(category, results.slice(-100));
    }

    try {
      await prisma.systemActivity.create({
        data: {
          type: 'PERFORMANCE_BENCHMARK',
          action: 'BENCHMARK_COMPLETED',
          resource: 'performance_monitor',
          metadata: {
            benchmarkId: result.id,
            benchmarkName: result.name,
            duration: result.duration,
            status: result.status,
            metricsCount: result.metrics.length,
            result: dataAnonymizer.anonymizePII(result)
          },
          severity: result.status === 'failure' ? 'high' : result.status === 'warning' ? 'medium' : 'low'
        }
      });
    } catch (error) {
      logger.error('Failed to store benchmark result:', error);
    }
  }

  /**
   * Generate performance report
   */
  generatePerformanceReport(timeRange: { start: Date; end: Date }): {
    summary: any;
    benchmarks: BenchmarkResult[];
    alerts: PerformanceAlert[];
    recommendations: string[];
  } {
    const allBenchmarks = Array.from(this.benchmarkResults.values()).flat()
      .filter(b => b.timestamp >= timeRange.start && b.timestamp <= timeRange.end);
    
    const alerts = this.performanceAlerts
      .filter(a => a.timestamp >= timeRange.start && a.timestamp <= timeRange.end);

    const recommendations: string[] = [];

    // Analyze performance trends
    const failedBenchmarks = allBenchmarks.filter(b => b.status === 'failure');
    const warningBenchmarks = allBenchmarks.filter(b => b.status === 'warning');
    
    if (failedBenchmarks.length > 0) {
      recommendations.push(`${failedBenchmarks.length} benchmarks failed. Review system resources and optimize performance.`);
    }
    
    if (warningBenchmarks.length > allBenchmarks.length * 0.3) {
      recommendations.push('High number of performance warnings. Consider scaling resources.');
    }

    const criticalAlerts = alerts.filter(a => a.severity === 'critical');
    if (criticalAlerts.length > 0) {
      recommendations.push(`${criticalAlerts.length} critical alerts detected. Immediate attention required.`);
    }

    return {
      summary: {
        totalBenchmarks: allBenchmarks.length,
        successfulBenchmarks: allBenchmarks.filter(b => b.status === 'success').length,
        failedBenchmarks: failedBenchmarks.length,
        warningBenchmarks: warningBenchmarks.length,
        totalAlerts: alerts.length,
        criticalAlerts: criticalAlerts.length,
        averageResponseTime: this.calculateAverageResponseTime(allBenchmarks),
        timeRange
      },
      benchmarks: allBenchmarks,
      alerts,
      recommendations
    };
  }

  /**
   * Calculate average response time
   */
  private calculateAverageResponseTime(benchmarks: BenchmarkResult[]): number {
    if (benchmarks.length === 0) return 0;
    
    const totalDuration = benchmarks.reduce((sum, b) => sum + b.duration, 0);
    return totalDuration / benchmarks.length;
  }

  /**
   * Get current system health
   */
  async getCurrentSystemHealth(): Promise<SystemHealth> {
    return await this.collectSystemMetrics();
  }

  /**
   * Get recent alerts
   */
  getRecentAlerts(limit: number = 10): PerformanceAlert[] {
    return this.performanceAlerts
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get benchmark history
   */
  getBenchmarkHistory(category?: string, limit: number = 50): BenchmarkResult[] {
    if (category) {
      return this.benchmarkResults.get(category)?.slice(-limit) || [];
    }
    
    return Array.from(this.benchmarkResults.values())
      .flat()
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Update performance thresholds
   */
  updateThresholds(newThresholds: Partial<typeof this.thresholds>): void {
    Object.assign(this.thresholds, newThresholds);
    logger.info('Performance thresholds updated');
  }

  /**
   * Resolve alert
   */
  async resolveAlert(alertId: string): Promise<void> {
    const alert = this.performanceAlerts.find(a => a.id === alertId);
    if (alert) {
      alert.resolved = true;
      alert.resolvedAt = new Date();
      
      await prisma.systemActivity.create({
        data: {
          type: 'PERFORMANCE_ALERT',
          action: 'ALERT_RESOLVED',
          resource: 'performance_monitor',
          metadata: {
            alertId: alert.id,
            resolvedAt: alert.resolvedAt
          },
          severity: 'low'
        }
      });
      
      logger.info(`Performance alert resolved: ${alertId}`);
    }
  }
}

export const performanceBenchmark = PerformanceBenchmark.getInstance();