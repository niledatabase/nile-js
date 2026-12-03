module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/test/jest.unit.setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '/test/integration/'],
};
