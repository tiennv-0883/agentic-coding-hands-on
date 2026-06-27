import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

// KUDOS wordmark asset — red swoosh + cream letters (163×39)
const KUDOS_WORDMARK = require('../../../assets/kudos/kudos-wordmark.png');

/**
 * KudosHero — static keyvisual for the Sun*Kudos screen.
 * Node 6885:9066 (column, gap 8, x20 y144 on dark #00101A bg).
 *
 * Layout:
 *   Tagline  (node 6885:9068) — "Hệ thống ghi nhận và cảm ơn", cream, 14/500/20
 *   KUDOS wordmark (kudos-wordmark.png) — single lockup (red swoosh + KUDOS letters).
 *   Per request: show only the one KUDOS image (no separate Sun* mark beside it).
 */
export function KudosHero(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Tagline — node 6885:9068 */}
      <Text style={styles.tagline}>{t('kudos.hero.tagline')}</Text>

      {/* KUDOS wordmark — single image (red swoosh + KUDOS) */}
      <Image
        source={KUDOS_WORDMARK}
        style={styles.wordmark}
        resizeMode="contain"
        accessibilityLabel="KUDOS"
      />
    </View>
  );
}

const FONT_FAMILY = 'Montserrat';

const styles = StyleSheet.create({
  // node 6885:9066: column, gap 8, width 221, height 67
  container: {
    width: 221,
    gap: 8,
  },
  // node 6885:9068: Montserrat 500, 14px, lineHeight 20, color #FFEA9E
  tagline: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFEA9E',
  },
  // KUDOS wordmark image — single lockup, left-aligned. ~163×39 (aspect of export).
  wordmark: {
    width: 200,
    height: 48,
    alignSelf: 'flex-start',
  },
});
