/**
 * Secret Box screen — node 6885:9402 ([iOS] Open secret box).
 * Tap the box to open one → the server assigns a random reward → the reward is
 * revealed. Decrements the unopened count (personal stats). Layout: kv-bg
 * ImageBackground + back header + centered box / reward content.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { useTranslation } from '../../i18n/i18n-context';
import { SecretBoxDisplay } from './components/secret-box-display';
import { SecretBoxReward } from './components/secret-box-reward';
import { useSecretBoxScreen } from './use-secret-box-screen';

const FONT = 'Montserrat';

export function SecretBoxScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const {
    unopened,
    isOpening,
    opened,
    prizeKind,
    reward,
    onOpen,
    onOpeningEnd,
    onBack,
  } = useSecretBoxScreen();

  // Smooth open→reward handoff. The reward mounts hidden (opacity 0) and its
  // wait-status video starts decoding immediately; we only run the SEQUENCED
  // transition (display fades OUT, then reward fades IN) once that video has a
  // real frame (`onReady`) — so the reward never reveals a black, not-yet-
  // painted video surface. The display holds the open-video's last frame
  // (`frozen`) until then. A safety timeout proceeds if onReady never fires.
  // Every open yields a prize (gift or badge) → reveal whenever opened.
  const isRevealed = opened;
  const displayOpacity = useRef(new Animated.Value(1)).current;
  const rewardOpacity = useRef(new Animated.Value(0)).current;
  const [rewardMounted, setRewardMounted] = useState(false);
  const [rewardReady, setRewardReady] = useState(false);

  // Mount/reset the reward overlay as soon as a reward is revealed.
  useEffect(() => {
    if (isRevealed) {
      setRewardReady(false);
      setRewardMounted(true);
      displayOpacity.setValue(1);
      rewardOpacity.setValue(0);
    }
  }, [isRevealed, displayOpacity, rewardOpacity]);

  // Safety net: if the video never signals readiness, proceed anyway.
  useEffect(() => {
    if (isRevealed && rewardMounted && !rewardReady) {
      const id = setTimeout(() => setRewardReady(true), 700);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [isRevealed, rewardMounted, rewardReady]);

  // Once the reward's video frame is ready → fade display out, then reward in.
  useEffect(() => {
    if (isRevealed && rewardMounted && rewardReady) {
      Animated.sequence([
        Animated.timing(displayOpacity, {
          toValue: 0,
          duration: 260,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(rewardOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isRevealed, rewardMounted, rewardReady, displayOpacity, rewardOpacity]);

  // Reverse + unmount when leaving the reveal (e.g. "open another").
  useEffect(() => {
    if (!isRevealed && rewardMounted) {
      Animated.sequence([
        Animated.timing(rewardOpacity, {
          toValue: 0,
          duration: 200,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(displayOpacity, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setRewardMounted(false);
          setRewardReady(false);
        }
      });
    }
  }, [isRevealed, rewardMounted, displayOpacity, rewardOpacity]);

  return (
    <ImageBackground
      source={require('../../assets/kudos/kv-bg.png')}
      style={styles.root}
      resizeMode="cover">
      {/* Header — back chevron + "Secret Box" */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.chevron}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('secret_box.header')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Display + reward overlap and crossfade (no hard swap → no black blink). */}
        <View style={styles.stack}>
          <Animated.View
            style={{ opacity: displayOpacity }}
            pointerEvents={rewardMounted ? 'none' : 'auto'}>
            <SecretBoxDisplay
              unopened={unopened}
              isOpening={isOpening}
              onOpen={onOpen}
              onOpeningEnd={onOpeningEnd}
              active={isFocused && !rewardMounted}
              // Hold the open-video's last frame while fading out (don't snap
              // back to the closed-box loop).
              frozen={rewardMounted}
            />
          </Animated.View>

          {rewardMounted ? (
            <Animated.View
              style={[StyleSheet.absoluteFill, styles.overlay, { opacity: rewardOpacity }]}>
              <SecretBoxReward
                prizeKind={prizeKind}
                reward={reward}
                onReady={() => setRewardReady(true)}
              />
            </Animated.View>
          ) : null}
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#00101A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backButton: {
    width: 32,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  chevron: {
    fontFamily: FONT,
    fontSize: 28,
    lineHeight: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  headerTitle: {
    flex: 1,
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  // Relative wrapper so the reward overlay can absolute-fill the display's box.
  stack: {
    width: '100%',
  },
  // Center the reward overlay over the display (both are the same height).
  overlay: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
