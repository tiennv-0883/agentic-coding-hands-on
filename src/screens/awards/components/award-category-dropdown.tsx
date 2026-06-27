import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Award } from '../../../data/types';

const FONT = 'Montserrat';

interface AwardCategoryDropdownProps {
  awards: Award[];
  selectedId: string | undefined;
  onSelect: (awardId: string) => void;
}

/**
 * Award-category dropdown — node mms_B.1_header trigger + list.
 * Trigger (width ~140, height 40, gold border) shows the current award name +
 * chevron. Tapping opens an anchored dark panel listing every award; the
 * current one is highlighted. Selecting closes + calls onSelect; tapping the
 * backdrop dismisses without changing selection (TC_FUN_005-009).
 */
export function AwardCategoryDropdown({
  awards,
  selectedId,
  onSelect,
}: AwardCategoryDropdownProps): React.JSX.Element {
  const [open, setOpen] = useState(false);

  const selected = awards.find(a => a.id === selectedId);

  return (
    <View style={styles.anchor}>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setOpen(prev => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={selected?.name ?? 'Select award'}>
        <Text style={styles.triggerLabel} numberOfLines={1}>
          {selected?.name ?? ''}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </TouchableOpacity>

      {open ? (
        <>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View style={styles.panel}>
            <ScrollView
              style={styles.scroll}
              showsVerticalScrollIndicator={false}
              bounces={false}
              keyboardShouldPersistTaps="handled">
              {awards.map(award => {
                const isSelected = award.id === selectedId;
                return (
                  <TouchableOpacity
                    key={award.id}
                    style={[styles.row, isSelected && styles.rowSelected]}
                    onPress={() => {
                      onSelect(award.id);
                      setOpen(false);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={award.name}>
                    <Text
                      style={[
                        styles.rowLabel,
                        isSelected && styles.rowLabelSelected,
                      ]}
                      numberOfLines={1}>
                      {award.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'relative',
    zIndex: 30,
    elevation: 30,
    alignSelf: 'flex-start',
  },
  // Trigger — width ~160, height 40, gold border, radius 4
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 160,
    height: 40,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,234,158,0.10)',
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 4,
    gap: 8,
  },
  triggerLabel: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    flexShrink: 1,
  },
  chevron: {
    fontSize: 16,
    color: '#FFEA9E',
  },
  backdrop: {
    position: 'absolute',
    top: -9999,
    left: -9999,
    right: -9999,
    bottom: -9999,
    zIndex: 29,
  },
  panel: {
    position: 'absolute',
    top: '100%',
    left: 0,
    minWidth: 200,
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
    maxHeight: 228,
  },
  row: {
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  rowSelected: {
    backgroundColor: 'rgba(255,234,158,0.10)',
  },
  rowLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  rowLabelSelected: {
    fontWeight: '700',
    color: '#FFEA9E',
  },
});
