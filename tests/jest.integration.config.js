const baseConfig = require('./jest.config.js');

module.exports = {
  ...baseConfig,
  displayName: 'Integration Tests',
  roots: ['<rootDir>/integration'],
  testMatch: [
    '**/integration/**/*.test.ts',
    '**/integration/**/*.spec.ts',
    '**/integration/**/*.test.js',
    '**/integration/**/*.spec.js'
  ],
  // setupFilesAfterEnv: [
  //   '<rootDir>/setup/jest.setup.ts',
  //   '<rootDir>/setup/integration.setup.ts'
  // ],
  testTimeout: 60000, // Longer timeout for integration tests
  maxWorkers: 1, // Run integration tests sequentially to avoid database conflicts
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './reports',
        filename: 'integration-test-report.html',
        expand: true,
        hideIcon: false,
        pageTitle: 'AdSellers Integration Test Report'
      }
    ]
  ],
  globalSetup: '<rootDir>/setup/global-setup.js',
  globalTeardown: '<rootDir>/setup/global-teardown.js',
  collectCoverage: false, // Disable coverage for integration tests
  testEnvironmentOptions: {
    NODE_ENV: 'test',
    DATABASE_URL: process.env.TEST_DATABASE_URL || 'postgresql://test:test@localhost:5432/adsellers_test'
  }
};