module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/unit'],
  testMatch: ['**/*.test.ts', '**/*.test.js'],
  transform: {
    '^.+\.ts$': ['ts-jest', {
      tsconfig: {
        compilerOptions: {
          module: 'commonjs',
          target: 'es2020',
          strict: false,
          skipLibCheck: true
        }
      }
    }]
  },
  verbose: true
};