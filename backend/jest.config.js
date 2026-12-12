module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  maxWorkers: 1,
  testTimeout: 30000,
  verbose: true,
  collectCoverageFrom: [
    'src/**/*.ts',
    // Startup code and one-off scripts, exercised manually rather than by unit tests:
    '!src/server.ts',
    '!src/config/db.ts',
    '!src/scripts/**',
  ],
};