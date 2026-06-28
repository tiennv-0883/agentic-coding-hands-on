import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

interface HeroTierRowProps {
  /** Tier label (brand name, e.g. "Rising Hero"). */
  label: string;
  /** Sender-count threshold line (e.g. "Có 5-9 người gửi Kudos cho bạn"). */
  threshold: string;
  /** Description paragraph for the tier. */
  description: string;
}

/**
 * One Hero tier block from the Thể lệ rules (node 6885:10905 children):
 * a gold-bordered badge pill + the unique-sender threshold + a description.
 */
export function HeroTierRow({
  label,
  threshold,
  description,
}: HeroTierRowProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <View style={styles.pill}>
        <Text style={styles.pillText}>{label}</Text>
      </View>
      <Text style={styles.threshold}>{threshold}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginBottom: 20,
  },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#998C5F',
    backgroundColor: 'rgba(255,234,158,0.08)',
  },
  pillText: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: '#FFEA9E',
  },
  threshold: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  description: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.85)',
  },
});
