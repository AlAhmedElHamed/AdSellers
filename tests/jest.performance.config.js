const baseConfig = require('./jest.config.js');

module.exports = {
  ...baseConfig,
  displayName: 'Performance Tests',
  roots: ['<rootDir>/performance'],
  testMatch: [
    '**/performance/**/*.test.ts',
    '**/performance/**/*.spec.ts'
  ],
  setupFilesAfterEnv: [
    '<rootDir>/setup/jest.setup.ts',
    '<rootDir>/setup/performance.setup.ts'
  ],
  testTimeout: 120000, // 2 minutes for performance tests
  maxWorkers: 1, // Run performance tests sequentially for accurate measurements
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './reports',
        filename: 'performance-test-report.html',
        expand: true,
        hideIcon: false,
        pageTitle: 'AdSellers Performance Test Report'
      }
    ]
  ],
  collectCoverage: false, // Disable coverage for performance tests
  testEnvironmentOptions: {
    NODE_ENV: 'test',
    PERFORMANCE_TEST: 'true'
  },
  // Custom performance test configuration
  globals: {
    ...baseConfig.globals,
    PERFORMANCE_THRESHOLDS: {
      API_RESPONSE_TIME: 500, // ms
      DATABASE_QUERY_TIME: 100, // ms
      AI_SERVICE_RESPONSE_TIME: 2000, // ms
      MEMORY_USAGE_LIMIT: 512, // MB
      CPU_USAGE_LIMIT: 80 // percentage
    }
  }
};