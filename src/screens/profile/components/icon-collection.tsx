import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

const FONT = 'Montserrat';
// Design shows 6 dark circular slots. Collectible icons are not yet a data
// source (no collectibles table) — render decorative placeholder slots.
const SLOT_COUNT = 6;

/**
 * Icon collection — node mms_2_icon collection (6885:10349).
 * A row of placeholder badge slots + the "Bộ sưu tập icon của tôi" label.
 */
export function IconCollection(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {Array.from({ length: SLOT_COUNT }).map((_, index) => (
          <View key={index} style={styles.slot} testID="icon-slot" />
        ))}
      </View>
      <Text style={styles.label}>{t('profile.icon_collection')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  slot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,234,158,0.18)',
  },
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    color: '#8A949B',
  },
});
