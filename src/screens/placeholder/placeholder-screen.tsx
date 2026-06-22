import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  title: string;
}

/**
 * Reusable stub screen — used for every stack/tab destination that is not yet
 * implemented. Keeps every registered route navigable without crashing.
 */
export function PlaceholderScreen({ title }: Props): React.JSX.Element {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>Coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00101A',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#FFEA9E',
    marginBottom: 8,
  },
  sub: {
    fontSize: 14,
    color: '#8899AA',
  },
});
