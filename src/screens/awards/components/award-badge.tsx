import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

// Gold ring badge background (shared by every award).
const AWARD_RING_BG = require('../../../assets/home/award-ring-bg.png');
// Per-award name plate (stylized award name) overlaid on the ring.
const AWARD_NAME_PLATES: Record<string, ReturnType<typeof require>> = {
  top_talent: require('../../../assets/home/figma/award-name-top-talent.png'),
  top_project: require('../../../assets/home/figma/award-name-top-project.png'),
  top_project_leader: require('../../../assets/home/figma/award-name-top-project-leader.png'),
  best_manager: require('../../../assets/home/figma/award-name-best-manager.png'),
  signature_2025_creator: require('../../../assets/home/figma/award-name-signature-2025-creator.png'),
  mvp: require('../../../assets/home/figma/award-name-mvp.png'),
};

interface AwardBadgeProps {
  /** image_key from the award row (e.g. 'top_talent'); null → text fallback. */
  imageKey: string | null;
  /** Award name — used for the text fallback + accessibility. */
  name: string;
  /** Square side length in dp (design detail badge mm_media_Picture-Award = 160). */
  size: number;
}

/**
 * Award badge — gold ring (square, thin #FFEA9E border + gold #FAE287 glow) with
 * the award name plate centered. Node mm_media_Picture-Award (6885:10293):
 * 160×160, border 0.455px #FFEA9E, radius ~7.1%, box-shadow gold glow.
 * Outer view carries the glow (no clip); inner view clips the ring to the radius.
 * Falls back to centered text when no name-plate asset exists (TC_FUN_004 /
 * TC_GUI_007: null image_url → placeholder, no crash).
 */
export function AwardBadge({
  imageKey,
  name,
  size,
}: AwardBadgeProps): React.JSX.Element {
  const namePlate = imageKey ? AWARD_NAME_PLATES[imageKey] : undefined;
  // Design: name plate ~65.6% of the badge wide. Height is generous (resizeMode
  // 'contain' preserves each wordmark's aspect) so both 1- and 2-line wordmarks
  // render undistorted.
  const plateWidth = size * 0.656;
  const plateHeight = size * 0.3;
  // Design radius 11.429 / 160 ≈ 7.14%.
  const radius = size * 0.0714;

  return (
    <View
      style={[styles.glow, { width: size, height: size, borderRadius: radius }]}
      testID="award-badge-container">
      <View
        style={[styles.badge, { width: size, height: size, borderRadius: radius }]}>
        <Image
          source={AWARD_RING_BG}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityLabel={name}
          testID="award-badge-ring"
        />
        {namePlate ? (
          <Image
            source={namePlate}
            style={{ width: plateWidth, height: plateHeight }}
            resizeMode="contain"
            testID="award-badge-image"
          />
        ) : (
          <Text style={styles.nameFallback} numberOfLines={2}>
            {name.toUpperCase()}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Gold glow (box-shadow 0 0 2.857 #FAE287) — on the outer view so it isn't clipped.
  glow: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FAE287',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 5,
    elevation: 6,
  },
  // Ring square — thin solid gold border, clips the ring image to the radius.
  badge: {
    borderWidth: 1,
    borderColor: '#FFEA9E',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameFallback: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 20,
    color: '#FFEA9E',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
});
