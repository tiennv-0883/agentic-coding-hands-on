import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const FONT_FAMILY = 'Montserrat';

interface CountdownBlockProps {
  value: number;
  label: string;
}

/**
 * Single digit block for the hero countdown (days / hours / minutes).
 * Dark cell with cream numeral and gold label below.
 */
export function CountdownBlock({
  value,
  label,
}: CountdownBlockProps): React.JSX.Element {
  const display = String(value).padStart(2, '0');

  return (
    <View style={styles.container}>
      <View style={styles.digitCell}>
        <Text style={styles.digit}>{display}</Text>
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 6,
  },
  digitCell: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: '#998C5F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: {
    fontFamily: FONT_FAMILY,
    fontWeight: '700',
    fontSize: 32,
    color: '#FFEA9E',
    letterSpacing: 2,
  },
  label: {
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    fontSize: 10,
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.7)',
  },
});
