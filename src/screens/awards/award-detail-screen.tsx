/**
 * Award Detail screen — node 6885:10259 ([iOS] Award_Top talent).
 * Serves both the Awards bottom-tab (default first award) and the pushed
 * AwardDetail route (preselected via route param awardId).
 *
 * Layout mirrors Home: dark root + ScrollView + floating HomeHeader overlay.
 * Sections: KV Kudos banner (KudosHero) + highlight header (award dropdown) +
 * award info block + Sun*Kudos promo (reused Home KudosSection).
 */
import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import { useUnreadCount } from '../../data/use-unread-count';
import { HomeHeader } from '../home/components/home-header';
import { KudosSection } from '../home/components/kudos-section';
import { KudosHero } from '../kudos/components/kudos-hero';
import { AwardHighlightHeader } from './components/award-highlight-header';
import { AwardInfoBlock } from './components/award-info-block';
import { useAwardDetail } from './use-award-detail';

const FONT = 'Montserrat';

export function AwardDetailScreen(): React.JSX.Element {
  const { language, setLanguage, t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { hasUnread } = useUnreadCount();

  const {
    awards,
    selected,
    selectedId,
    isLoading,
    isError,
    onSelect,
    onRetry,
    onSearch,
    onBell,
    onKudosDetail,
  } = useAwardDetail();

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 100 },
        ]}
        showsVerticalScrollIndicator={false}>
        {/* KV Kudos banner */}
        <KudosHero />

        {isLoading ? (
          <ActivityIndicator
            style={styles.loader}
            color="#FFEA9E"
            accessibilityLabel="Loading award"
          />
        ) : isError ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateText}>{t('award.detail.error')}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={onRetry}
              accessibilityRole="button"
              accessibilityLabel={t('award.detail.retry')}>
              <Text style={styles.retryText}>{t('award.detail.retry')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Highlight header + award dropdown */}
            <AwardHighlightHeader
              awards={awards}
              selectedId={selectedId}
              onSelect={onSelect}
            />

            {/* Award info block */}
            {selected ? <AwardInfoBlock award={selected} /> : null}

            {/* Sun*Kudos promo block (reused from Home) */}
            <KudosSection onKudosDetail={onKudosDetail} />
          </>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Floating HomeHeader overlay */}
      <View style={styles.headerOverlay} pointerEvents="box-none">
        <HomeHeader
          hasUnread={hasUnread}
          selectedLanguage={language}
          onLanguageChange={setLanguage}
          onSearchPress={onSearch}
          onBellPress={onBell}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#00101A',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    gap: 24,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  loader: {
    marginTop: 48,
  },
  stateBox: {
    marginTop: 48,
    alignItems: 'center',
    gap: 16,
  },
  stateText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#8A949B',
    textAlign: 'center',
  },
  retryButton: {
    height: 40,
    paddingHorizontal: 24,
    borderRadius: 4,
    backgroundColor: 'rgba(255,234,158,1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 14,
    color: '#00101A',
  },
  bottomSpacer: {
    height: 90,
  },
});
