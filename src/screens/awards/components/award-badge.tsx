import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

// Gold ring badge background (shared by every award).
const AWARD_RING_BG = require('../../../assets/home/award-ring-bg.png');
// Per-award name plate (stylized award name) overlaid on the ring.
const AWARD_NAME_PLATES: Record<string, ReturnType<typeof require>> = {
  top_talent: require('../../../assets/home/figma/award-name-top-talent.png'),
  top_project: require('../../../assets/home/figma/award-name-top-project.png'),
};

interface AwardBadgeProps {
  /** image_key from the award row (e.g. 'top_talent'); null → text fallback. */
  imageKey: string | null;
  /** Award name — used for the text fallback + accessibility. */
  name: string;
  /** Square side length in dp (design detail uses 240). */
  size: number;
}

/**
 * Award badge — gold ring (square, glow border) + the award name plate centered.
 * Detail-screen version of the Home AwardCard badge (node mms_2.3_award /
 * 6885:10293). Falls back to centered text when no name-plate asset exists
 * (TC_FUN_004 / TC_GUI_007: null image_url → placeholder, no crash).
 */
export function AwardBadge({
  imageKey,
  name,
  size,
}: AwardBadgeProps): React.JSX.Element {
  const namePlate = imageKey ? AWARD_NAME_PLATES[imageKey] : undefined;
  const plateWidth = size * 0.74;

  return (
    <View
      style={[styles.badge, { width: size, height: size }]}
      testID="award-badge-container">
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
          style={{ width: plateWidth, height: plateWidth * 0.17 }}
          resizeMode="contain"
          testID="award-badge-image"
        />
      ) : (
        <Text style={styles.nameFallback} numberOfLines={2}>
          {name.toUpperCase()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Gold-glow square — radius 16, border #FFEA9E (30% alpha glow), centered content
  badge: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,234,158,0.3)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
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
