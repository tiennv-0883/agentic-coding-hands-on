import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

/**
 * Static description paragraph about the "Root Further" theme.
 * Corresponds to mms_3_note in the spec.
 */
export function ThemeDescription(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{t('home.theme.description')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:9028: width 335 (x20..355), height 240, starts at y637 (40px below hero end y597)
  // container paddingHorizontal 20 = left margin; top margin from hero is ~40px
  container: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 8,
  },
  // Node 6885:9029 txt: fontSize 14, fontWeight 300, lineHeight 20, letterSpacing 0.25
  // backgroundColor rgba(255,255,255,1) → text color white
  text: {
    fontFamily: 'Montserrat',
    fontWeight: '300',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    letterSpacing: 0.25,
  },
});
