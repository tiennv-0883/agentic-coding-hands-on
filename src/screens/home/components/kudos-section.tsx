import React, { useState } from 'react';
import {
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

interface KudosSectionProps {
  onKudosDetail: () => void;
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
}: KudosSectionProps): React.JSX.Element {
  const { t } = useTranslation();
  const [bannerError, setBannerError] = useState(false);

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.header}>
        <Text style={styles.sectionLabel}>{t('home.kudos.section_label')}</Text>
        <Text style={styles.sectionTitle}>{t('home.kudos.section_title')}</Text>
      </View>

      {/* Banner image with fallback */}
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
        <ImageBackground
          source={require('../../../assets/home/kudos-banner.png')}
          style={styles.banner}
          resizeMode="cover"
          onError={() => setBannerError(true)}
          accessibilityLabel="Sun* Kudos banner">
          <Image
            source={require('../../../assets/home/Kudos.png')}
            style={styles.kudosWordmarkOnBanner}
            resizeMode="contain"
            accessibilityLabel="Kudos"
          />
        </ImageBackground>
      )}

      {/* NEW badge */}
      <View style={styles.newBadge}>
        <Text style={styles.newBadgeText}>{t('home.kudos.new_badge')}</Text>
      </View>

      {/* Kudos feature description */}
      <Text style={styles.description}>{t('home.kudos.description')}</Text>

      {/* Chi tiết button */}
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
  container: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 12,
  },
  header: {
    gap: 4,
  },
  sectionLabel: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 11,
    color: '#998C5F',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontWeight: '700',
    fontSize: 20,
    color: '#FFFFFF',
  },
  banner: {
    width: '100%',
    height: 146,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#998C5F',
  },
  bannerFallback: {
    width: '100%',
    height: 146,
    borderRadius: 12,
    backgroundColor: 'rgba(153,140,95,0.15)',
    borderWidth: 1,
    borderColor: '#998C5F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kudosWordmark: {
    width: 160,
    height: 60,
  },
  kudosWordmarkOnBanner: {
    width: 160,
    height: 60,
  },
  newBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#998C5F',
    backgroundColor: 'rgba(153,140,95,0.15)',
  },
  newBadgeText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    fontSize: 10,
    color: '#FFEA9E',
    letterSpacing: 1,
  },
  description: {
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.75)',
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFEA9E',
  },
  detailText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    fontSize: 12,
    color: '#FFEA9E',
    letterSpacing: 0.5,
  },
  arrowIcon: {
    width: 14,
    height: 14,
    tintColor: '#FFEA9E',
  },
});
