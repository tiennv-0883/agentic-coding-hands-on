import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

const FONT = 'Montserrat';

interface SecretBoxRewardProps {
  reward: string;
  remaining: number;
  onOpenAnother: () => void;
}

/**
 * Reward reveal (Standby) — node 6885:9577. Congrats text + a physical-product
 * card (placeholder gold card with the reward name; real product artwork is
 * hand-exported later) + the reward name + an "open another" CTA when boxes
 * remain. Shown by SecretBoxScreen once a box has been opened.
 */
export function SecretBoxReward({
  reward,
  remaining,
  onOpenAnother,
}: SecretBoxRewardProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container} testID="secret-box-reward">
      <Text style={styles.congrats}>{t('secret_box.reward_congrats')}</Text>

      {/* Product card — placeholder gold card with the reward name centered */}
      <View style={styles.card}>
        <Text style={styles.cardReward}>{reward}</Text>
      </View>

      <Text style={styles.rewardName}>{reward}</Text>

      {remaining > 0 ? (
        <TouchableOpacity
          style={styles.againButton}
          onPress={onOpenAnother}
          accessibilityRole="button"
          accessibilityLabel={`${t('secret_box.open_another')} (${remaining})`}>
          <Text style={styles.againLabel}>
            {t('secret_box.open_another')} ({remaining})
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },
  congrats: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#FFEA9E',
    textAlign: 'center',
  },
  card: {
    width: 280,
    height: 280,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,234,158,0.5)',
    backgroundColor: '#1A1505',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    shadowColor: '#FFEA9E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  cardReward: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: '#FFEA9E',
    textAlign: 'center',
  },
  rewardName: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  againButton: {
    height: 44,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#998C5F',
    backgroundColor: 'rgba(255,234,158,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  againLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFFFFF',
  },
});
