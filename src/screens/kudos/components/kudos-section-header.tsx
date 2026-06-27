import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

interface KudosSectionHeaderProps {
  /** Small label above divider — e.g. "Sun* Annual Awards 2025" */
  label: string;
  /** Large title below divider — e.g. "HIGHLIGHT KUDOS" */
  title: string;
}

/**
 * Reusable section header used by Highlight, Spotlight, and All-Kudos sections.
 * Pattern: label → 1px #2E3940 divider → title (matches awards-section.tsx pattern).
 * Design node: 6885:9086 (Highlight header).
 *
 * label: Montserrat 400 12px lineHeight16 #FFFFFF
 * divider: 1px #2E3940 full-width
 * title: Montserrat 500 22px lineHeight28 #FFEA9E
 */
export function KudosSectionHeader({
  label,
  title,
}: KudosSectionHeaderProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.divider} />
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:9086: column gap4
  container: {
    gap: 4,
  },
  // Node I6885:9086;75:1884 — Montserrat 400 12px lineHeight16 #FFFFFF
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#FFFFFF',
    letterSpacing: 0,
  },
  // Node I6885:9086;75:1885 — 1px #2E3940 full-width
  divider: {
    alignSelf: 'stretch',
    height: 1,
    backgroundColor: '#2E3940',
  },
  // Node I6885:9086;75:1887 — Montserrat 500 22px lineHeight28 #FFEA9E
  title: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 22,
    lineHeight: 28,
    color: '#FFEA9E',
    letterSpacing: 0,
  },
});
