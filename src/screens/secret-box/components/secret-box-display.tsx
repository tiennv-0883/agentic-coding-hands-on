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
// Placeholder gift graphic — the rich box/reward artwork is not exported from
// MoMorph yet; hand-export later.
const GIFT_ICON = require('../../../assets/kudos/ic-gift.png');

interface SecretBoxDisplayProps {
  unopened: number;
  isOpening: boolean;
  /** Last revealed reward name — when set, the box shows the in-place reveal. */
  reward: string | null;
  onOpen: () => void;
}

/**
 * Secret Box main screen body — node 6885:9402 / Standby 6885:9577.
 * Title + subtitle + a tappable box area + the unopened count. The box area has
 * three in-place states:
 *   idle     — closed gift (tap to open)
 *   opening  — dimmed gift + spinner + "Đang mở…" ("action bấm mở")
 *   revealed — opened box + the won reward badge floating (Standby)
 * The box stays tappable to open the next box while any remain.
 */
export function SecretBoxDisplay({
  unopened,
  isOpening,
  reward,
  onOpen,
}: SecretBoxDisplayProps): React.JSX.Element {
  const { t } = useTranslation();
  const disabled = unopened === 0 || isOpening;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('secret_box.title')}</Text>
      <Text style={styles.subtitle}>
        {unopened === 0 && !reward
          ? t('secret_box.empty')
          : t('secret_box.subtitle')}
      </Text>

      <TouchableOpacity
        style={[styles.box, unopened === 0 && !reward && styles.boxDisabled]}
        onPress={onOpen}
        disabled={disabled}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={t('secret_box.subtitle')}>
        {isOpening ? (
          // Opening transition ("action bấm mở")
          <View style={styles.openingGiftWrap}>
            <Image
              source={GIFT_ICON}
              style={[styles.gift, styles.giftDim]}
              resizeMode="contain"
            />
            <ActivityIndicator
              style={StyleSheet.absoluteFill}
              color="#FFEA9E"
              accessibilityLabel={t('secret_box.opening')}
            />
          </View>
        ) : reward ? (
          // In-place reveal (Standby): reward badge floats above the opened box
          <View style={styles.revealed}>
            <View style={styles.rewardBadge}>
              <Text style={styles.rewardBadgeText} numberOfLines={3}>
                {reward}
              </Text>
            </View>
            <Image
              source={GIFT_ICON}
              style={[styles.gift, styles.giftOpened]}
              resizeMode="contain"
            />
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
  // Opening transition — sized wrapper centers the absolute spinner over the gift
  openingGiftWrap: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftDim: {
    opacity: 0.35,
  },
  // Revealed (Standby) — reward badge above the opened gift
  revealed: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  giftOpened: {
    width: 96,
    height: 96,
    opacity: 0.6,
  },
  rewardBadge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#FFEA9E',
    backgroundColor: 'rgba(255,234,158,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    shadowColor: '#FFEA9E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 18,
    elevation: 10,
  },
  rewardBadgeText: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: '#FFEA9E',
    textAlign: 'center',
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
