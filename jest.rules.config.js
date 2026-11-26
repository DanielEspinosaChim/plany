/** Tests de firestore.rules contra el emulador (npm run test:rules). */
module.exports = {
  preset: 'jest-expo/node',
  testMatch: ['<rootDir>/tests/rules/**/*.rules.test.ts'],
  testTimeout: 20000,
};
