/**
 * SunKudosScreen — Phase 10 integration.
 * Assembles all Kudos sections with real Supabase data hooks.
 * Layout mirrors HomeScreen: dark root + ScrollView + floating HomeHeader overlay.
 */
import React, { useMemo } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import { useUnreadCount } from '../../data/use-unread-count';
import { useHighlightKudos } from '../../data/use-highlight-kudos';
import { useAllKudos } from '../../data/use-all-kudos';
import { useKudosFiltersData } from '../../data/use-kudos-filters-data';
import { usePersonalStats } from '../../data/use-personal-stats';
import { useGiftRecipients } from '../../data/use-gift-recipients';
import { useSpotlight } from '../../data/use-spotlight';
import { useAppConfig } from '../../data/use-app-config';
import { useKudosFilters } from '../../features/kudos/use-kudos-filters';
import { HomeHeader } from '../home/components/home-header';
import { KudosHero } from './components/kudos-hero';
import { KudosSendButton } from './components/kudos-send-button';
import { HighlightSection } from './components/highlight';
import { SpotlightBoard } from './components/spotlight/spotlight-board';
import { AllKudosSection } from './components/all-kudos';
import type { FilterOption } from './components/highlight';
import type { GiftRecipient } from './components/all-kudos';
import { mapKudosViewToCard } from './map-kudos-view-to-card';
import { useSunKudosHandlers } from './use-sun-kudos-handlers';
import type { Hashtag, Department } from '../../data/kudos-types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function hashtagsToFilterOptions(hashtags: Hashtag[]): FilterOption[] {
  // Hiển thị đúng giá trị tag từ DB (seed đã lưu chữ thường).
  return hashtags.map(h => ({ id: h.id, label: `#${h.tag}` }));
}

function departmentsToFilterOptions(departments: Department[]): FilterOption[] {
  return departments.map(d => ({ id: d.id, label: d.name }));
}

// Full keyvisual backdrop — same asset/treatment as the Home (SAA 2025) tab hero.
const HERO_BG = require('../../assets/home/hero-bg.png');

/** Build tag→id lookup for setHashtagByTag. */
function buildHashtagMap(hashtags: Hashtag[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const h of hashtags) {
    map[h.tag] = h.id;
  }
  return map;
}

// ─── Screen (ToastProvider is provided globally in App.tsx) ──────────────────

export function SunKudosScreen(): React.JSX.Element {
  const { language, setLanguage } = useTranslation();
  const insets = useSafeAreaInsets();

  // Filter state — drives both highlight + all-kudos feeds
  const filters = useKudosFilters();

  // Filter metadata
  const { hashtags, departments } = useKudosFiltersData();

  const hashtagMap = useMemo(() => buildHashtagMap(hashtags), [hashtags]);

  // Handlers (navigation + side-effects)
  const {
    cardHandlers,
    handleSendKudo,
    handleViewAll,
    handleOpenSecretBox,
    handleSearch,
    handleBell,
  } = useSunKudosHandlers(filters, hashtagMap);

  // Data hooks
  const { hasUnread } = useUnreadCount();
  const highlight = useHighlightKudos(filters.filter);
  const allKudos = useAllKudos(filters.filter);
  const spotlight = useSpotlight();
  const personalStats = usePersonalStats();
  const giftRecipients = useGiftRecipients();
  const appConfig = useAppConfig();

  // Derived filter options
  const hashtagOptions = useMemo(
    () => hashtagsToFilterOptions(hashtags),
    [hashtags],
  );
  const departmentOptions = useMemo(
    () => departmentsToFilterOptions(departments),
    [departments],
  );

  // Map KudosView[] → KudosCardProps[] for highlight carousel
  const highlightCards = useMemo(
    () =>
      highlight.kudos.map(view =>
        mapKudosViewToCard(view, 'highlight', cardHandlers),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [highlight.kudos],
  );

  // Map KudosView[] → KudosCardProps[] for all-kudos feed
  const feedCards = useMemo(
    () =>
      allKudos.kudos.map(view =>
        mapKudosViewToCard(view, 'feed', cardHandlers),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allKudos.kudos],
  );

  // Map GiftRecipientView[] → GiftRecipient[] (component type)
  const giftRecipientItems: GiftRecipient[] = useMemo(
    () =>
      giftRecipients.recipients.map(r => ({
        id: r.id,
        name: r.sunnerName,
        subtitle: r.giftLabel,
        avatarUrl: r.avatarUrl ?? undefined,
      })),
    [giftRecipients.recipients],
  );

  // Personal stats with sensible zero-state fallback
  const statsForBlock = useMemo(
    () =>
      personalStats.stats ?? {
        receivedCount: 0,
        sentCount: 0,
        heartsReceived: 0,
        secretBoxOpened: 0,
        secretBoxUnopened: 0,
      },
    [personalStats.stats],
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
          {/* 1. KudosHero — tagline + KUDOS wordmark */}
          <KudosHero />

        {/* 2. Send-kudo prompt bar */}
        <KudosSendButton onPress={handleSendKudo} />

        {/* 3. Highlight section — top-5 kudos carousel with filters */}
        <HighlightSection
          items={highlightCards}
          hashtagOptions={hashtagOptions}
          departmentOptions={departmentOptions}
          selectedHashtagId={filters.hashtagId}
          selectedDepartmentId={filters.departmentId}
          onSelectHashtag={filters.setHashtag}
          onSelectDepartment={filters.setDepartment}
          onCardHeart={i => {
            const view = highlight.kudos[i];
            if (view && !view.likeDisabled) {
              cardHandlers.onHeart(view.kudoId);
            }
          }}
          onCardCopyLink={i => {
            const view = highlight.kudos[i];
            if (view) {
              cardHandlers.onCopyLink(view.kudoId);
            }
          }}
          onCardDetail={i => {
            const view = highlight.kudos[i];
            if (view) {
              cardHandlers.onDetail?.(view.kudoId);
            }
          }}
          onCardHashtagPress={tag =>
            filters.setHashtagByTag(tag, hashtagMap)
          }
        />

        {/* 4. Spotlight board — word cloud + search */}
        <SpotlightBoard
          totalKudos={spotlight.spotlight?.totalKudos}
          names={spotlight.spotlight?.names}
          loading={spotlight.isLoading}
        />

        {/* 5. All-kudos section — stats + gift recipients + feed */}
        <AllKudosSection
          statsBlock={{
            stats: statsForBlock,
            specialDayActive: appConfig.config?.specialDayActive ?? false,
            onOpenSecretBox: handleOpenSecretBox,
          }}
          recipients={{
            items: giftRecipientItems,
          }}
          feedList={{
            items: feedCards,
            onViewAll: handleViewAll,
          }}
        />

          {/* 6. Bottom spacer — prevents nav bar from covering last content */}
          <View style={styles.bottomSpacer} />
        </View>
      </ScrollView>

      {/* Floating HomeHeader overlay — same pattern as HomeScreen */}
      <View style={styles.headerOverlay} pointerEvents="box-none">
        <HomeHeader
          hasUnread={hasUnread}
          selectedLanguage={language}
          onLanguageChange={setLanguage}
          onSearchPress={handleSearch}
          onBellPress={handleBell}
        />
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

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
  // paddingTop applied inline (safe-area aware): insets.top + 100.
  contentInner: {
    paddingHorizontal: 20,
    gap: 24,
  },
  // Header floats above scroll — transparent gradient reveals dark bg
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  // 90px spacer so the tab bar doesn't cover the last card
  bottomSpacer: {
    height: 90,
  },
});
