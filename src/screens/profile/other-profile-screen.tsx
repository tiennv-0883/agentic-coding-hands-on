/**
 * Other Profile screen — node 6885:10395 ([iOS] Profile người khác).
 * Reached via the KudosProfile { sunnerId } route. Shows another sunner's header
 * (avatar/name/team/badge), icon-collection placeholder, a "send kudo to them"
 * CTA, and their RECEIVED kudos. Layout mirrors the own-Profile screen but with
 * the CTA instead of the personal stats block.
 */
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const HERO_BG = require('../../assets/home/hero-bg.png');
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import { useUnreadCount } from '../../data/use-unread-count';
import { HomeHeader } from '../home/components/home-header';
import { KudosSectionHeader } from '../kudos/components/kudos-section-header';
import { KudosCard } from '../kudos/components/kudos-card';
import { mapKudosViewToCard } from '../kudos/map-kudos-view-to-card';
import { ProfileHeader } from './components/profile-header';
import { IconCollection } from './components/icon-collection';
import { useOtherProfile } from './use-other-profile';

const FONT = 'Montserrat';

export function OtherProfileScreen(): React.JSX.Element {
  const { language, setLanguage, t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { hasUnread } = useUnreadCount();

  const {
    profile,
    kudos,
    receivedCount,
    kudosLoading,
    cardHandlers,
    onSendKudo,
    onSearch,
    onBell,
  } = useOtherProfile();

  const cards = useMemo(
    () => kudos.map(view => mapKudosViewToCard(view, 'feed', cardHandlers)),
    [kudos, cardHandlers],
  );

  const ctaLabel = t('profile.send_kudo_cta').replace(
    '{name}',
    profile?.fullName ?? '',
  );
  const receivedLabel = t('profile.received_count').replace(
    '{count}',
    String(receivedCount),
  );

  const ctaDisabled = !profile;

  return (
    <View style={styles.root}>
      <Image source={HERO_BG} style={styles.heroBg} resizeMode="stretch" accessibilityElementsHidden />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 100 },
        ]}
        showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <ProfileHeader
          fullName={profile?.fullName ?? ''}
          department={profile?.departmentName ?? ''}
          avatarUrl={profile?.avatarUrl ?? null}
          badge={profile?.badge}
        />

        {/* Icon collection — badges earned via Secret Boxes (name-specific title) */}
        <IconCollection
          collected={profile?.collectedIcons ?? []}
          title={t('profile.icon_collection_of').replace(
            '{name}',
            profile?.fullName ?? '',
          )}
        />

        {/* Send-kudo CTA */}
        <TouchableOpacity
          style={[styles.ctaButton, ctaDisabled && styles.ctaButtonDisabled]}
          onPress={onSendKudo}
          disabled={ctaDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: ctaDisabled }}
          accessibilityLabel={ctaLabel}>
          <Text style={styles.ctaPen}>✎</Text>
          <Text style={styles.ctaLabel} numberOfLines={1}>
            {ctaLabel}
          </Text>
        </TouchableOpacity>

        {/* KUDOS section header + received count */}
        <View style={styles.kudosHeader}>
          <KudosSectionHeader
            label={t('profile.section_label')}
            title={t('profile.section_title')}
          />
          <View style={styles.receivedPill}>
            <Text style={styles.receivedText}>{receivedLabel}</Text>
          </View>
        </View>

        {/* Received kudos cards */}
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
  heroBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: 789,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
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
  // CTA — bordered gold pill, pen icon + label (node mms_A.1_Button ghi nhận)
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 8,
    backgroundColor: 'rgba(255,234,158,0.10)',
  },
  ctaButtonDisabled: {
    opacity: 0.4,
  },
  ctaPen: {
    fontSize: 16,
    color: '#FFEA9E',
  },
  ctaLabel: {
    flex: 1,
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  kudosHeader: {
    gap: 12,
  },
  // Static "Đã nhận {n} kudos" pill (received-only — no toggle for other profiles)
  receivedPill: {
    alignSelf: 'flex-start',
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 4,
    backgroundColor: 'rgba(255,234,158,0.10)',
  },
  receivedText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  cards: {
    gap: 16,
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
