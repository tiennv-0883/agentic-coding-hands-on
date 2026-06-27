import React from 'react';
import {
  Modal,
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

interface FilterBottomSheetProps {
  visible: boolean;
  title: string;
  options: FilterOption[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

/**
 * Bottom-sheet modal for filter selection (Hashtag / Phòng ban).
 * Uses RN Modal (transparent + slide animation) — no new deps.
 * Dark sheet, scrollable option list, selected row shows checkmark.
 *
 * Design intent: nodes 6885:9087 dropdown buttons open this sheet.
 * TC_FUN_038 context: selecting an option replaces the dropdown label.
 */
export function FilterBottomSheet({
  visible,
  title,
  options,
  selectedId,
  onSelect,
  onClose,
}: FilterBottomSheetProps): React.JSX.Element {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      {/* Backdrop — tap to dismiss */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.sheet}>
        {/* Handle bar */}
        <View style={styles.handle} />

        {/* Sheet title */}
        <Text style={styles.title}>{title}</Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Option list */}
        <ScrollView
          style={styles.list}
          showsVerticalScrollIndicator={false}
          bounces={false}>
          {options.map(option => {
            const isSelected = option.id === selectedId;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.row, isSelected && styles.rowSelected]}
                onPress={() => {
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
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Close button */}
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Đóng">
          <Text style={styles.closeBtnLabel}>Đóng</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Semi-transparent backdrop fills full screen above sheet
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  // Sheet container — dark, pinned to bottom, rounded top corners
  sheet: {
    backgroundColor: '#00101A',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 12,
    maxHeight: '60%',
    borderTopWidth: 1,
    borderColor: '#2E3940',
  },
  // Drag handle visual
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2E3940',
    marginBottom: 16,
  },
  // Sheet title: Montserrat 500 16px cream
  title: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFEA9E',
    marginBottom: 12,
  },
  // Divider between title and list
  divider: {
    height: 1,
    backgroundColor: '#2E3940',
    marginBottom: 8,
  },
  // Scrollable option list — constrain height so close button stays visible
  list: {
    maxHeight: 280,
  },
  // Each option row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#2E3940',
  },
  // Highlight selected row with subtle cream bg tint
  rowSelected: {
    backgroundColor: 'rgba(255,234,158,0.08)',
    borderRadius: 4,
  },
  // Row label: Montserrat 400 14px white
  rowLabel: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    flex: 1,
  },
  // Selected label turns cream
  rowLabelSelected: {
    color: '#FFEA9E',
    fontWeight: '500',
  },
  // Checkmark for selected option
  checkmark: {
    fontSize: 16,
    color: '#FFEA9E',
    marginLeft: 8,
  },
  // Close button — full width, outlined cream
  closeBtn: {
    marginTop: 16,
    height: 44,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#998C5F',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,234,158,0.08)',
  },
  closeBtnLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFEA9E',
  },
});
