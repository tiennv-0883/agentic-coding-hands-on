import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const FONT = 'Montserrat';

export interface FilterOption {
  id: string;
  label: string;
}

interface FilterDropdownProps {
  visible: boolean;
  options: FilterOption[];
  selectedId?: string;
  /** Called with the option id when user taps an option.
   *  If the option is already selected, the caller should interpret this
   *  as a deselect (clear) — pass the same id back so the parent can toggle. */
  onSelect: (id: string) => void;
  onClose: () => void;
}

/**
 * Anchored dark dropdown panel — design node 6891:21234.
 * Renders position:absolute top:'100%' below its anchor button.
 * The parent wraps anchor + this component in a position:'relative' View.
 *
 * Panel:  bg #00070C, border 1px #998C5F, radius 8, padding 6, zIndex 30.
 * Row:    height 40, radius 4, paddingH 8, text Montserrat 14 white 500 centered.
 * Selected row: bg rgba(255,234,158,0.10), weight 700, gold text-shadow glow.
 *
 * Single-select + clear: tapping the currently selected option closes and
 * calls onSelect with that id (parent interprets as toggle/clear).
 * Backdrop Pressable (full screen, lower zIndex) calls onClose.
 */
export function FilterDropdown({
  visible,
  options,
  selectedId,
  onSelect,
  onClose,
}: FilterDropdownProps): React.JSX.Element | null {
  if (!visible) {
    return null;
  }

  return (
    <>
      {/* Full-screen invisible backdrop to dismiss on outside tap */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      {/* Dropdown panel — anchored below the button via absolute top:'100%' */}
      <View style={styles.panel}>
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled">
          {options.map(option => {
            const isSelected = option.id === selectedId;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.row, isSelected && styles.rowSelected]}
                onPress={() => {
                  // Tapping selected option → clear (parent toggles); tapping
                  // unselected → select. Either way call onSelect then close.
                  onSelect(option.id);
                  onClose();
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={option.label}>
                <Text
                  style={[styles.rowLabel, isSelected && styles.rowLabelSelected]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  // Full-screen backdrop — sits behind panel, above everything else
  backdrop: {
    position: 'absolute',
    top: -9999,
    left: -9999,
    right: -9999,
    bottom: -9999,
    zIndex: 29,
  },
  // Panel — design node 6891:21234
  panel: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    minWidth: 129,
    marginTop: 4,
    backgroundColor: '#00070C',
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 8,
    padding: 6,
    zIndex: 30,
    elevation: 30,
    maxHeight: 240,
  },
  scroll: {
    maxHeight: 228, // panel padding 6*2 = 12, total 240
  },
  // Each option row — full width, text left-aligned (design 6891:20454: row
  // content flex-start, paddingH 4 inside the panel's 6px padding).
  row: {
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  // Selected row highlight
  rowSelected: {
    backgroundColor: 'rgba(255,234,158,0.10)',
  },
  // Row label — Montserrat 14 white 500 (không ép hoa/thường ở đây; hashtag đã lowercase ở mapper)
  rowLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    textAlign: 'left',
  },
  // Selected label — weight 700 + gold glow
  rowLabelSelected: {
    fontWeight: '700',
    textShadowColor: '#FAE287',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});
