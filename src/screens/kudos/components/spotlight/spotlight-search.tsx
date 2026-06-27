import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface SpotlightSearchProps {
  value: string;
  onChangeText: (text: string) => void;
}

// ─── Component ───────────────────────────────────────────────────────────────

/**
 * Search pill (node 6885:9216) — sits top-left inside the dark Spotlight board.
 * bg: rgba(255,234,158,0.10), pill radius 13, placeholder "Tìm kiếm", maxLength 100.
 * Debounce is handled by parent (SpotlightBoard).
 */
export function SpotlightSearch({
  value,
  onChangeText,
}: SpotlightSearchProps): React.JSX.Element {
  return (
    <View style={styles.pill}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Tìm kiếm"
        placeholderTextColor="rgba(255,255,255,0.50)"
        maxLength={100}
        returnKeyType="search"
        clearButtonMode="while-editing"
        accessibilityLabel="Tìm kiếm sunner"
      />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // node 6885:9216: pill, bg rgba(255,234,158,0.10), radius 13
  pill: {
    backgroundColor: 'rgba(255,234,158,0.10)',
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    minWidth: 100,
  },
  input: {
    fontFamily: 'Montserrat',
    fontSize: 11,
    fontWeight: '400',
    color: '#FFFFFF',
    padding: 0,
    margin: 0,
  },
});
