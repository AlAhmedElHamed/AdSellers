import { performance, PerformanceObserver } from 'perf_hooks';
import { execSync } from 'child_process';
import * as os from 'os';

// Performance monitoring setup
let performanceObserver: PerformanceObserver;
let performanceMetrics: PerformanceMetrics = {
  apiResponseTimes: [],
  databaseQueryTimes: [],
  aiServiceResponseTimes: [],
  memoryUsage: [],
  cpuUsage: [],
  networkLatency: [],
  renderTimes: []
};

interface PerformanceMetrics {
  apiResponseTimes: number[];
  databaseQueryTimes: number[];
  aiServiceResponseTimes: number[];
  memoryUsage: number[];
  cpuUsage: number[];
  networkLatency: number[];
  renderTimes: number[];
}

interface PerformanceThresholds {
  API_RESPONSE_TIME: number;
  DATABASE_QUERY_TIME: number;
  AI_SERVICE_RESPONSE_TIME: number;
  MEMORY_USAGE_LIMIT: number;
  CPU_USAGE_LIMIT: number;
  NETWORK_LATENCY: number;
  RENDER_TIME: number;
}

// Performance thresholds (in milliseconds unless specified)
const PERFORMANCE_THRESHOLDS: PerformanceThresholds = {
  API_RESPONSE_TIME: 500,
  DATABASE_QUERY_TIME: 100,
  AI_SERVICE_RESPONSE_TIME: 2000,
  MEMORY_USAGE_LIMIT: 512, // MB
  CPU_USAGE_LIMIT: 80, // percentage
  NETWORK_LATENCY: 100,
  RENDER_TIME: 1000
};

// Setup performance monitoring before all tests
beforeAll(async () => {
  console.log('Setting up performance monitoring...');
  
  // Initialize performance observer
  setupPerformanceObserver();
  
  // Start system monitoring
  startSystemMonitoring();
  
  // Clear any existing performance marks
  performance.clearMarks();
  performance.clearMeasures();
  
  console.log('Performance monitoring setup completed');
}, 30000);

// Cleanup after all tests
afterAll(async () => {
  console.log('Generating performance report...');
  
  // Stop performance observer
  if (performanceObserver) {
    performanceObserver.disconnect();
  }
  
  // Generate performance report
  await generatePerformanceReport();
  
  console.log('Performance monitoring cleanup completed');
}, 10000);

// Reset metrics before each test
beforeEach(() => {
  // Clear performance marks for this test
  performance.clearMarks();
  performance.clearMeasures();
  
  // Mark test start
  performance.mark('test-start');
});

// Collect metrics after each test
afterEach(() => {
  // Mark test end
  performance.mark('test-end');
  performance.measure('test-duration', 'test-start', 'test-end');
  
  // Collect current system metrics
  collectSystemMetrics();
});

function setupPerformanceObserver(): void {
  performanceObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    
    entries.forEach((entry) => {
      switch (entry.entryType) {
        case 'measure':
          if (entry.name.includes('api-request')) {
            performanceMetrics.apiResponseTimes.push(entry.duration);
          } else if (entry.name.includes('database-query')) {
            performanceMetrics.databaseQueryTimes.push(entry.duration);
          } else if (entry.name.includes('ai-service')) {
            performanceMetrics.aiServiceResponseTimes.push(entry.duration);
          } else if (entry.name.includes('render')) {
            performanceMetrics.renderTimes.push(entry.duration);
          }
          break;
        
        case 'navigation':
          // Handle navigation timing if needed
          break;
        
        case 'resource':
          // Handle resource timing if needed
          break;
      }
    });
  });
  
  performanceObserver.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
}

function startSystemMonitoring(): void {
  // Monitor system resources every 5 seconds during tests
  const monitoringInterval = setInterval(() => {
    collectSystemMetrics();
  }, 5000);
  
  // Clear interval when tests complete
  process.on('exit', () => {
    clearInterval(monitoringInterval);
  });
}

function collectSystemMetrics(): void {
  try {
    // Memory usage
    const memoryUsage = process.memoryUsage();
    const memoryUsageMB = memoryUsage.heapUsed / 1024 / 1024;
    performanceMetrics.memoryUsage.push(memoryUsageMB);
    
    // CPU usage (simplified)
    const cpuUsage = process.cpuUsage();
    const cpuPercent = (cpuUsage.user + cpuUsage.system) / 1000000; // Convert to seconds
    performanceMetrics.cpuUsage.push(cpuPercent);
    
  } catch (error) {
    console.warn('Failed to collect system metrics:', error);
  }
}

async function generatePerformanceReport(): Promise<void> {
  try {
    const report = {
      timestamp: new Date().toISOString(),
      thresholds: PERFORMANCE_THRESHOLDS,
      metrics: {
        apiResponseTimes: calculateStats(performanceMetrics.apiResponseTimes),
        databaseQueryTimes: calculateStats(performanceMetrics.databaseQueryTimes),
        aiServiceResponseTimes: calculateStats(performanceMetrics.aiServiceResponseTimes),
        memoryUsage: calculateStats(performanceMetrics.memoryUsage),
        cpuUsage: calculateStats(performanceMetrics.cpuUsage),
        renderTimes: calculateStats(performanceMetrics.renderTimes)
      },
      violations: findPerformanceViolations(),
      recommendations: generateRecommendations()
    };
    
    // Save performance report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, '../reports/performance-report.json');
    
    // Ensure reports directory exists
    const reportsDir = path.dirname(reportPath);
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('Performance report saved to:', reportPath);
    
    // Log summary to console
    console.log('\n=== PERFORMANCE SUMMARY ===');
    console.log(`API Response Time: ${report.metrics.apiResponseTimes.average?.toFixed(2)}ms (threshold: ${PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME}ms)`);
    console.log(`Database Query Time: ${report.metrics.databaseQueryTimes.average?.toFixed(2)}ms (threshold: ${PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME}ms)`);
    console.log(`AI Service Response Time: ${report.metrics.aiServiceResponseTimes.average?.toFixed(2)}ms (threshold: ${PERFORMANCE_THRESHOLDS.AI_SERVICE_RESPONSE_TIME}ms)`);
    console.log(`Memory Usage: ${report.metrics.memoryUsage.average?.toFixed(2)}MB (limit: ${PERFORMANCE_THRESHOLDS.MEMORY_USAGE_LIMIT}MB)`);
    
    if (report.violations.length > 0) {
      console.log('\n=== PERFORMANCE VIOLATIONS ===');
      report.violations.forEach((violation, index) => {
        console.log(`${index + 1}. ${violation}`);
      });
    }
    
  } catch (error) {
    console.error('Failed to generate performance report:', error);
  }
}

function calculateStats(values: number[]): {
  count: number;
  min?: number;
  max?: number;
  average?: number;
  median?: number;
  p95?: number;
  p99?: number;
} {
  if (values.length === 0) {
    return { count: 0 };
  }
  
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  
  return {
    count: values.length,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    average: sum / values.length,
    median: sorted[Math.floor(sorted.length / 2)],
    p95: sorted[Math.floor(sorted.length * 0.95)],
    p99: sorted[Math.floor(sorted.length * 0.99)]
  };
}

function findPerformanceViolations(): string[] {
  const violations: string[] = [];
  
  // Check API response times
  const apiStats = calculateStats(performanceMetrics.apiResponseTimes);
  if (apiStats.average && apiStats.average > PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME) {
    violations.push(`API response time average (${apiStats.average.toFixed(2)}ms) exceeds threshold (${PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME}ms)`);
  }
  
  // Check database query times
  const dbStats = calculateStats(performanceMetrics.databaseQueryTimes);
  if (dbStats.average && dbStats.average > PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME) {
    violations.push(`Database query time average (${dbStats.average.toFixed(2)}ms) exceeds threshold (${PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME}ms)`);
  }
  
  // Check AI service response times
  const aiStats = calculateStats(performanceMetrics.aiServiceResponseTimes);
  if (aiStats.average && aiStats.average > PERFORMANCE_THRESHOLDS.AI_SERVICE_RESPONSE_TIME) {
    violations.push(`AI service response time average (${aiStats.average.toFixed(2)}ms) exceeds threshold (${PERFORMANCE_THRESHOLDS.AI_SERVICE_RESPONSE_TIME}ms)`);
  }
  
  // Check memory usage
  const memoryStats = calculateStats(performanceMetrics.memoryUsage);
  if (memoryStats.max && memoryStats.max > PERFORMANCE_THRESHOLDS.MEMORY_USAGE_LIMIT) {
    violations.push(`Memory usage peak (${memoryStats.max.toFixed(2)}MB) exceeds limit (${PERFORMANCE_THRESHOLDS.MEMORY_USAGE_LIMIT}MB)`);
  }
  
  return violations;
}

function generateRecommendations(): string[] {
  const recommendations: string[] = [];
  const violations = findPerformanceViolations();
  
  if (violations.length === 0) {
    recommendations.push('All performance metrics are within acceptable thresholds');
    recommendations.push('Consider implementing additional performance optimizations for future scalability');
  } else {
    if (violations.some(v => v.includes('API response time'))) {
      recommendations.push('Optimize API endpoints with caching, database query optimization, or response compression');
      recommendations.push('Consider implementing API rate limiting and request batching');
    }
    
    if (violations.some(v => v.includes('Database query time'))) {
      recommendations.push('Add database indexes for frequently queried fields');
      recommendations.push('Implement database connection pooling and query optimization');
      recommendations.push('Consider using database caching (Redis) for frequently accessed data');
    }
    
    if (violations.some(v => v.includes('AI service response time'))) {
      recommendations.push('Implement AI service response caching for similar requests');
      recommendations.push('Consider using streaming responses for long AI operations');
      recommendations.push('Optimize AI prompts to reduce processing time');
    }
    
    if (violations.some(v => v.includes('Memory usage'))) {
      recommendations.push('Implement memory optimization techniques (object pooling, garbage collection tuning)');
      recommendations.push('Review and optimize data structures and algorithms');
      recommendations.push('Consider implementing memory monitoring and alerting in production');
    }
  }
  
  return recommendations;
}

// Export performance utilities for tests
export const performanceTestUtils = {
  // Mark the start of an operation
  markStart: (name: string) => {
    performance.mark(`${name}-start`);
  },
  
  // Mark the end of an operation and measure duration
  markEnd: (name: string) => {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);
  },
  
  // Measure API request performance
  measureApiRequest: async (requestFn: () => Promise<any>) => {
    const startTime = performance.now();
    try {
      const result = await requestFn();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      performance.mark('api-request-start');
      performance.mark('api-request-end');
      performance.measure('api-request', 'api-request-start', 'api-request-end');
      
      return { result, duration };
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      throw { error, duration };
    }
  },
  
  // Measure database query performance
  measureDatabaseQuery: async (queryFn: () => Promise<any>) => {
    const startTime = performance.now();
    try {
      const result = await queryFn();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      performance.mark('database-query-start');
      performance.mark('database-query-end');
      performance.measure('database-query', 'database-query-start', 'database-query-end');
      
      return { result, duration };
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      throw { error, duration };
    }
  },
  
  // Measure AI service performance
  measureAIService: async (serviceFn: () => Promise<any>) => {
    const startTime = performance.now();
    try {
      const result = await serviceFn();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      performance.mark('ai-service-start');
      performance.mark('ai-service-end');
      performance.measure('ai-service', 'ai-service-start', 'ai-service-end');
      
      return { result, duration };
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      throw { error, duration };
    }
  },
  
  // Assert performance threshold
  assertPerformance: (duration: number, threshold: number, operation: string) => {
    if (duration > threshold) {
      throw new Error(`Performance violation: ${operation} took ${duration.toFixed(2)}ms, exceeding threshold of ${threshold}ms`);
    }
  },
  
  // Get current memory usage
  getMemoryUsage: () => {
    const usage = process.memoryUsage();
    return {
      heapUsed: usage.heapUsed / 1024 / 1024, // MB
      heapTotal: usage.heapTotal / 1024 / 1024, // MB
      external: usage.external / 1024 / 1024, // MB
      rss: usage.rss / 1024 / 1024 // MB
    };
  },
  
  // Get performance thresholds
  getThresholds: () => PERFORMANCE_THRESHOLDS,
  
  // Get current performance metrics
  getMetrics: () => ({ ...performanceMetrics })
};

// Make utilities available globally
(global as any).performanceTestUtils = performanceTestUtils;

// Extend Jest matchers for performance testing
expect.extend({
  toBeWithinPerformanceThreshold(received: number, threshold: number) {
    const pass = received <= threshold;
    
    if (pass) {
      return {
        message: () => `expected ${received}ms not to be within performance threshold of ${threshold}ms`,
        pass: true
      };
    } else {
      return {
        message: () => `expected ${received}ms to be within performance threshold of ${threshold}ms`,
        pass: false
      };
    }
  },
  
  toHaveAcceptableMemoryUsage(received: number, limit: number = PERFORMANCE_THRESHOLDS.MEMORY_USAGE_LIMIT) {
    const pass = received <= limit;
    
    if (pass) {
      return {
        message: () => `expected ${received}MB not to have acceptable memory usage (limit: ${limit}MB)`,
        pass: true
      };
    } else {
      return {
        message: () => `expected ${received}MB to have acceptable memory usage (limit: ${limit}MB)`,
        pass: false
      };
    }
  }
});

// Declare global types for TypeScript
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeWithinPerformanceThreshold(threshold: number): R;
      toHaveAcceptableMemoryUsage(limit?: number): R;
    }
  }
  
  var performanceTestUtils: typeof performanceTestUtils;
}