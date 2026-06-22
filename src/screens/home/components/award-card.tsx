import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Award } from '../../../data/types';
import { useTranslation } from '../../../i18n/i18n-context';

/** Map image_key values to bundled PNG assets. */
const AWARD_IMAGES: Record<string, ReturnType<typeof require>> = {
  top_talent: require('../../../assets/home/award-top-talent.png'),
};
const AWARD_RING_BG = require('../../../assets/home/award-ring-bg.png');

interface AwardCardProps {
  award: Award;
  onDetailPress: (awardId: string) => void;
}

/**
 * Single award card — 160x160 circular badge image, name, truncated description,
 * "Chi tiết" link.
 * TC_FUN_005: awards horizontal scroll (parent)
 * TC_FUN_004: award Chi tiết → AwardDetail
 */
export function AwardCard({
  award,
  onDetailPress,
}: AwardCardProps): React.JSX.Element {
  const { t } = useTranslation();

  const imageSource =
    award.image_key && AWARD_IMAGES[award.image_key]
      ? AWARD_IMAGES[award.image_key]
      : AWARD_RING_BG;

  return (
    <View style={styles.card}>
      <Image
        source={imageSource}
        style={styles.awardImage}
        resizeMode="contain"
        accessibilityLabel={award.name}
      />
      <Text style={styles.name} numberOfLines={2}>
        {award.name}
      </Text>
      {award.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {award.description}
        </Text>
      ) : null}
      <TouchableOpacity
        style={styles.detailButton}
        onPress={() => onDetailPress(award.id)}
        accessibilityRole="button"
        accessibilityLabel={`${t('home.awards.detail')} ${award.name}`}>
        <Text style={styles.detailText}>{t('home.awards.detail')}</Text>
        <Image
          source={require('../../../assets/home/mm_media_icon.png')}
          style={styles.arrowIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
}

const FONT_FAMILY = 'Montserrat';

const styles = StyleSheet.create({
  card: {
    width: 160,
    backgroundColor: 'rgba(255,234,158,0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(153,140,95,0.4)',
    padding: 12,
    alignItems: 'center',
    gap: 8,
  },
  awardImage: {
    width: 120,
    height: 120,
  },
  name: {
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    fontSize: 13,
    color: '#FFEA9E',
    textAlign: 'center',
  },
  description: {
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    lineHeight: 16,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  detailText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 12,
    color: '#FFEA9E',
  },
  arrowIcon: {
    width: 12,
    height: 12,
    tintColor: '#FFEA9E',
  },
});
