import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../auth/auth-context';

/**
 * Placeholder Home screen. Intentionally minimal — proves the post-login
 * navigation gate and provides a logout action (enables TC_FUN_014).
 */
export function HomeScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const { session, signOut } = useAuth();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24 }]}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>
        Signed in as {session?.user?.email ?? 'unknown'}
      </Text>
      <View style={styles.spacer} />
      <Button title="Log out" onPress={signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
  },
  spacer: {
    height: 32,
  },
});
