import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';
import type { MyKudosMode } from '../../../data/kudos-queries-profile';

const FONT = 'Montserrat';

interface ProfileKudosFilterProps {
  mode: MyKudosMode;
  receivedCount: number;
  sentCount: number;
  onChange: (mode: MyKudosMode) => void;
}

/**
 * Received/Sent filter for the profile Kudos list — node mms_dropdown +
 * mms_A_Dropdown-List (6885:10388 / 6891:17101). Trigger shows the active
 * option + count; tapping opens an anchored dark panel with both options.
 */
export function ProfileKudosFilter({
  mode,
  receivedCount,
  sentCount,
  onChange,
}: ProfileKudosFilterProps): React.JSX.Element {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const labelFor = (m: MyKudosMode) =>
    m === 'received'
      ? `${t('profile.filter_received')} (${receivedCount})`
      : `${t('profile.filter_sent')} (${sentCount})`;

  const options: MyKudosMode[] = ['received', 'sent'];

  return (
    <View style={styles.anchor}>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setOpen(prev => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={labelFor(mode)}>
        <Text style={styles.triggerLabel} numberOfLines={1}>
          {labelFor(mode)}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </TouchableOpacity>

      {open ? (
        <>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View style={styles.panel}>
            {options.map(option => {
              const isSelected = option === mode;
              return (
                <TouchableOpacity
                  key={option}
                  style={[styles.row, isSelected && styles.rowSelected]}
                  onPress={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={labelFor(option)}>
                  <Text
                    style={[
                      styles.rowLabel,
                      isSelected && styles.rowLabelSelected,
                    ]}
                    numberOfLines={1}>
                    {labelFor(option)}
                  </Text>
                </TouchableOpacity>
              );
            })}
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
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 130,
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
    minWidth: 150,
    marginTop: 4,
    backgroundColor: '#00070C',
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 8,
    padding: 6,
    zIndex: 30,
    elevation: 30,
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
