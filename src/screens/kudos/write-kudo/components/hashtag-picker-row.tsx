import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FONT = 'Montserrat';

interface HashtagPickerRowProps {
  tag: string;
  isSelected: boolean;
  isDisabled: boolean;
  onToggle: () => void;
}

/**
 * Single row in the hashtag picker dropdown.
 * Design node 6891:17706 row spec:
 *   height 40, paddingHorizontal 16, borderRadius 2, text left (white #FFF, ~14px).
 *   Selected: bg rgba(255,234,158,0.20) + cream checkmark right.
 *   Unselected: transparent bg, no checkmark.
 */
export function HashtagPickerRow({
  tag,
  isSelected,
  isDisabled,
  onToggle,
}: HashtagPickerRowProps): React.JSX.Element {
  return (
    <TouchableOpacity
      style={[
        styles.row,
        isSelected && styles.rowSelected,
        isDisabled && styles.rowDisabled,
      ]}
      onPress={onToggle}
      disabled={isDisabled}
      activeOpacity={0.7}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected, disabled: isDisabled }}
      accessibilityLabel={`#${tag}`}>
      <Text style={styles.rowLabel}>#{tag}</Text>
      {isSelected ? (
        <View style={styles.checkmarkWrapper}>
          <Text style={styles.checkmark}>✓</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // height 40, paddingHorizontal 16, borderRadius 2, row align center
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 2,
  },
  // Selected: bg rgba(255,234,158,0.20)
  rowSelected: {
    backgroundColor: 'rgba(255,234,158,0.20)',
  },
  rowDisabled: {
    opacity: 0.4,
  },
  // Text: white #FFFFFF, Montserrat ~14px, left-aligned
  rowLabel: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    flex: 1,
  },
  // Checkmark placeholder: 24x24, cream/white
  checkmarkWrapper: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 16,
    color: '#FFEA9E',
  },
});
