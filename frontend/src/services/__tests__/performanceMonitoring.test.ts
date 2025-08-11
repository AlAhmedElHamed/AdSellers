import { describe, it, expect, beforeEach, afterEach, vi, Mock } from 'vitest';
import { PerformanceMonitoringService } from '../performanceMonitoring';
import type { PerformanceMetric, PerformanceAlert } from '../performanceMonitoring';

// Mock dependencies
vi.mock('../errorHandling', () => ({
  ErrorLogger: {
    logError: vi.fn(),
  },
}));

// Mock Web APIs
Object.defineProperty(window, 'performance', {
  value: {
    now: vi.fn(() => Date.now()),
    mark: vi.fn(),
    measure: vi.fn(),
    getEntriesByType: vi.fn(() => []),
    getEntriesByName: vi.fn(() => []),
    clearMarks: vi.fn(),
    clearMeasures: vi.fn(),
  },
  writable: true,
});

Object.defineProperty(navigator, 'connection', {
  value: {
    effectiveType: '4g',
    downlink: 10,
    rtt: 100,
    saveData: false,
  },
  writable: true,
});

// Mock fetch
global.fetch = vi.fn();

describe('PerformanceMonitoringService', () => {
  let service: PerformanceMonitoringService;
  let mockConsoleLog: Mock;
  let mockConsoleWarn: Mock;
  let mockConsoleError: Mock;

  beforeEach(() => {
    service = new PerformanceMonitoringService();
    mockConsoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
    mockConsoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockConsoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    // Reset fetch mock
    (fetch as Mock).mockClear();
  });

  afterEach(() => {
    service.stopMonitoring();
    vi.clearAllMocks();
  });

  describe('Monitoring Control', () => {
    it('should start monitoring', () => {
      expect(service.isMonitoringActive()).toBe(false);
      
      service.startMonitoring();
      
      expect(service.isMonitoringActive()).toBe(true);
      expect(mockConsoleLog).toHaveBeenCalledWith('🚀 Performance monitoring started');
    });

    it('should stop monitoring', () => {
      service.startMonitoring();
      expect(service.isMonitoringActive()).toBe(true);
      
      service.stopMonitoring();
      
      expect(service.isMonitoringActive()).toBe(false);
      expect(mockConsoleLog).toHaveBeenCalledWith('🛑 Performance monitoring stopped');
    });

    it('should not start monitoring twice', () => {
      service.startMonitoring();
      service.startMonitoring();
      
      expect(mockConsoleWarn).toHaveBeenCalledWith('Performance monitoring is already running');
    });

    it('should not stop monitoring if not running', () => {
      service.stopMonitoring();
      
      expect(mockConsoleWarn).toHaveBeenCalledWith('Performance monitoring is not running');
    });
  });

  describe('Metric Recording', () => {
    beforeEach(() => {
      service.startMonitoring();
    });

    it('should record a metric', () => {
      const metric: PerformanceMetric = {
        name: 'test_metric',
        value: 100,
        category: 'test',
        timestamp: Date.now(),
      };

      service.recordMetric(metric);
      
      const metrics = service.getMetrics();
      expect(metrics).toHaveLength(1);
      expect(metrics[0]).toEqual(metric);
    });

    it('should not record metric when monitoring is stopped', () => {
      service.stopMonitoring();
      
      const metric: PerformanceMetric = {
        name: 'test_metric',
        value: 100,
        category: 'test',
        timestamp: Date.now(),
      };

      service.recordMetric(metric);
      
      const metrics = service.getMetrics();
      expect(metrics).toHaveLength(0);
      expect(mockConsoleWarn).toHaveBeenCalledWith('Cannot record metric: monitoring is not active');
    });

    it('should filter metrics by category', () => {
      const metrics = [
        { name: 'metric1', value: 100, category: 'performance', timestamp: Date.now() },
        { name: 'metric2', value: 200, category: 'network', timestamp: Date.now() },
        { name: 'metric3', value: 300, category: 'performance', timestamp: Date.now() },
      ];

      metrics.forEach(metric => service.recordMetric(metric));
      
      const performanceMetrics = service.getMetrics({ category: 'performance' });
      expect(performanceMetrics).toHaveLength(2);
      expect(performanceMetrics.every(m => m.category === 'performance')).toBe(true);
    });

    it('should filter metrics by time range', () => {
      const now = Date.now();
      const metrics = [
        { name: 'metric1', value: 100, category: 'test', timestamp: now - 10000 },
        { name: 'metric2', value: 200, category: 'test', timestamp: now - 5000 },
        { name: 'metric3', value: 300, category: 'test', timestamp: now },
      ];

      metrics.forEach(metric => service.recordMetric(metric));
      
      const recentMetrics = service.getMetrics({
        startTime: new Date(now - 6000),
        endTime: new Date(now + 1000),
      });
      
      expect(recentMetrics).toHaveLength(2);
    });

    it('should limit metrics count', () => {
      // Record more than the limit
      for (let i = 0; i < 1200; i++) {
        service.recordMetric({
          name: `metric_${i}`,
          value: i,
          category: 'test',
          timestamp: Date.now(),
        });
      }
      
      const metrics = service.getMetrics();
      expect(metrics.length).toBeLessThanOrEqual(1000);
    });
  });

  describe('Alert Management', () => {
    beforeEach(() => {
      service.startMonitoring();
    });

    it('should create an alert', () => {
      const alert: PerformanceAlert = {
        id: 'test_alert',
        message: 'Test alert',
        severity: 'warning',
        timestamp: Date.now(),
        metricName: 'test_metric',
        threshold: 100,
        actualValue: 150,
        isActive: true,
      };

      service.createAlert(alert);
      
      const alerts = service.getAlerts();
      expect(alerts).toHaveLength(1);
      expect(alerts[0]).toEqual(alert);
    });

    it('should dismiss an alert', () => {
      const alert: PerformanceAlert = {
        id: 'test_alert',
        message: 'Test alert',
        severity: 'warning',
        timestamp: Date.now(),
        metricName: 'test_metric',
        threshold: 100,
        actualValue: 150,
        isActive: true,
      };

      service.createAlert(alert);
      service.dismissAlert('test_alert');
      
      const alerts = service.getAlerts();
      expect(alerts[0].isActive).toBe(false);
    });

    it('should auto-dismiss old alerts', () => {
      const oldAlert: PerformanceAlert = {
        id: 'old_alert',
        message: 'Old alert',
        severity: 'warning',
        timestamp: Date.now() - 25 * 60 * 60 * 1000, // 25 hours ago
        metricName: 'test_metric',
        threshold: 100,
        actualValue: 150,
        isActive: true,
      };

      service.createAlert(oldAlert);
      
      // Trigger cleanup by getting alerts
      const alerts = service.getAlerts();
      expect(alerts[0].isActive).toBe(false);
    });

    it('should limit alerts count', () => {
      // Create more than the limit
      for (let i = 0; i < 150; i++) {
        service.createAlert({
          id: `alert_${i}`,
          message: `Alert ${i}`,
          severity: 'warning',
          timestamp: Date.now(),
          metricName: 'test_metric',
          threshold: 100,
          actualValue: 150,
          isActive: true,
        });
      }
      
      const alerts = service.getAlerts();
      expect(alerts.length).toBeLessThanOrEqual(100);
    });
  });

  describe('Web Vitals Collection', () => {
    beforeEach(() => {
      service.startMonitoring();
    });

    it('should collect web vitals', () => {
      // Mock performance entries
      const mockEntries = [
        {
          name: 'first-contentful-paint',
          startTime: 1500,
          entryType: 'paint',
        },
        {
          name: 'largest-contentful-paint',
          startTime: 2500,
          entryType: 'largest-contentful-paint',
        },
      ];

      (window.performance.getEntriesByType as Mock).mockReturnValue(mockEntries);
      
      const webVitals = service.getWebVitals();
      
      expect(webVitals).toBeDefined();
      expect(webVitals.FCP).toBe(1500);
      expect(webVitals.LCP).toBe(2500);
    });

    it('should handle missing web vitals gracefully', () => {
      (window.performance.getEntriesByType as Mock).mockReturnValue([]);
      
      const webVitals = service.getWebVitals();
      
      expect(webVitals).toBeDefined();
      expect(webVitals.FCP).toBeUndefined();
      expect(webVitals.LCP).toBeUndefined();
    });
  });

  describe('Report Generation', () => {
    beforeEach(() => {
      service.startMonitoring();
    });

    it('should generate a basic report', async () => {
      // Add some test data
      const metrics = [
        { name: 'metric1', value: 100, category: 'performance', timestamp: Date.now() },
        { name: 'metric2', value: 200, category: 'network', timestamp: Date.now() },
      ];
      
      metrics.forEach(metric => service.recordMetric(metric));
      
      const report = await service.generateReport({
        startTime: new Date(Date.now() - 60000),
        endTime: new Date(),
      });
      
      expect(report).toBeDefined();
      expect(report.totalMetrics).toBe(2);
      expect(report.metricsByCategory).toBeDefined();
      expect(report.startTime).toBeDefined();
      expect(report.endTime).toBeDefined();
    });

    it('should include recommendations in report', async () => {
      const report = await service.generateReport({
        startTime: new Date(Date.now() - 60000),
        endTime: new Date(),
        includeRecommendations: true,
      });
      
      expect(report.recommendations).toBeDefined();
      expect(Array.isArray(report.recommendations)).toBe(true);
    });

    it('should handle report generation errors', async () => {
      // Mock an error in report generation
      const originalGetMetrics = service.getMetrics;
      service.getMetrics = vi.fn().mockImplementation(() => {
        throw new Error('Test error');
      });
      
      await expect(service.generateReport({
        startTime: new Date(),
        endTime: new Date(),
      })).rejects.toThrow('Test error');
      
      // Restore original method
      service.getMetrics = originalGetMetrics;
    });
  });

  describe('Memory Management', () => {
    beforeEach(() => {
      service.startMonitoring();
    });

    it('should clear metrics', () => {
      // Add some metrics
      service.recordMetric({
        name: 'test_metric',
        value: 100,
        category: 'test',
        timestamp: Date.now(),
      });
      
      expect(service.getMetrics()).toHaveLength(1);
      
      service.clearMetrics();
      
      expect(service.getMetrics()).toHaveLength(0);
    });

    it('should clear alerts', () => {
      // Add some alerts
      service.createAlert({
        id: 'test_alert',
        message: 'Test alert',
        severity: 'warning',
        timestamp: Date.now(),
        metricName: 'test_metric',
        threshold: 100,
        actualValue: 150,
        isActive: true,
      });
      
      expect(service.getAlerts()).toHaveLength(1);
      
      service.clearAlerts();
      
      expect(service.getAlerts()).toHaveLength(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid metric data', () => {
      service.startMonitoring();
      
      // Try to record invalid metric
      const invalidMetric = {
        name: '',
        value: NaN,
        category: 'test',
        timestamp: Date.now(),
      } as PerformanceMetric;
      
      service.recordMetric(invalidMetric);
      
      expect(mockConsoleWarn).toHaveBeenCalledWith('Invalid metric data:', invalidMetric);
      expect(service.getMetrics()).toHaveLength(0);
    });

    it('should handle network errors gracefully', async () => {
      (fetch as Mock).mockRejectedValue(new Error('Network error'));
      
      // This should not throw
      await expect(service.generateReport({
        startTime: new Date(),
        endTime: new Date(),
      })).resolves.toBeDefined();
    });
  });

  describe('Configuration', () => {
    it('should update configuration', () => {
      const newConfig = {
        maxMetrics: 500,
        maxAlerts: 50,
        alertTTL: 12 * 60 * 60 * 1000, // 12 hours
      };
      
      service.updateConfig(newConfig);
      
      // Test that the new config is applied
      service.startMonitoring();
      
      // Add metrics up to the new limit
      for (let i = 0; i < 600; i++) {
        service.recordMetric({
          name: `metric_${i}`,
          value: i,
          category: 'test',
          timestamp: Date.now(),
        });
      }
      
      const metrics = service.getMetrics();
      expect(metrics.length).toBeLessThanOrEqual(500);
    });
  });
});