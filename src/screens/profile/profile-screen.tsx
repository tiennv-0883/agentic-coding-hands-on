/**
 * Profile screen — node 6885:10333 ([iOS] Profile bản thân). Profile tab.
 * Layout mirrors the Kudos screen: dark root + ScrollView + floating HomeHeader.
 * Sections: profile header + icon collection + personal stats block +
 * KUDOS section (received/sent filter + the user's kudos cards).
 */
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import { useUnreadCount } from '../../data/use-unread-count';
import { useAppConfig } from '../../data/use-app-config';
import { HomeHeader } from '../home/components/home-header';
import { KudosSectionHeader } from '../kudos/components/kudos-section-header';
import { KudosStatsBlock } from '../kudos/components/all-kudos';
import { KudosCard } from '../kudos/components/kudos-card';
import { mapKudosViewToCard } from '../kudos/map-kudos-view-to-card';
import { ProfileHeader } from './components/profile-header';
import { IconCollection } from './components/icon-collection';
import { ProfileKudosFilter } from './components/profile-kudos-filter';
import { useProfileScreen } from './use-profile-screen';

const FONT = 'Montserrat';

// Full keyvisual backdrop — same asset/treatment as the Home (SAA 2025) tab hero.
const HERO_BG = require('../../assets/home/hero-bg.png');

export function ProfileScreen(): React.JSX.Element {
  const { language, setLanguage, t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { hasUnread } = useUnreadCount();
  const appConfig = useAppConfig();

  const {
    profile,
    stats,
    mode,
    setMode,
    kudos,
    kudosLoading,
    cardHandlers,
    onSearch,
    onBell,
    onOpenSecretBox,
    onAccount,
  } = useProfileScreen();

  const cards = useMemo(
    () => kudos.map(view => mapKudosViewToCard(view, 'feed', cardHandlers)),
    [kudos, cardHandlers],
  );

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Keyvisual backdrop — anchored at the top, scrolls with the content
            (matches the SAA 2025 / Home tab hero). Full-bleed: outside the
            contentInner padding. */}
        <Image
          source={HERO_BG}
          style={styles.heroBg}
          resizeMode="stretch"
          accessibilityElementsHidden
        />
        <View style={[styles.contentInner, { paddingTop: insets.top + 100 }]}>
          {/* Profile header */}
          <ProfileHeader
          fullName={profile?.fullName ?? ''}
          department={profile?.departmentName ?? ''}
          avatarUrl={profile?.avatarUrl ?? null}
          badge={profile?.badge}
          onAvatarPress={onAccount}
        />

        {/* Icon collection — badges earned via Secret Boxes */}
        <IconCollection collected={profile?.collectedIcons ?? []} />

        {/* Personal stats block */}
        <KudosStatsBlock
          stats={stats}
          specialDayActive={appConfig.config?.specialDayActive ?? false}
          onOpenSecretBox={onOpenSecretBox}
        />

        {/* KUDOS section header + received/sent filter */}
        <View style={styles.kudosHeader}>
          <KudosSectionHeader
            label={t('profile.section_label')}
            title={t('profile.section_title')}
          />
          <ProfileKudosFilter
            mode={mode}
            receivedCount={stats.receivedCount}
            sentCount={stats.sentCount}
            onChange={setMode}
          />
        </View>

        {/* Kudos cards (received/sent) */}
        {kudosLoading ? (
          <ActivityIndicator
            style={styles.loader}
            color="#FFEA9E"
            accessibilityLabel="Loading kudos"
          />
        ) : cards.length > 0 ? (
          <View style={styles.cards}>
            {cards.map((card, index) => (
              <KudosCard key={kudos[index]?.kudoId ?? index} {...card} />
            ))}
          </View>
        ) : (
          <Text style={styles.empty}>{t('kudos.feed.empty')}</Text>
        )}

          <View style={styles.bottomSpacer} />
        </View>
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
  },
  // Top keyvisual backdrop — full-width, anchored at scroll-content top, scrolls
  // with the content (matches Home heroBg). Sits behind contentInner.
  heroBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: 789,
  },
  // Padded content wrapper (the bg stays full-bleed outside this padding).
  contentInner: {
    paddingHorizontal: 20,
    gap: 16,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  // Section header + filter — higher z so the dropdown overlays the cards
  kudosHeader: {
    gap: 12,
    zIndex: 20,
    elevation: 20,
  },
  cards: {
    gap: 16,
    zIndex: 1,
  },
  loader: {
    marginTop: 24,
  },
  empty: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#8A949B',
    textAlign: 'center',
    paddingVertical: 24,
  },
  bottomSpacer: {
    height: 90,
  },
});
