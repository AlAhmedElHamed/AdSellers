module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/unit', '<rootDir>/integration'],
  testMatch: [
    '**/__tests__/**/*.{ts,js}',
    '**/?(*.)+(spec|test).{ts,js}'
  ],
  transform: {
    '^.+\.ts$': ['ts-jest', {
      tsconfig: {
        module: 'commonjs',
        target: 'es2020',
        strict: false,
        skipLibCheck: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true
      }
    }],
    '^.+\.js$': 'babel-jest'
  },
  collectCoverageFrom: [
    '../src/**/*.{ts,js}',
    '!../src/**/*.d.ts',
    '!../src/types/**/*',
    '!../src/**/*.config.{ts,js}',
    '!../src/database/migrations/**/*',
    '!../src/scripts/**/*'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json-summary'],
  coverageThreshold: {
    global: {
      branches: 75,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  // setupFilesAfterEnv: ['<rootDir>/setup/jest.setup.ts'], // Temporarily disabled
  testTimeout: 30000,
  maxWorkers: '50%',
  verbose: true,
  detectOpenHandles: true,
  forceExit: true,
  clearMocks: true,
  restoreMocks: true,
  resetMocks: true,
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './reports',
        filename: 'unit-test-report.html',
        expand: true,
        hideIcon: false,
        pageTitle: 'AdSellers Unit Test Report'
      }
    ]
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/build/',
    '/coverage/'
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(.*\\.mjs$))'
  ],

  testEnvironmentOptions: {
    NODE_ENV: 'test'
  }
};