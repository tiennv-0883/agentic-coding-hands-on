import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

const FONT = 'Montserrat';
// Placeholder box graphic — the rich gift artwork is not exported from MoMorph
// yet; use the gift icon enlarged on a gold-glow podium card. Hand-export later.
const GIFT_ICON = require('../../../assets/kudos/ic-gift.png');

interface SecretBoxDisplayProps {
  unopened: number;
  isOpening: boolean;
  onOpen: () => void;
}

/**
 * Idle state — node 6885:9402. Title + subtitle + tappable gift box + the
 * unopened count. The box is disabled when there are no unopened boxes left.
 */
export function SecretBoxDisplay({
  unopened,
  isOpening,
  onOpen,
}: SecretBoxDisplayProps): React.JSX.Element {
  const { t } = useTranslation();
  const disabled = unopened === 0 || isOpening;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('secret_box.title')}</Text>
      <Text style={styles.subtitle}>
        {unopened === 0 ? t('secret_box.empty') : t('secret_box.subtitle')}
      </Text>

      <TouchableOpacity
        style={[styles.box, unopened === 0 && styles.boxDisabled]}
        onPress={onOpen}
        disabled={disabled}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={t('secret_box.subtitle')}>
        {isOpening ? (
          // "action bấm mở" — the press/opening transition: box stays visible
          // (dimmed) with a spinner + "đang mở" label until the reward reveals.
          <View style={styles.opening}>
            <View style={styles.openingGiftWrap}>
              <Image
                source={GIFT_ICON}
                style={[styles.gift, styles.giftOpening]}
                resizeMode="contain"
              />
              <ActivityIndicator
                style={StyleSheet.absoluteFill}
                color="#FFEA9E"
                accessibilityLabel={t('secret_box.opening')}
              />
            </View>
            <Text style={styles.openingLabel}>{t('secret_box.opening')}</Text>
          </View>
        ) : (
          <Image source={GIFT_ICON} style={styles.gift} resizeMode="contain" />
        )}
      </TouchableOpacity>

      <View style={styles.countRow}>
        <Text style={styles.countLabel}>{t('secret_box.unopened_label')}</Text>
        <Text style={styles.countValue}>
          {String(unopened).padStart(2, '0')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#FFEA9E',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  // Box "podium" card — gold-glow border, dark fill, large gift icon
  box: {
    width: 280,
    height: 280,
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,234,158,0.4)',
    backgroundColor: '#0A0A0A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FFEA9E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  boxDisabled: {
    opacity: 0.4,
  },
  gift: {
    width: 120,
    height: 120,
    tintColor: '#FFEA9E',
  },
  // Opening transition — gift dimmed behind the spinner + label
  opening: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  // Sized wrapper so the absoluteFill spinner centers over the dimmed gift
  openingGiftWrap: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftOpening: {
    opacity: 0.35,
  },
  openingLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFEA9E',
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  countLabel: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#8A949B',
  },
  countValue: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFEA9E',
  },
});
