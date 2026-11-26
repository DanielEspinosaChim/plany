/** Tests unitarios y de componentes (preset nativo Android). */
module.exports = {
  preset: 'jest-expo/android',
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/tests/rules/', '<rootDir>/e2e/'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/__tests__/**'],
};
