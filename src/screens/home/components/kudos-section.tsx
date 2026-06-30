import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

interface KudosSectionProps {
  onKudosDetail: () => void;
  /**
   * Drop the section's own 20px horizontal padding when the parent already
   * provides it (e.g. the award-detail ScrollView), so it aligns flush at x=20
   * like the other sections instead of being inset by 40.
   */
  noHorizontalPadding?: boolean;
}

/**
 * Kudos section: header + banner image + "ĐIỂM MỚI" badge + description + Chi tiết button.
 * Feature-flag gating (isKudosEnabled) happens in home-screen.tsx before rendering this.
 * TC_FUN_011: Kudos shown when flag true / hidden when false (parent gate)
 * TC_FUN_010: banner fallback on image error
 * TC_FUN_015: Kudos Chi tiết → KudosDetail/KudosOverview
 */
export function KudosSection({
  onKudosDetail,
  noHorizontalPadding = false,
}: KudosSectionProps): React.JSX.Element {
  const { t } = useTranslation();
  const [bannerError, setBannerError] = useState(false);

  return (
    <View
      style={[
        styles.container,
        noHorizontalPadding && styles.noHorizontalPadding,
      ]}>

      {/* Section header */}
      <View style={styles.header}>
        <Text style={styles.sectionLabel}>{t('home.kudos.section_label')}</Text>
        {/* Divider between label and title — node I6885:9040;75:1885 (#2E3940) */}
        <View style={styles.headerLine} />
        <Text style={styles.sectionTitle}>{t('home.kudos.section_title')}</Text>
      </View>

      {/* Banner — composed image (dark bg + gold swoosh + Sun* S + KUDOS logo),
          node 6885:9041. Falls back to a dark slab with the wordmark on error. */}
      {bannerError ? (
        <View style={styles.bannerFallback}>
          <Image
            source={require('../../../assets/home/Kudos.png')}
            style={styles.kudosWordmark}
            resizeMode="contain"
            accessibilityLabel="Kudos"
          />
        </View>
      ) : (
        <Image
          source={require('../../../assets/home/figma/kudos-section.png')}
          style={styles.banner}
          resizeMode="cover"
          onError={() => setBannerError(true)}
          accessibilityLabel="Sun* Kudos banner"
        />
      )}

      {/* Note block — node 6885:9053: bold "ĐIỂM MỚI CỦA SAA 2025" heading + body */}
      <View style={styles.noteBlock}>
        <Text style={styles.newBadge}>{t('home.kudos.new_badge')}</Text>
        <Text style={styles.description}>{t('home.kudos.description')}</Text>
      </View>

      {/* Chi tiết button — node 6885:9055: filled gold, dark text, 160x40 */}
      <TouchableOpacity
        style={styles.detailButton}
        onPress={onKudosDetail}
        accessibilityRole="button"
        accessibilityLabel={t('home.kudos.detail')}>
        <Text style={styles.detailText}>{t('home.kudos.detail')}</Text>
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
  // Node 6885:9039: width 335, height 490, x20, gap 24, column
  container: {
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 0,
    gap: 24,
  },
  // Used when the parent already supplies the 20px horizontal padding.
  noHorizontalPadding: {
    paddingHorizontal: 0,
  },
  // Node 6885:9040 header: width 335, height 53, gap 4, column (label → line → title)
  header: {
    gap: 4,
  },
  // Node I6885:9040;75:1885 "Rectangle 26": 1px line, #2E3940, full width
  headerLine: {
    alignSelf: 'stretch',
    height: 1,
    backgroundColor: '#2E3940',
  },
  // Node I6885:9040;75:1884 label: fontSize 12, fontWeight 400, lineHeight 16, letterSpacing 0%
  // backgroundColor rgba(255,255,255,1) → color white
  sectionLabel: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 12,
    color: '#FFFFFF',
    lineHeight: 16,
    letterSpacing: 0,
  },
  // Node I6885:9040;75:1887 title: fontSize 22, fontWeight 500, lineHeight 28, letterSpacing 0%
  // backgroundColor rgba(255,234,158,1) → color cream
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 22,
    lineHeight: 28,
    color: '#FFEA9E',
    letterSpacing: 0,
  },
  // Node 6885:9041 banner: width 335, height 145, alignItems center, justifyContent center
  // Node 6885:9043 bg: borderRadius 4.653 → ~5, backgroundColor #0F0F0F
  // Node 6885:9041 banner: 335x145, radius ~5 (composed image)
  banner: {
    width: '100%',
    height: 145,
    borderRadius: 5,
  },
  bannerFallback: {
    width: '100%',
    height: 145,
    borderRadius: 5,
    backgroundColor: '#0F0F0F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Kudos logo (Sun* S + KUDOS) — node 6885:9045: 118x21
  kudosWordmark: {
    width: 118,
    height: 22,
  },
  // Note block (node 6885:9053): bold heading + paragraph, tight
  noteBlock: {
    gap: 2,
  },
  // "ĐIỂM MỚI CỦA SAA 2025" heading — bold white, same size as body
  newBadge: {
    fontFamily: FONT_FAMILY,
    fontWeight: '700',
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
    letterSpacing: 0.25,
  },
  // Node 6885:9054: fontSize 14, fontWeight 300, lineHeight 20, letterSpacing 0.25, color #FFF
  description: {
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    letterSpacing: 0.25,
  },
  // Node 6885:9055 button: width 160, height 40, padding 12, borderRadius 4, gap 8
  // backgroundColor rgba(255,234,158,1) → filled gold
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 160,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 4,
    gap: 8,
    backgroundColor: 'rgba(255,234,158,1)',
  },
  // Node I6885:9055;28:1998 label: fontSize 14, fontWeight 500, lineHeight 20, color #00101A
  detailText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#00101A',
    lineHeight: 20,
    letterSpacing: 0,
  },
  // Arrow icon: 24x24, tint dark to match filled gold button
  arrowIcon: {
    width: 24,
    height: 24,
    tintColor: '#00101A',
  },
});
