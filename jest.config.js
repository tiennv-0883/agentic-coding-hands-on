module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/jest.setup.ts'],
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  testRegex: '(__tests__/.*|(\\.|/)(test|spec))\\.(ts|tsx|js)$',
  testPathIgnorePatterns: [
    'node_modules',
    '\\.claude',
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation|react-native-url-polyfill|@supabase|@react-native-google-signin|@react-native-async-storage|react-native-config)/)',
  ],
};
