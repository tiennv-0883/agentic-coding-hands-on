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
  container: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  text: {
    fontFamily: 'Montserrat',
    fontWeight: '300',
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.2,
  },
});
