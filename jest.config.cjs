// Configuration des tests automatisés.
// jsdom simule un navigateur : on peut rendre des composants React en mémoire.
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': '<rootDir>/src/__mocks__/styleMock.js',
  },
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  testPathIgnorePatterns: ['/node_modules/', '/ToolShare-main/', '/.kilo/'],
  modulePathIgnorePatterns: ['<rootDir>/.kilo/'],
};
