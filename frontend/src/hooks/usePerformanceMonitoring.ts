import React, { useState, useEffect, useCallback, useRef } from 'react';
import { performanceMonitor } from '../services/performanceMonitoring';
import type { PerformanceMetric, PerformanceAlert, PerformanceReport, WebVitals } from '../services/performanceMonitoring';

interface UsePerformanceMonitoringOptions {
  autoStart?: boolean;
  trackComponentMetrics?: boolean;
  componentName?: string;
  alertThresholds?: {
    renderTime?: number;
    memoryUsage?: number;
    errorRate?: number;
  };
}

interface PerformanceMonitoringState {
  isMonitoring: boolean;
  metrics: PerformanceMetric[];
  alerts: PerformanceAlert[];
  webVitals: WebVitals | null;
  isLoading: boolean;
  error: string | null;
}

interface PerformanceMonitoringActions {
  startMonitoring: () => void;
  stopMonitoring: () => void;
  recordMetric: (name: string, value: number, category?: string) => void;
  generateReport: (options?: any) => Promise<PerformanceReport | null>;
  clearMetrics: () => void;
  refreshData: () => void;
  trackRender: () => () => void;
  trackAsyncOperation: <T>(operation: () => Promise<T>, operationName: string) => Promise<T>;
}

export const usePerformanceMonitoring = (
  options: UsePerformanceMonitoringOptions = {}
): PerformanceMonitoringState & PerformanceMonitoringActions => {
  const {
    autoStart = false,
    trackComponentMetrics = false,
    componentName = 'UnknownComponent',
    alertThresholds = {},
  } = options;

  const [state, setState] = useState<PerformanceMonitoringState>({
    isMonitoring: false,
    metrics: [],
    alerts: [],
    webVitals: null,
    isLoading: false,
    error: null,
  });

  const renderStartTime = useRef<number>(0);
  const componentMountTime = useRef<number>(Date.now());
  const metricsCache = useRef<PerformanceMetric[]>([]);
  const refreshInterval = useRef<NodeJS.Timeout | null>(null);

  // Initialize monitoring
  useEffect(() => {
    if (autoStart) {
      startMonitoring();
    }

    // Track component mount time
    if (trackComponentMetrics) {
      const mountTime = Date.now() - componentMountTime.current;
      recordMetric(`${componentName}_mount_time`, mountTime, 'component');
    }

    return () => {
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current);
      }
    };
  }, [autoStart, trackComponentMetrics, componentName]);

  // Auto-refresh data when monitoring is active
  useEffect(() => {
    if (state.isMonitoring) {
      refreshData();
      
      refreshInterval.current = setInterval(() => {
        refreshData();
      }, 5000);
    } else {
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current);
        refreshInterval.current = null;
      }
    }

    return () => {
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current);
      }
    };
  }, [state.isMonitoring]);

  const startMonitoring = useCallback(() => {
    try {
      performanceMonitor.startMonitoring();
      setState(prev => ({ 
        ...prev, 
        isMonitoring: true, 
        error: null 
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to start monitoring'
      }));
    }
  }, []);

  const stopMonitoring = useCallback(() => {
    try {
      performanceMonitor.stopMonitoring();
      setState(prev => ({ 
        ...prev, 
        isMonitoring: false, 
        error: null 
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to stop monitoring'
      }));
    }
  }, []);

  const recordMetric = useCallback((name: string, value: number, category = 'custom') => {
    try {
      performanceMonitor.recordMetric({
        name: trackComponentMetrics ? `${componentName}_${name}` : name,
        value,
        category,
        timestamp: Date.now(),
        metadata: {
          component: componentName,
          userAgent: navigator.userAgent,
          url: window.location.href,
        },
      });

      // Check against thresholds and create alerts if needed
      checkThresholds(name, value);
    } catch (error) {
      console.warn('Failed to record metric:', error);
    }
  }, [componentName, trackComponentMetrics, alertThresholds]);

  const checkThresholds = useCallback((metricName: string, value: number) => {
    const thresholds = {
      renderTime: alertThresholds.renderTime || 100,
      memoryUsage: alertThresholds.memoryUsage || 50 * 1024 * 1024, // 50MB
      errorRate: alertThresholds.errorRate || 0.05, // 5%
    };

    if (metricName.includes('render_time') && value > thresholds.renderTime) {
      performanceMonitor.createAlert({
        id: `${componentName}_slow_render_${Date.now()}`,
        message: `Slow render detected in ${componentName}: ${value}ms`,
        severity: value > thresholds.renderTime * 2 ? 'critical' : 'warning',
        timestamp: Date.now(),
        metricName,
        threshold: thresholds.renderTime,
        actualValue: value,
        isActive: true,
      });
    }

    if (metricName.includes('memory') && value > thresholds.memoryUsage) {
      performanceMonitor.createAlert({
        id: `${componentName}_high_memory_${Date.now()}`,
        message: `High memory usage in ${componentName}: ${(value / 1024 / 1024).toFixed(1)}MB`,
        severity: value > thresholds.memoryUsage * 2 ? 'critical' : 'warning',
        timestamp: Date.now(),
        metricName,
        threshold: thresholds.memoryUsage,
        actualValue: value,
        isActive: true,
      });
    }
  }, [componentName, alertThresholds]);

  const generateReport = useCallback(async (reportOptions?: any): Promise<PerformanceReport | null> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const report = await performanceMonitor.generateReport({
        startTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        endTime: new Date(),
        includeRecommendations: true,
        ...reportOptions,
      });
      
      setState(prev => ({ ...prev, isLoading: false }));
      return report;
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to generate report'
      }));
      return null;
    }
  }, []);

  const clearMetrics = useCallback(() => {
    try {
      performanceMonitor.clearMetrics();
      setState(prev => ({ 
        ...prev, 
        metrics: [], 
        error: null 
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to clear metrics'
      }));
    }
  }, []);

  const refreshData = useCallback(() => {
    try {
      const metrics = performanceMonitor.getMetrics({
        startTime: new Date(Date.now() - 30 * 60 * 1000), // Last 30 minutes
        endTime: new Date(),
      });
      
      const alerts = performanceMonitor.getAlerts().filter(alert => alert.isActive);
      const webVitals = performanceMonitor.getWebVitals();
      
      setState(prev => ({
        ...prev,
        metrics,
        alerts,
        webVitals,
        isMonitoring: performanceMonitor.isMonitoringActive(),
        error: null,
      }));
      
      metricsCache.current = metrics;
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to refresh data'
      }));
    }
  }, []);

  // Track render performance
  const trackRender = useCallback(() => {
    if (!trackComponentMetrics) {
      return () => {};
    }

    renderStartTime.current = performance.now();
    
    return () => {
      const renderTime = performance.now() - renderStartTime.current;
      recordMetric('render_time', renderTime, 'component');
    };
  }, [trackComponentMetrics, recordMetric]);

  // Track async operations
  const trackAsyncOperation = useCallback(async <T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> => {
    const startTime = performance.now();
    
    try {
      const result = await operation();
      const duration = performance.now() - startTime;
      
      recordMetric(`${operationName}_duration`, duration, 'async');
      recordMetric(`${operationName}_success`, 1, 'async');
      
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      
      recordMetric(`${operationName}_duration`, duration, 'async');
      recordMetric(`${operationName}_error`, 1, 'async');
      
      // Create error alert
      performanceMonitor.createAlert({
        id: `${componentName}_${operationName}_error_${Date.now()}`,
        message: `Async operation failed in ${componentName}: ${operationName}`,
        severity: 'warning',
        timestamp: Date.now(),
        metricName: `${operationName}_error`,
        threshold: 0,
        actualValue: 1,
        isActive: true,
      });
      
      throw error;
    }
  }, [componentName, recordMetric]);

  return {
    // State
    ...state,
    
    // Actions
    startMonitoring,
    stopMonitoring,
    recordMetric,
    generateReport,
    clearMetrics,
    refreshData,
    trackRender,
    trackAsyncOperation,
  };
};

// Higher-order component for automatic performance tracking
export const withPerformanceMonitoring = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: UsePerformanceMonitoringOptions = {}
) => {
  const WithPerformanceMonitoring = (props: P) => {
    const { trackRender } = usePerformanceMonitoring({
      ...options,
      trackComponentMetrics: true,
      componentName: options.componentName || WrappedComponent.displayName || WrappedComponent.name,
    });

    React.useEffect(() => {
      const stopTracking = trackRender();
      return stopTracking;
    });

    return React.createElement(WrappedComponent, props);
  };

  WithPerformanceMonitoring.displayName = `withPerformanceMonitoring(${WrappedComponent.displayName || WrappedComponent.name})`;
  
  return WithPerformanceMonitoring;
};

// Hook for tracking specific metrics
export const useMetricTracker = (metricName: string, category = 'custom') => {
  const { recordMetric } = usePerformanceMonitoring();
  
  const track = useCallback((value: number, metadata?: Record<string, any>) => {
    recordMetric(metricName, value, category);
  }, [metricName, category, recordMetric]);
  
  const trackTiming = useCallback(<T>(operation: () => T): T => {
    const startTime = performance.now();
    const result = operation();
    const duration = performance.now() - startTime;
    track(duration);
    return result;
  }, [track]);
  
  const trackAsyncTiming = useCallback(async <T>(operation: () => Promise<T>): Promise<T> => {
    const startTime = performance.now();
    try {
      const result = await operation();
      const duration = performance.now() - startTime;
      track(duration);
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      track(duration);
      throw error;
    }
  }, [track]);
  
  return {
    track,
    trackTiming,
    trackAsyncTiming,
  };
};

export default usePerformanceMonitoring;