import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

const FONT = 'Montserrat';

/**
 * "icon đã chọn" — design component 1002:13201: a 24×24 white filled circle
 * with a dark checkmark (Material check-circle look), shown on selected rows.
 */
function CheckCircleIcon(): React.JSX.Element {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} fill="#FFFFFF" />
      <Path
        d="M8 12.2l2.8 2.8L16 9.5"
        stroke="#00070C"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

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
 *   Selected: bg rgba(255,234,158,0.20) + white check-circle icon right.
 *   Unselected: transparent bg, no icon.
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
      {isSelected ? <CheckCircleIcon /> : null}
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
});
