import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Full hero background */}
      <Image
        source={require('../../../assets/home/hero-bg.png')}
        style={styles.heroBg}
        resizeMode="stretch"
        accessibilityElementsHidden
      />

      {/* paddingTop keeps the original content position: safe-area + header
          height (~60) + the design's 40px hero top gap. The hero-bg itself
          extends up to y=0 behind the floating header. */}
      <View style={[styles.content, { paddingTop: insets.top + 100 }]}>
        {/* ROOT FURTHER wordmark — node 6885:8984: 247x109 */}
        <Image
          source={require('../../../assets/login/root-further.png')}
          style={styles.rootFurther}
          resizeMode="contain"
          accessibilityLabel="Root Further"
        />

        {/* Countdown section: coming soon label + digit blocks (node 6885:8986, gap 8) */}
        <View style={styles.countdownTimeSection}>
          {/* Coming soon / Event ended status — node 6885:8987 */}
          {countdown.ended ? (
            <Text style={styles.eventEndedText}>{t('home.hero.event_ended')}</Text>
          ) : (
            <Text style={styles.comingSoonText}>{t('home.hero.coming_soon')}</Text>
          )}

          {/* Countdown blocks — node 6885:8988: row, gap 16 */}
          <View style={styles.countdownRow}>
            <CountdownBlock value={countdown.days} label={t('home.hero.days')} />
            <CountdownBlock value={countdown.hours} label={t('home.hero.hours')} />
            <CountdownBlock value={countdown.minutes} label={t('home.hero.minutes')} />
          </View>
        </View>

        {/* Event details — node 6885:9016: column, gap 8 */}
        <View style={styles.details}>
          {/* Time — node 6885:9017: row gap8, label 14/300 white + value 18/400 cream */}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('home.hero.time_label')}</Text>
            <Text style={styles.detailValue}>{t('home.hero.time_value')}</Text>
          </View>
          {/* Venue — node 6885:9020 */}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('home.hero.venue_label')}</Text>
            <Text style={styles.detailValue}>{t('home.hero.venue_value')}</Text>
          </View>
          {/* Livestream: fontSize 14, fontWeight 400, lineHeight 20 */}
          <Text style={styles.detailTextFull}>{t('home.hero.livestream')}</Text>
        </View>

        {/* ABOUT buttons — node 6885:9025: row, gap 16 */}
        <View style={styles.buttons}>
          {/* ABOUT AWARD — node 6885:9026: filled gold, dark text */}
          <TouchableOpacity
            style={styles.aboutButton}
            onPress={onAboutAward}
            accessibilityRole="button"
            accessibilityLabel="About Award">
            <Text style={styles.aboutButtonTextDark}>{t('home.hero.about_award')}</Text>
            <Image
              source={require('../../../assets/home/mm_media_icon.png')}
              style={styles.arrowIconDark}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* ABOUT KUDOS — node 6885:9027: outlined/cream bg, white text */}
          <TouchableOpacity
            style={styles.aboutButtonOutlined}
            onPress={onAboutKudos}
            accessibilityRole="button"
            accessibilityLabel="About Kudos">
            <Text style={styles.aboutButtonTextLight}>{t('home.hero.about_kudos')}</Text>
            <Image
              source={require('../../../assets/home/mm_media_icon.png')}
              style={styles.arrowIconLight}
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
  container: { position: 'relative', minHeight: 453 },
  heroBg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '130%' },
  // node 6885:8983: column gap 32, paddingHorizontal 20, NO bottom padding
  // (the 40px gap to the theme note is owned by ThemeDescription.paddingTop)
  content: { paddingHorizontal: 20, gap: 32 },
  // node 6885:8984: 247×109
  rootFurther: { width: 247, height: 109, alignSelf: 'flex-start' },
  // node 6885:8986: column gap 8
  countdownTimeSection: { gap: 8 },
  // node 6885:8987: 14/300/20/0.25 white
  comingSoonText: {
    fontFamily: FONT_FAMILY, fontWeight: '300', fontSize: 14,
    color: '#FFFFFF', lineHeight: 20, letterSpacing: 0.25,
  },
  eventEndedText: {
    fontFamily: FONT_FAMILY, fontWeight: '400', fontSize: 14,
    color: '#FFEA9E', lineHeight: 20, letterSpacing: 0.25,
  },
  // node 6885:8988: row gap 16
  countdownRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  // node 6885:9016: column gap 8
  details: { gap: 8 },
  // node 6885:9017/9020: row, gap 8, label + value on a shared baseline
  detailRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  // node 6885:9018/9021 label: Montserrat 300 14, white
  detailLabel: {
    fontFamily: FONT_FAMILY, fontWeight: '300', fontSize: 14,
    color: '#FFFFFF', lineHeight: 24, letterSpacing: 0.25,
  },
  // node 6885:9019/9022 value: Montserrat 400 18, cream #FFEA9E
  detailValue: {
    fontFamily: FONT_FAMILY, fontWeight: '400', fontSize: 18,
    color: '#FFEA9E', lineHeight: 24, letterSpacing: 0.25,
  },
  // 14/400/20/0.25 white (livestream)
  detailTextFull: {
    fontFamily: FONT_FAMILY, fontWeight: '400', fontSize: 14,
    color: '#FFFFFF', lineHeight: 20, letterSpacing: 0.25,
  },
  // node 6885:9025: row gap 16
  buttons: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  // node 6885:9026: 160×40 filled gold, borderRadius 4, gap 8, padding 12
  aboutButton: {
    flex: 1,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    height: 40, paddingHorizontal: 12,
    borderRadius: 4, gap: 8, backgroundColor: 'rgba(255,234,158,1)',
  },
  // label: 14/500/20 dark
  aboutButtonTextDark: {
    fontFamily: FONT_FAMILY, fontWeight: '500', fontSize: 14,
    color: '#00101A', lineHeight: 20, letterSpacing: 0,
  },
  // node 6885:9027: 159×40 outlined (#998C5F), bg rgba(255,234,158,0.10)
  aboutButtonOutlined: {
    flex: 1,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    height: 40, paddingHorizontal: 10,
    borderRadius: 4, gap: 8,
    backgroundColor: 'rgba(255,234,158,0.10)', borderWidth: 1, borderColor: '#998C5F',
  },
  // label: 14/500/20 white
  aboutButtonTextLight: {
    fontFamily: FONT_FAMILY, fontWeight: '500', fontSize: 14,
    color: '#FFFFFF', lineHeight: 20, letterSpacing: 0,
  },
  arrowIconDark: { width: 24, height: 24, tintColor: '#00101A' },
  arrowIconLight: { width: 24, height: 24, tintColor: '#FFFFFF' },
});
