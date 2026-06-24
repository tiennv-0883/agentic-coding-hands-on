import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  DefaultTheme,
  NavigationContainer,
  createNavigationContainerRef,
  type Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../auth/auth-context';
import { setAuthActions } from '../data/query-client';
import { LoginContainer } from '../screens/login/login-container';
import { AppStack } from './app-stack';
import type { AppStackParamList, AuthStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
export const navigationRef = createNavigationContainerRef<AppStackParamList>();

// Dark navigation theme so the area behind screens / rounded tab-bar corners
// is the app's dark page color (#00101A) — not the default white (which leaked
// as white wedges at the tab bar's rounded top corners).
const navTheme: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: '#00101A' },
};

/**
 * Session-gated root navigator.
 * - While the initial session bootstrap runs (isLoading), show a splash so the
 *   Login screen never flashes before auto-login resolves (clean TC_ACC_002).
 * - session present → AppStack (MainTabs + stack destinations)
 * - session null   → AuthStack (Login only)
 * The swap is reactive: onAuthStateChange updates `session` → re-renders here.
 */
export function RootNavigator(): React.JSX.Element {
  const { session, isLoading, signOut } = useAuth();

  // Wire the data-layer 401/403 router: 401 → sign out (→ Login),
  // 403 → Access Denied screen. Decoupled from the data layer (no nav import there).
  useEffect(() => {
    setAuthActions({
      onUnauthorized: () => {
        void signOut();
      },
      onForbidden: () => {
        if (navigationRef.isReady()) {
          navigationRef.navigate('AccessDenied');
        }
      },
    });
  }, [signOut]);

  if (isLoading) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#FFEA9E" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      {session ? (
        <AppStack />
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginContainer} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00101A',
  },
});
