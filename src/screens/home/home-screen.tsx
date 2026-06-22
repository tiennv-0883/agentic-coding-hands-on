import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAwards } from '../../data/use-awards';
import { useKudosFlag } from '../../data/use-kudos-flag';
import { useUnreadCount } from '../../data/use-unread-count';
import { useCountdown } from '../../features/countdown/use-countdown';
import { EVENT_DATE } from '../../config/event';
import { useTranslation } from '../../i18n/i18n-context';
import type { TabScreenNavigationProp } from '../../navigation/types';
import { AwardsSection } from './components/awards-section';
import { HeroCountdown } from './components/hero-countdown';
import { HomeHeader } from './components/home-header';
import { HomeFab } from './components/home-fab';
import { KudosSection } from './components/kudos-section';
import { ThemeDescription } from './components/theme-description';

/**
 * [iOS] Home screen — full layout.
 * TC_GUI_001: full populated layout renders
 * TC_ACC_001: authenticated user lands here
 */
export function HomeScreen(): React.JSX.Element {
  const navigation = useNavigation<TabScreenNavigationProp<'Home'>>();
  const { language, setLanguage } = useTranslation();

  // Data hooks
  const { awards, isLoading, isError, isEmpty, refetch } = useAwards();
  const { isKudosEnabled } = useKudosFlag();
  const { hasUnread } = useUnreadCount();
  const countdown = useCountdown(EVENT_DATE);

  // Navigation handlers
  const handleSearch = () => navigation.navigate('Search');
  const handleBell = () => navigation.navigate('Notifications');
  const handleAboutAward = () => navigation.navigate('AwardsOverview');
  const handleAboutKudos = () => navigation.navigate('KudosOverview');
  const handleAwardDetail = (awardId: string) =>
    navigation.navigate('AwardDetail', { awardId });
  const handleKudosDetail = () => navigation.navigate('KudosOverview');
  const handleFabPen = () => navigation.navigate('WriteKudo');
  const handleFabKudos = () => navigation.navigate('KudosFeed');

  return (
    <View style={styles.root}>
      {/* Sticky header — rendered outside ScrollView so it doesn't scroll */}
      <HomeHeader
        hasUnread={hasUnread}
        selectedLanguage={language}
        onLanguageChange={setLanguage}
        onSearchPress={handleSearch}
        onBellPress={handleBell}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* Hero: ROOT FURTHER + countdown + event info + ABOUT buttons */}
        <HeroCountdown
          countdown={countdown}
          onAboutAward={handleAboutAward}
          onAboutKudos={handleAboutKudos}
        />

        {/* Theme description paragraph */}
        <ThemeDescription />

        {/* Divider */}
        <View style={styles.divider} />

        {/* Awards section */}
        <AwardsSection
          awards={awards}
          isLoading={isLoading}
          isError={isError}
          isEmpty={isEmpty}
          onRetry={refetch}
          onAwardDetail={handleAwardDetail}
        />

        {/* Kudos section — hidden when feature flag is false (TC_GUI_005 / TC_FUN_011) */}
        {isKudosEnabled && (
          <>
            <View style={styles.divider} />
            <KudosSection onKudosDetail={handleKudosDetail} />
          </>
        )}

        {/* Bottom padding so FAB doesn't overlap last content */}
        <View style={styles.fabSpacer} />
      </ScrollView>

      {/* FAB floats above tab bar */}
      <HomeFab onPenPress={handleFabPen} onKudosPress={handleFabKudos} />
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
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(153,140,95,0.2)',
    marginHorizontal: 20,
  },
  fabSpacer: {
    height: 80,
  },
});
