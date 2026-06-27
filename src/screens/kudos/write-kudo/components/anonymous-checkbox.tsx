import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

interface AnonymousCheckboxProps {
  value: boolean;
  onToggle: () => void;
}

/**
 * Anonymous send checkbox.
 * Node 6885:9363: 24×24 checkbox (border #998C5F, cream fill + checkmark when on)
 * + label "Gửi lời cám ơn và ghi nhận ẩn danh" (12px #999).
 */
export function AnonymousCheckbox({
  value,
  onToggle,
}: AnonymousCheckboxProps): React.JSX.Element {
  return (
    <Pressable
      style={styles.container}
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel="Gửi ẩn danh">
      <View style={[styles.box, value && styles.boxChecked]}>
        {value && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <Text style={styles.label}>
        Gửi lời cám ơn và ghi nhận ẩn danh
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  // Node 6885:9363: 24×24, border #998C5F, default unchecked = white bg
  box: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  // Checked: cream fill
  boxChecked: {
    backgroundColor: '#FFEA9E',
    borderColor: '#998C5F',
  },
  checkmark: {
    fontSize: 14,
    lineHeight: 16,
    color: '#00101A',
    fontWeight: '700',
  },
  // Label: 12px #999 Montserrat 400
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 17,
    color: '#999999',
    flex: 1,
  },
});
