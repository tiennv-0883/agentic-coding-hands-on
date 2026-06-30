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

// Gold ring badge background (shared by every award).
const AWARD_RING_BG = require('../../../assets/home/award-ring-bg.png');
// Per-award name plate overlaid on the ring (the stylized award name text).
const AWARD_NAME_PLATES: Record<string, ReturnType<typeof require>> = {
  top_talent: require('../../../assets/home/figma/award-name-top-talent.png'),
  top_project: require('../../../assets/home/figma/award-name-top-project.png'),
  top_project_leader: require('../../../assets/home/figma/award-name-top-project-leader.png'),
  best_manager: require('../../../assets/home/figma/award-name-best-manager.png'),
  signature_2025_creator: require('../../../assets/home/figma/award-name-signature-2025-creator.png'),
  mvp: require('../../../assets/home/figma/award-name-mvp.png'),
};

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

  const namePlate = award.image_key
    ? AWARD_NAME_PLATES[award.image_key]
    : undefined;

  return (
    <View style={styles.card}>
      {/* Award badge: gold ring (160x160) + the award name overlaid in the center
          (node I6885:9033;72:2115). Name plate image when available, else text. */}
      <View style={styles.awardImage}>
        <Image
          source={AWARD_RING_BG}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityLabel={award.name}
        />
        {namePlate ? (
          <Image
            source={namePlate}
            style={styles.namePlate}
            resizeMode="contain"
          />
        ) : (
          <Text style={styles.nameFallback} numberOfLines={2}>
            {award.name.toUpperCase()}
          </Text>
        )}
      </View>
      {/* Text frame: name + description — node I6885:9033;72:2049 */}
      <View style={styles.textFrame}>
        <Text style={styles.name} numberOfLines={2}>
          {award.name}
        </Text>
        {award.description ? (
          <Text style={styles.description} numberOfLines={3}>
            {award.description}
          </Text>
        ) : null}
      </View>
      {/* Chi tiết button — node I6885:9033;72:2052 */}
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
  // Node 6885:9033: width 160, height 298, gap 12, column, no border/bg in container
  // Card is just a column container — image 160x160 + text frame + button
  card: {
    width: 160,
    gap: 12,
    alignItems: 'flex-start',
  },
  // Node I6885:9033;72:2115: 160x160, box-shadow gold glow, mix-blend-mode screen
  // Rounded corners: 11.429px → ~11
  awardImage: {
    width: 160,
    height: 160,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#FFEA9E',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Award name plate centered on the ring (~118 wide, aspect preserved)
  namePlate: {
    width: 118,
    height: 20,
  },
  // Text fallback when no name-plate asset exists for the award
  nameFallback: {
    fontFamily: FONT_FAMILY,
    fontWeight: '700',
    fontSize: 16,
    color: '#FFEA9E',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  // Node I6885:9033;72:2049 Frame 490: width 160, height 82, gap 2, column
  textFrame: {
    width: 160,
    gap: 2,
  },
  // Node I6885:9033;72:2050 name: fontSize 14, fontWeight 500, lineHeight 20, letterSpacing 0
  // backgroundColor rgba(255,234,158,1) → color cream
  name: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFEA9E',
    lineHeight: 20,
    letterSpacing: 0,
  },
  // Node I6885:9033;72:2051 desc: fontSize 14, fontWeight 300, lineHeight 20, letterSpacing 0.25
  // backgroundColor rgba(255,255,255,1) → color white
  description: {
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
    letterSpacing: 0.25,
  },
  // Node I6885:9033;72:2052 button: width 84, height 32, padding 10 0, row, gap 8, center
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  // Node I6885:9033;72:2052;72:2029 label: fontSize 14, fontWeight 500, lineHeight 20, color white
  detailText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
    letterSpacing: 0,
  },
  // Arrow icon: 24x24 per node I6885:9033;72:2052;72:2030
  arrowIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
});
