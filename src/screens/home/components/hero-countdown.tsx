import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { CountdownResult } from '../../../features/countdown/get-countdown';
import { CountdownBlock } from './countdown-block';
import { useTranslation } from '../../../i18n/i18n-context';

interface HeroCountdownProps {
  countdown: CountdownResult;
  onAboutAward: () => void;
  onAboutKudos: () => void;
}

/**
 * Hero section: ROOT FURTHER graphic + countdown + event info + ABOUT buttons.
 * TC_FUN_001: countdown ticks every second
 * TC_FUN_002: "Coming soon" hidden + "Event Ended" shown when ended
 * TC_FUN_008: ABOUT AWARD → AwardsOverview
 * TC_FUN_009: ABOUT KUDOS → KudosOverview
 */
export function HeroCountdown({
  countdown,
  onAboutAward,
  onAboutKudos,
}: HeroCountdownProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Full hero background */}
      <Image
        source={require('../../../assets/home/hero-bg.png')}
        style={styles.heroBg}
        resizeMode="cover"
        accessibilityElementsHidden
      />

      <View style={styles.content}>
        {/* ROOT FURTHER wordmark */}
        <Image
          source={require('../../../assets/login/root-further.png')}
          style={styles.rootFurther}
          resizeMode="contain"
          accessibilityLabel="Root Further"
        />

        {/* Coming soon / Event ended status */}
        {countdown.ended ? (
          <Text style={styles.eventEndedText}>{t('home.hero.event_ended')}</Text>
        ) : (
          <Text style={styles.comingSoonText}>{t('home.hero.coming_soon')}</Text>
        )}

        {/* Countdown blocks — always rendered (shows 00 when ended) */}
        <View style={styles.countdownRow}>
          <CountdownBlock value={countdown.days} label={t('home.hero.days')} />
          <View style={styles.separator} />
          <CountdownBlock value={countdown.hours} label={t('home.hero.hours')} />
          <View style={styles.separator} />
          <CountdownBlock value={countdown.minutes} label={t('home.hero.minutes')} />
        </View>

        {/* Event details */}
        <View style={styles.details}>
          <Text style={styles.detailText}>{t('home.hero.time')}</Text>
          <Text style={styles.detailText}>{t('home.hero.venue')}</Text>
          <Text style={styles.detailText}>{t('home.hero.livestream')}</Text>
        </View>

        {/* ABOUT buttons */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.aboutButton}
            onPress={onAboutAward}
            accessibilityRole="button"
            accessibilityLabel="About Award">
            <Text style={styles.aboutButtonText}>{t('home.hero.about_award')}</Text>
            <Image
              source={require('../../../assets/home/mm_media_icon.png')}
              style={styles.arrowIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.aboutButton, styles.aboutButtonFilled]}
            onPress={onAboutKudos}
            accessibilityRole="button"
            accessibilityLabel="About Kudos">
            <Text style={styles.aboutButtonText}>{t('home.hero.about_kudos')}</Text>
            <Image
              source={require('../../../assets/home/mm_media_icon.png')}
              style={styles.arrowIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const FONT_FAMILY = 'Montserrat';

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    minHeight: 420,
  },
  heroBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 32,
    gap: 16,
  },
  rootFurther: {
    width: 247,
    height: 109,
    alignSelf: 'flex-start',
  },
  comingSoonText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  eventEndedText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    fontSize: 14,
    color: '#FFEA9E',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  separator: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(153,140,95,0.5)',
    marginHorizontal: 4,
  },
  details: {
    gap: 4,
  },
  detailText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 18,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  aboutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFEA9E',
    gap: 6,
  },
  aboutButtonFilled: {
    backgroundColor: 'rgba(255,234,158,0.12)',
  },
  aboutButtonText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    fontSize: 12,
    color: '#FFEA9E',
    letterSpacing: 1,
  },
  arrowIcon: {
    width: 14,
    height: 14,
    tintColor: '#FFEA9E',
  },
});
