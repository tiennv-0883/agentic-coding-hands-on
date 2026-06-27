module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.ts'],
  testPathIgnorePatterns: ['/node_modules/', '\\.claude'],
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation|react-native-url-polyfill|@supabase|@react-native-google-signin|@react-native-async-storage|react-native-config|react-native-svg|react-native-markdown-display|@tanstack)/)',
  ],
};
