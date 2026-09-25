module.exports = {
  testEnvironment: 'node',

  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/setup.js',
  ],

  testMatch: [
    '<rootDir>/tests/**/*.test.js',
  ],

  clearMocks: true,
  testTimeout: 60000,
  maxWorkers: 2,
};