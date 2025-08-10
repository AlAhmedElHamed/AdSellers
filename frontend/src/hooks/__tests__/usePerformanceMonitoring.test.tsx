import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi, Mock } from 'vitest';
import { renderHook, act, render, screen } from '@testing-library/react';
import { usePerformanceMonitoring, withPerformanceMonitoring, useMetricTracker } from '../usePerformanceMonitoring';
import { performanceMonitor } from '../../services/performanceMonitoring';

// Mock the performance monitoring service
vi.mock('../../services/performanceMonitoring', () => ({
  performanceMonitor: {
    startMonitoring: vi.fn(),
    stopMonitoring: vi.fn(),
    isMonitoring: vi.fn(() => false),
    recordMetric: vi.fn(),
    getMetrics: vi.fn(() => []),
    getAlerts: vi.fn(() => []),
    getWebVitals: vi.fn(() => null),
    generateReport: vi.fn(),
    clearMetrics: vi.fn(),
    createAlert: vi.fn(),
    dismissAlert: vi.fn(),
  },
}));

// Mock performance API
Object.defineProperty(window, 'performance', {
  value: {
    now: vi.fn(() => Date.now()),
  },
  writable: true,
});

// Mock navigator
Object.defineProperty(navigator, 'userAgent', {
  value: 'test-user-agent',
  writable: true,
});

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: 'http://localhost:3000/test',
  },
  writable: true,
});

describe('usePerformanceMonitoring', () => {
  let mockPerformanceMonitor: typeof performanceMonitor;

  beforeEach(() => {
    mockPerformanceMonitor = performanceMonitor as any;
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('Basic Functionality', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => usePerformanceMonitoring());

      expect(result.current.isMonitoring).toBe(false);
      expect(result.current.metrics).toEqual([]);
      expect(result.current.alerts).toEqual([]);
      expect(result.current.webVitals).toBeNull();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should auto-start monitoring when autoStart is true', () => {
      renderHook(() => usePerformanceMonitoring({ autoStart: true }));

      expect(mockPerformanceMonitor.startMonitoring).toHaveBeenCalled();
    });

    it('should not auto-start monitoring when autoStart is false', () => {
      renderHook(() => usePerformanceMonitoring({ autoStart: false }));

      expect(mockPerformanceMonitor.startMonitoring).not.toHaveBeenCalled();
    });
  });

  describe('Monitoring Control', () => {
    it('should start monitoring', () => {
      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.startMonitoring();
      });

      expect(mockPerformanceMonitor.startMonitoring).toHaveBeenCalled();
    });

    it('should stop monitoring', () => {
      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.stopMonitoring();
      });

      expect(mockPerformanceMonitor.stopMonitoring).toHaveBeenCalled();
    });

    it('should handle start monitoring errors', () => {
      (mockPerformanceMonitor.startMonitoring as Mock).mockImplementation(() => {
        throw new Error('Start monitoring failed');
      });

      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.startMonitoring();
      });

      expect(result.current.error).toBe('Start monitoring failed');
    });

    it('should handle stop monitoring errors', () => {
      (mockPerformanceMonitor.stopMonitoring as Mock).mockImplementation(() => {
        throw new Error('Stop monitoring failed');
      });

      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.stopMonitoring();
      });

      expect(result.current.error).toBe('Stop monitoring failed');
    });
  });

  describe('Metric Recording', () => {
    it('should record a metric', () => {
      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.recordMetric('test_metric', 100, 'test');
      });

      expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test_metric',
          value: 100,
          category: 'test',
        })
      );
    });

    it('should prefix metric name with component name when trackComponentMetrics is true', () => {
      const { result } = renderHook(() => 
        usePerformanceMonitoring({ 
          trackComponentMetrics: true, 
          componentName: 'TestComponent' 
        })
      );

      act(() => {
        result.current.recordMetric('test_metric', 100);
      });

      expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'TestComponent_test_metric',
        })
      );
    });

    it('should record component mount time when trackComponentMetrics is true', () => {
      renderHook(() => 
        usePerformanceMonitoring({ 
          trackComponentMetrics: true, 
          componentName: 'TestComponent' 
        })
      );

      expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'TestComponent_mount_time',
          category: 'component',
        })
      );
    });
  });

  describe('Alert Thresholds', () => {
    it('should create alert when render time exceeds threshold', () => {
      const { result } = renderHook(() => 
        usePerformanceMonitoring({ 
          alertThresholds: { renderTime: 50 },
          componentName: 'TestComponent'
        })
      );

      act(() => {
        result.current.recordMetric('render_time', 100);
      });

      expect(mockPerformanceMonitor.createAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Slow render detected'),
          severity: 'critical',
        })
      );
    });

    it('should create alert when memory usage exceeds threshold', () => {
      const { result } = renderHook(() => 
        usePerformanceMonitoring({ 
          alertThresholds: { memoryUsage: 10 * 1024 * 1024 }, // 10MB
          componentName: 'TestComponent'
        })
      );

      act(() => {
        result.current.recordMetric('memory', 20 * 1024 * 1024); // 20MB
      });

      expect(mockPerformanceMonitor.createAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('High memory usage'),
          severity: 'critical',
        })
      );
    });
  });

  describe('Report Generation', () => {
    it('should generate a report', async () => {
      const mockReport = { totalMetrics: 10, averageScore: 85 };
      (mockPerformanceMonitor.generateReport as Mock).mockResolvedValue(mockReport);

      const { result } = renderHook(() => usePerformanceMonitoring());

      let report;
      await act(async () => {
        report = await result.current.generateReport();
      });

      expect(report).toEqual(mockReport);
      expect(mockPerformanceMonitor.generateReport).toHaveBeenCalled();
    });

    it('should handle report generation errors', async () => {
      (mockPerformanceMonitor.generateReport as Mock).mockRejectedValue(
        new Error('Report generation failed')
      );

      const { result } = renderHook(() => usePerformanceMonitoring());

      let report;
      await act(async () => {
        report = await result.current.generateReport();
      });

      expect(report).toBeNull();
      expect(result.current.error).toBe('Report generation failed');
    });

    it('should set loading state during report generation', async () => {
      let resolveReport: (value: any) => void;
      const reportPromise = new Promise(resolve => {
        resolveReport = resolve;
      });
      (mockPerformanceMonitor.generateReport as Mock).mockReturnValue(reportPromise);

      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.generateReport();
      });

      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        resolveReport!({ totalMetrics: 5 });
        await reportPromise;
      });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('Data Refresh', () => {
    it('should refresh data', () => {
      const mockMetrics = [{ name: 'test', value: 100, category: 'test', timestamp: Date.now() }];
      const mockAlerts = [{ id: 'alert1', message: 'Test alert', isActive: true }];
      const mockWebVitals = { LCP: 2500, FID: 100 };

      (mockPerformanceMonitor.getMetrics as Mock).mockReturnValue(mockMetrics);
      (mockPerformanceMonitor.getAlerts as Mock).mockReturnValue(mockAlerts);
      (mockPerformanceMonitor.getWebVitals as Mock).mockReturnValue(mockWebVitals);
      (mockPerformanceMonitor.isMonitoring as Mock).mockReturnValue(true);

      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.refreshData();
      });

      expect(result.current.metrics).toEqual(mockMetrics);
      expect(result.current.alerts).toEqual(mockAlerts);
      expect(result.current.webVitals).toEqual(mockWebVitals);
      expect(result.current.isMonitoring).toBe(true);
    });

    it('should handle refresh data errors', () => {
      (mockPerformanceMonitor.getMetrics as Mock).mockImplementation(() => {
        throw new Error('Refresh failed');
      });

      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.refreshData();
      });

      expect(result.current.error).toBe('Refresh failed');
    });
  });

  describe('Render Tracking', () => {
    it('should track render time', () => {
      const mockNow = vi.fn()
        .mockReturnValueOnce(1000) // Start time
        .mockReturnValueOnce(1050); // End time
      
      (window.performance.now as Mock).mockImplementation(mockNow);

      const { result } = renderHook(() => 
        usePerformanceMonitoring({ trackComponentMetrics: true })
      );

      let stopTracking: () => void;
      act(() => {
        stopTracking = result.current.trackRender();
      });

      act(() => {
        stopTracking!();
      });

      expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        expect.objectContaining({
          name: expect.stringContaining('render_time'),
          value: 50,
          category: 'component',
        })
      );
    });

    it('should not track render when trackComponentMetrics is false', () => {
      const { result } = renderHook(() => 
        usePerformanceMonitoring({ trackComponentMetrics: false })
      );

      const stopTracking = result.current.trackRender();
      stopTracking();

      // Should not record any render metrics
      expect(mockPerformanceMonitor.recordMetric).not.toHaveBeenCalledWith(
        expect.objectContaining({
          name: expect.stringContaining('render_time'),
        })
      );
    });
  });

  describe('Async Operation Tracking', () => {
    it('should track successful async operation', async () => {
      const mockNow = vi.fn()
        .mockReturnValueOnce(1000) // Start time
        .mockReturnValueOnce(1100); // End time
      
      (window.performance.now as Mock).mockImplementation(mockNow);

      const { result } = renderHook(() => usePerformanceMonitoring());

      const mockOperation = vi.fn().mockResolvedValue('success');

      let operationResult;
      await act(async () => {
        operationResult = await result.current.trackAsyncOperation(
          mockOperation,
          'test_operation'
        );
      });

      expect(operationResult).toBe('success');
      expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test_operation_duration',
          value: 100,
          category: 'async',
        })
      );
      expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test_operation_success',
          value: 1,
          category: 'async',
        })
      );
    });

    it('should track failed async operation', async () => {
      const mockNow = vi.fn()
        .mockReturnValueOnce(1000) // Start time
        .mockReturnValueOnce(1100); // End time
      
      (window.performance.now as Mock).mockImplementation(mockNow);

      const { result } = renderHook(() => 
        usePerformanceMonitoring({ componentName: 'TestComponent' })
      );

      const mockOperation = vi.fn().mockRejectedValue(new Error('Operation failed'));

      await act(async () => {
        try {
          await result.current.trackAsyncOperation(mockOperation, 'test_operation');
        } catch (error) {
          // Expected to throw
        }
      });

      expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test_operation_error',
          value: 1,
          category: 'async',
        })
      );
      expect(mockPerformanceMonitor.createAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Async operation failed'),
        })
      );
    });
  });

  describe('Memory Management', () => {
    it('should clear metrics', () => {
      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.clearMetrics();
      });

      expect(mockPerformanceMonitor.clearMetrics).toHaveBeenCalled();
    });

    it('should handle clear metrics errors', () => {
      (mockPerformanceMonitor.clearMetrics as Mock).mockImplementation(() => {
        throw new Error('Clear failed');
      });

      const { result } = renderHook(() => usePerformanceMonitoring());

      act(() => {
        result.current.clearMetrics();
      });

      expect(result.current.error).toBe('Clear failed');
    });
  });
});

describe('withPerformanceMonitoring HOC', () => {
  it('should wrap component with performance monitoring', () => {
    const TestComponent = ({ name }: { name: string }) => (
      <div>Hello {name}</div>
    );

    const WrappedComponent = withPerformanceMonitoring(TestComponent, {
      componentName: 'TestComponent',
    });

    render(<WrappedComponent name="World" />);

    expect(screen.getByText('Hello World')).toBeInTheDocument();
    expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
      expect.objectContaining({
        name: expect.stringContaining('TestComponent'),
        category: 'component',
      })
    );
  });

  it('should use component name as default', () => {
    const TestComponent = () => <div>Test</div>;
    TestComponent.displayName = 'TestComponent';

    const WrappedComponent = withPerformanceMonitoring(TestComponent);

    render(<WrappedComponent />);

    expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
      expect.objectContaining({
        name: expect.stringContaining('TestComponent'),
      })
    );
  });
});

describe('useMetricTracker', () => {
  it('should track a metric', () => {
    const { result } = renderHook(() => useMetricTracker('test_metric', 'test'));

    act(() => {
      result.current.track(100);
    });

    expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
      'test_metric',
      100,
      'test'
    );
  });

  it('should track timing of synchronous operation', () => {
    const mockNow = vi.fn()
      .mockReturnValueOnce(1000) // Start time
      .mockReturnValueOnce(1050); // End time
    
    (window.performance.now as Mock).mockImplementation(mockNow);

    const { result } = renderHook(() => useMetricTracker('sync_operation'));

    let operationResult;
    act(() => {
      operationResult = result.current.trackTiming(() => 'result');
    });

    expect(operationResult).toBe('result');
    expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
      'sync_operation',
      50,
      'custom'
    );
  });

  it('should track timing of asynchronous operation', async () => {
    const mockNow = vi.fn()
      .mockReturnValueOnce(1000) // Start time
      .mockReturnValueOnce(1100); // End time
    
    (window.performance.now as Mock).mockImplementation(mockNow);

    const { result } = renderHook(() => useMetricTracker('async_operation'));

    let operationResult;
    await act(async () => {
      operationResult = await result.current.trackAsyncTiming(
        () => Promise.resolve('async result')
      );
    });

    expect(operationResult).toBe('async result');
    expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
      'async_operation',
      100,
      'custom'
    );
  });

  it('should track timing even when async operation fails', async () => {
    const mockNow = vi.fn()
      .mockReturnValueOnce(1000) // Start time
      .mockReturnValueOnce(1100); // End time
    
    (window.performance.now as Mock).mockImplementation(mockNow);

    const { result } = renderHook(() => useMetricTracker('failing_operation'));

    await act(async () => {
      try {
        await result.current.trackAsyncTiming(
          () => Promise.reject(new Error('Operation failed'))
        );
      } catch (error) {
        // Expected to throw
      }
    });

    expect(mockPerformanceMonitor.recordMetric).toHaveBeenCalledWith(
      'failing_operation',
      100,
      'custom'
    );
  });
});