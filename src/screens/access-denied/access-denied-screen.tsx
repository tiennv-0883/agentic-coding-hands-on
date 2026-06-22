import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/auth-context';
import type { AppStackNavigationProp } from '../../navigation/types';

/**
 * Shown when the server returns 403 (resource forbidden).
 * Generic message — must NOT leak why access was denied (security rule).
 * Actions: go back to Home tab, or sign out entirely.
 */
export function AccessDeniedScreen(): React.JSX.Element {
  const navigation = useNavigation<AppStackNavigationProp<'AccessDenied'>>();
  const { signOut } = useAuth();

  function handleBackToHome(): void {
    navigation.navigate('MainTabs', { screen: 'Home' });
  }

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Access Denied</Text>
      <Text style={styles.message}>
        You do not have permission to view this content.
      </Text>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleBackToHome}>
        <Text style={styles.primaryBtnText}>Back to Home</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryBtn}
        onPress={() => {
          void signOut();
        }}>
        <Text style={styles.secondaryBtnText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00101A',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFEA9E',
    marginBottom: 12,
  },
  message: {
    fontSize: 15,
    color: '#8899AA',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  primaryBtn: {
    backgroundColor: '#FFEA9E',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 32,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00101A',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#FFEA9E',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFEA9E',
  },
});
