/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo/ios',
  testMatch: ['<rootDir>/src/**/*.test.ts?(x)', '<rootDir>/scripts/**/*.test.ts'],
  moduleNameMapper: {
    '^@/locales/resources$': '<rootDir>/src/locales/resources.node.ts',
    '^virtual:intl-locale-data/.*$': '<rootDir>/jest.empty.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFiles: ['<rootDir>/jest.setup.js'],
};
