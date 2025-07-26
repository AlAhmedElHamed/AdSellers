const baseConfig = require('./jest.config.js');

module.exports = {
  ...baseConfig,
  displayName: 'Security Tests',
  roots: ['<rootDir>/security'],
  testMatch: [
    '**/security/**/*.test.ts',
    '**/security/**/*.spec.ts'
  ],
  setupFilesAfterEnv: [
    '<rootDir>/setup/jest.setup.ts',
    '<rootDir>/setup/security.setup.ts'
  ],
  testTimeout: 90000, // 1.5 minutes for security tests
  maxWorkers: 1, // Run security tests sequentially
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './reports',
        filename: 'security-test-report.html',
        expand: true,
        hideIcon: false,
        pageTitle: 'AdSellers Security Test Report'
      }
    ]
  ],
  collectCoverage: false, // Disable coverage for security tests
  testEnvironmentOptions: {
    NODE_ENV: 'test',
    SECURITY_TEST: 'true'
  },
  // Custom security test configuration
  globals: {
    ...baseConfig.globals,
    SECURITY_CONFIG: {
      RATE_LIMIT_THRESHOLD: 100, // requests per minute
      PASSWORD_MIN_LENGTH: 8,
      JWT_EXPIRY: '1h',
      BCRYPT_ROUNDS: 12,
      MAX_FILE_SIZE: 10485760, // 10MB
      ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'text/csv'],
      CORS_ORIGINS: ['http://localhost:3000', 'http://localhost:3001'],
      CSP_DIRECTIVES: {
        'default-src': ["'self'"],
        'script-src': ["'self'", "'unsafe-inline'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'img-src': ["'self'", 'data:', 'https:'],
        'connect-src': ["'self'", 'https://api.openai.com']
      }
    }
  }
};