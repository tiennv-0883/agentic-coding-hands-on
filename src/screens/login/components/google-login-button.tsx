import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import { GoogleIcon } from '../../../components/icons/google-icon';

const FONT_FAMILY = 'Montserrat';

export interface GoogleLoginButtonProps {
  label?: string;
  onPress: () => void;
  isLoading?: boolean;
}

export function GoogleLoginButton({
  label = 'LOGIN With Google',
  onPress,
  isLoading = false,
}: GoogleLoginButtonProps): React.JSX.Element {
  return (
    <TouchableOpacity
      style={[styles.button, isLoading && styles.buttonDisabled]}
      onPress={onPress}
      disabled={isLoading}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isLoading, busy: isLoading }}>
      {isLoading ? (
        <ActivityIndicator size="small" color="#00101A" />
      ) : (
        <>
          <Text style={styles.label}>{label}</Text>
          <GoogleIcon size={24} />
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 246,
    height: 40,
    backgroundColor: '#FFEA9E',
    borderRadius: 4,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  label: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#00101A',
  },
});
