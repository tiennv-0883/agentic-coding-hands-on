import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Video from 'react-native-video';
import { useTranslation } from '../../../i18n/i18n-context';

// Hand off to the reward screen at this fraction of the open clip (don't wait
// for the full 100%, so the transition starts while the animation settles).
const OPEN_HANDOFF_RATIO = 0.9;

const FONT = 'Montserrat';
// Closed-box loop (idle, node 6885:9443) + open animation played on tap
// (action bấm mở, node 6885:9572). Both muted videos filling the box.
const BOX_VIDEO = require('../../../assets/box/box-not-open.mp4');
const OPEN_VIDEO = require('../../../assets/box/box-click-open.mp4');

interface SecretBoxDisplayProps {
  unopened: number;
  isOpening: boolean;
  onOpen: () => void;
  /** Fired when the open animation finishes (box-click-open `onEnd`) — the
   *  parent uses it to gate navigation to the reward screen. */
  onOpeningEnd?: () => void;
  /** When false, the looping video is paused (e.g. screen unfocused) to save
   *  battery/GPU. Defaults to true. */
  active?: boolean;
  /** Hold the open-video's last frame (instead of the idle loop) while the
   *  reward screen fades in over this one — keeps the handoff smooth. */
  frozen?: boolean;
}

/**
 * Secret Box main screen body — node 6885:9402.
 * Title + subtitle + a tappable box area + the unopened count. The box area has
 * two states:
 *   idle     — closed gift (tap to open)
 *   opening  — dimmed gift + spinner + "Đang mở…" ("action bấm mở")
 * On a successful open the screen swaps to the reward reveal (SecretBoxReward).
 */
export function SecretBoxDisplay({
  unopened,
  isOpening,
  onOpen,
  onOpeningEnd,
  active = true,
  frozen = false,
}: SecretBoxDisplayProps): React.JSX.Element {
  const { t } = useTranslation();
  const disabled = unopened === 0 || isOpening;
  // Show the open animation while opening AND while frozen (holding its last
  // frame during the reward fade-in).
  const showOpen = isOpening || frozen;

  // Fire the reward handoff once, at ~90% of the open clip (via onProgress),
  // with onEnd as a fallback. firedRef de-dupes; reset on each new open.
  const durationRef = useRef(0);
  const firedRef = useRef(false);

  useEffect(() => {
    if (isOpening) {
      firedRef.current = false;
      durationRef.current = 0;
    }
  }, [isOpening]);

  const fireHandoff = useCallback(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    onOpeningEnd?.();
  }, [onOpeningEnd]);

  const handleOpenLoad = useCallback((data: { duration?: number }) => {
    durationRef.current = data?.duration ?? 0;
  }, []);

  const handleOpenProgress = useCallback(
    (data: { currentTime: number }) => {
      const dur = durationRef.current;
      if (dur > 0 && data.currentTime >= dur * OPEN_HANDOFF_RATIO) {
        fireHandoff();
      }
    },
    [fireHandoff],
  );

  return (
    <View style={styles.container}>
      {/* Fixed-height header zone → the box below sits at a constant distance
          from the top regardless of the text (matches the reward screen). */}
      <View style={styles.headerZone}>
        <Text style={styles.title}>{t('secret_box.title')}</Text>
        <Text style={styles.subtitle}>
          {unopened === 0 ? t('secret_box.empty') : t('secret_box.subtitle')}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.box, unopened === 0 && styles.boxDisabled]}
        onPress={onOpen}
        disabled={disabled}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={
          isOpening ? t('secret_box.opening') : t('secret_box.subtitle')
        }>
        {/* Both videos are mounted and share the exact box frame (same style →
            identical size), so switching is a smooth opacity swap with NO
            remount/reload flash. The open clip is preloaded (paused at frame 0)
            and starts instantly on tap. pointerEvents in style (not as a prop)
            so taps reliably reach the TouchableOpacity on the New Architecture. */}
        {/* Idle closed-box loop — underneath; paused while opening. */}
        <Video
          testID="box-video-idle"
          source={BOX_VIDEO}
          style={[StyleSheet.absoluteFill, styles.video]}
          resizeMode="cover"
          repeat
          muted
          paused={!active || showOpen}
          playInBackground={false}
          disableFocus
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        {/* Open animation — on top; plays once on tap, holds its last frame
            while frozen, hidden otherwise. `onEnd` gates navigation. */}
        <Video
          testID="box-video-open"
          source={OPEN_VIDEO}
          style={[
            StyleSheet.absoluteFill,
            styles.video,
            !showOpen && styles.hidden,
          ]}
          resizeMode="cover"
          repeat={false}
          muted
          paused={!active || !showOpen}
          onLoad={handleOpenLoad}
          onProgress={handleOpenProgress}
          progressUpdateInterval={100}
          onEnd={fireHandoff}
          playInBackground={false}
          disableFocus
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      </TouchableOpacity>

      {/* Fixed-height footer zone (divider + count) so it never pushes the box. */}
      <View style={styles.footerZone}>
        <View style={styles.divider} />
        <View style={styles.countRow}>
          <Text style={styles.countLabel}>{t('secret_box.unopened_label')}</Text>
          <Text style={styles.countValue}>
            {String(unopened).padStart(2, '0')}
          </Text>
        </View>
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
  // Fixed header/footer zones keep the box at the SAME vertical position as the
  // reward screen (both layouts have identical total height → identical
  // centering). Box top is unaffected by the text length.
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
  // Square, borderless box — design node mms_Box image (6885:9441):
  // borderRadius 0, NO border / background / shadow. The video fills it.
  box: {
    width: 280,
    height: 280,
    borderRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  boxDisabled: {
    opacity: 0.4,
  },
  // Thin full-width line below the box — design Rectangle 18 (6885:9444):
  // 1px hairline, color #2E3940.
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#2E3940',
  },
  // Let taps fall through the video to the TouchableOpacity (New Arch-safe).
  video: {
    pointerEvents: 'none',
  },
  // Inactive (open) video kept mounted+preloaded but invisible.
  hidden: {
    opacity: 0,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
