/* Global test mocks for native modules and env. */
/// <reference types="jest" />

// React Native global: jest needs __DEV__ set.
if (typeof (globalThis as any).__DEV__ === 'undefined') {
  (globalThis as any).__DEV__ = true;
}

// react-native-url-polyfill: mock the Version check
jest.mock('react-native-url-polyfill/auto', () => ({}));

// react-native-config: provide dummy env (never real secrets).
jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    SUPABASE_URL: 'http://localhost:54321',
    SUPABASE_ANON_KEY: 'test-anon-key',
    GOOGLE_WEB_CLIENT_ID: 'test-web-client-id',
    GOOGLE_IOS_CLIENT_ID: 'test-ios-client-id',
  },
}));

// AsyncStorage: in-memory jest mock (direct implementation).
// Must use a real persistent store shared across all calls in the test.
const asyncStorageStore: Record<string, string> = {};

jest.mock('@react-native-async-storage/async-storage', () => {
  return {
    __esModule: true,
    default: {
      setItem: jest.fn((key: string, value: string) => {
        asyncStorageStore[key] = value;
        return Promise.resolve();
      }),
      getItem: jest.fn((key: string) => Promise.resolve(asyncStorageStore[key] ?? null)),
      removeItem: jest.fn((key: string) => {
        delete asyncStorageStore[key];
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        Object.keys(asyncStorageStore).forEach(key => delete asyncStorageStore[key]);
        return Promise.resolve();
      }),
      getAllKeys: jest.fn(() => Promise.resolve(Object.keys(asyncStorageStore))),
      multiSet: jest.fn(() => Promise.resolve()),
      multiGet: jest.fn(() => Promise.resolve([])),
    },
  };
});

// Google Sign-In: mock the native module + status codes.
jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn().mockResolvedValue(true),
    signIn: jest.fn(),
    signOut: jest.fn().mockResolvedValue(undefined),
  },
  statusCodes: {
    SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
    IN_PROGRESS: 'IN_PROGRESS',
    PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
  },
}));

// Supabase: create a global mockable instance for auth testing.
// Individual tests will configure this as needed.
// Keep the mock instance stable across beforeEach calls so jest.clearAllMocks
// doesn't break the reference in the mocked module.
const mockSupabaseAuth = {
  getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
  onAuthStateChange: jest.fn().mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } },
  }),
  signInWithIdToken: jest.fn().mockResolvedValue({ error: null }),
  signOut: jest.fn().mockResolvedValue({ error: null }),
};

(globalThis as any).mockSupabaseInstance = {
  auth: mockSupabaseAuth,
};

jest.mock('./src/lib/supabase', () => ({
  get supabase() {
    return (globalThis as any).mockSupabaseInstance;
  },
}));

// react-native-markdown-display: lightweight mock that renders children as text.
// Allows getByText to find body content in tests.
jest.mock('react-native-markdown-display', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockMarkdown({ children }: any) {
    return React.createElement(Text, null, children);
  };
});

// react-native-image-picker: mock launchImageLibrary + launchCamera
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(() => Promise.resolve({ assets: [] })),
  launchCamera: jest.fn(() => Promise.resolve({ assets: [] })),
}));
