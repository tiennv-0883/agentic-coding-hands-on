import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Video from 'react-native-video';
import { useTranslation } from '../../../i18n/i18n-context';
import { prizeForResult } from '../prize-assets';
import type { PrizeKind } from '../../../data/use-open-secret-box';

const FONT = 'Montserrat';
// Reveal background — looping "standby" glow animation (node mm_media_img /
// "Trạng thái chờ", 6885:9618).
const WAIT_VIDEO = require('../../../assets/box/wait-status.mp4');

interface SecretBoxRewardProps {
  /** Won prize kind ('gift' | 'badge'); defaults to a gift if absent. */
  prizeKind?: PrizeKind;
  /** Awarded badge name (only when prizeKind === 'badge'). */
  reward: string | null;
  /** Fired when the wait-status video has decoded its first frame — the parent
   *  waits for this before fading the reward in (so it never shows a black,
   *  not-yet-painted video surface). */
  onReady?: () => void;
}

/**
 * Reward reveal — node 6885:9577 ([iOS] Standby sau khi đã bấm).
 * A randomly-revealed prize image sits ON TOP of the looping wait-status video
 * filling the box. 6 prizes are physical items; the "badge" slot shows the
 * Profile icon the RPC awarded. The random pick is display-only (`prize-assets`).
 */
export function SecretBoxReward({
  prizeKind,
  reward,
  onReady,
}: SecretBoxRewardProps): React.JSX.Element {
  const { t } = useTranslation();
  // Resolve the prize once per reveal (stable across re-renders). Server decides
  // gift vs badge; the specific gift image is a cosmetic client pick.
  const [prize] = useState(() => prizeForResult(prizeKind ?? 'gift', reward));

  // The screen crossfades the whole reward in; here we only float the prize in
  // (fade + slight scale) so it appears gently after the wait video settles.
  const prizeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(prizeAnim, {
      toValue: 1,
      duration: 500,
      delay: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [prizeAnim]);

  const prizeStyle = {
    opacity: prizeAnim,
    transform: [
      {
        scale: prizeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.8, 1],
        }),
      },
    ],
  };

  return (
    <View style={styles.container} testID="secret-box-reward">
      {/* Fixed-height header zone — keeps the box at the SAME distance from the
          top as the open-box screen (identical total layout height). */}
      <View style={styles.headerZone}>
        <Text style={styles.congrats}>{t('secret_box.reward_congrats')}</Text>
      </View>

      {/* Reveal box: wait-status video (bottom) + prize image (fades in on top).
          Not interactive — opening another box is only via the Back button. */}
      <View style={styles.box} accessibilityLabel={prize.label}>
        <Video
          testID="reward-video"
          source={WAIT_VIDEO}
          style={[StyleSheet.absoluteFill, styles.video]}
          resizeMode="cover"
          repeat
          muted
          // Signal the parent the moment the first frame is decoded (onLoad is a
          // fallback for platforms that don't emit onReadyForDisplay).
          onReadyForDisplay={onReady}
          onLoad={onReady}
          playInBackground={false}
          disableFocus
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        {prize.kind === 'badge' ? (
          // Badge: a glowing circular icon floating in the upper area of the box
          // (design Ellipse 70, 6885:9619 — gold glow, ~25% from top, centered).
          <View style={styles.badgeLayer} pointerEvents="none">
            <Animated.Image
              testID="reward-prize"
              source={prize.image}
              style={[styles.prizeBadge, prizeStyle]}
              resizeMode="cover"
              accessibilityLabel={prize.label}
            />
          </View>
        ) : (
          // Physical prize: fills the whole box.
          <Animated.Image
            testID="reward-prize"
            source={prize.image}
            style={[styles.prizeFull, prizeStyle]}
            resizeMode="contain"
            accessibilityLabel={prize.label}
          />
        )}
      </View>

      {/* Fixed-height footer zone — divider + the PRIZE NAME (design mms_Title
          6885:9665), not a button. */}
      <View style={styles.footerZone}>
        <View style={styles.divider} />
        <Text style={styles.prizeName} testID="reward-name">
          {prize.label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
    width: '100%',
  },
  // Same fixed zones as the open-box screen → identical box position.
  headerZone: {
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  footerZone: {
    height: 72,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
  },
  congrats: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#FFEA9E',
    textAlign: 'center',
  },
  // Square box (same treatment as the open-box screen): video fills it,
  // prize image centered on top.
  box: {
    width: 280,
    height: 280,
    borderRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
    // NOTE: no `overflow: 'hidden'` — the video/physical prize are exactly
    // box-sized (no real overflow), and clipping here would swallow the badge's
    // gold glow shadow on iOS.
    backgroundColor: '#00070C',
  },
  video: {
    pointerEvents: 'none',
  },
  // Badge layer — positions the icon in the upper area of the box (design
  // Ellipse 70 sits ~25% from the top, horizontally centered).
  badgeLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 26,
  },
  // Badge icon — circular with a gold glow (design Ellipse 70 6885:9619:
  // 106px scaled to the 280 box ≈ 90px, box-shadow gold).
  prizeBadge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    shadowColor: '#FFEA9E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 12,
  },
  // Physical prize — fills the whole box (full-size artwork).
  prizeFull: {
    width: '100%',
    height: '100%',
  },
  // Full-width hairline above the name (matches the open-box screen / design
  // Rectangle 18).
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#2E3940',
  },
  // Prize name — design text 6885:9666: Montserrat 400 14px, ls 0.25, gold.
  prizeName: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.25,
    color: '#FFEA9E',
    textAlign: 'center',
  },
});
