import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

interface AnonymousCheckboxProps {
  value: boolean;
  onToggle: () => void;
}

/**
 * Anonymous send checkbox.
 * Node 6891:17315 (gap 8, h24): a 24×24 white box with a 1px #998C5F border
 * (node 6891:17316 mm_media_checkbox: fill #FFF, stroke #998C5F). When checked,
 * a 16×16 solid #998C5F square (radius 2, node 6891:17317 "Frame 544") sits
 * centred inside — there is NO checkmark glyph. Label is 12px #999 Montserrat 400.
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
      <View style={styles.box}>
        {value && <View style={styles.innerSquare} />}
      </View>
      <Text style={styles.label}>
        Gửi lời cám ơn và ghi nhận ẩn danh
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Node 6891:17315: gap 8, row, align center
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // Node 6891:17316: 24×24, 1px #998C5F border, white bg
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
  // Checked indicator — node 6891:17317 "Frame 544": 16×16 solid #998C5F, radius 2
  innerSquare: {
    width: 16,
    height: 16,
    borderRadius: 2,
    backgroundColor: '#998C5F',
  },
  // Label: 12px #999 Montserrat 400
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#999999',
    flex: 1,
  },
});
