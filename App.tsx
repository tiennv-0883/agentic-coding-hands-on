/**
 * KudosApp / SAA 2025 root.
 * Provider tree: SafeAreaProvider > I18nProvider > AuthProvider > RootNavigator.
 */
import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { configureGoogleSignin } from './src/lib/google-signin';
import { I18nProvider } from './src/i18n/i18n-context';
import { AuthProvider } from './src/auth/auth-context';
import { AppQueryProvider } from './src/data/query-client';
import { RootNavigator } from './src/navigation/root-navigator';

// Configure Google Sign-In once at module load (idempotent).
configureGoogleSignin();

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <I18nProvider>
        <AuthProvider>
          <AppQueryProvider>
            <RootNavigator />
          </AppQueryProvider>
        </AuthProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}

export default App;
