/**
 * All Kudos screen — node 6891:15995 ([iOS] Sun*Kudos_All Kudos). The full-screen
 * paginated feed reached from the Home FAB and the Kudos tab's "View all Kudos".
 * Layout: kv-bg + back header ("All Kudos") + section header + infinite list of
 * KudosCard (feed variant).
 */
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const HERO_BG = require('../../../assets/home/hero-bg.png');
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../../i18n/i18n-context';
import { KudosSectionHeader } from '../components/kudos-section-header';
import { KudosCard, type KudosCardProps } from '../components/kudos-card';
import { useKudosFeedScreen } from './use-kudos-feed-screen';

const FONT = 'Montserrat';

export function KudosFeedScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    cards,
    isLoading,
    isError,
    isEmpty,
    isFetchingNextPage,
    onEndReached,
    onBack,
    refetch,
  } = useKudosFeedScreen();

  const renderItem = useCallback(
    ({ item }: { item: KudosCardProps }) => (
      <View style={styles.cardSlot}>
        <KudosCard {...item} variant="feed" />
      </View>
    ),
    [],
  );

  return (
    <View style={styles.root}>
      <Image source={HERO_BG} style={styles.heroBg} resizeMode="stretch" accessibilityElementsHidden />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.chevron}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('kudos.feed.header')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {isLoading ? (
        <ActivityIndicator
          style={styles.center}
          color="#FFEA9E"
          accessibilityLabel={t('kudos.feed.loading')}
        />
      ) : isError ? (
        <TouchableOpacity style={styles.center} onPress={() => refetch()}>
          <Text style={styles.stateText}>{t('kudos.feed.error')}</Text>
        </TouchableOpacity>
      ) : (
        <FlatList
          data={cards}
          keyExtractor={(item, i) => item.id ?? String(i)}
          renderItem={renderItem}
          ListHeaderComponent={
            <View style={styles.sectionHeader}>
              <KudosSectionHeader
                label={t('kudos.all.section_label')}
                title={t('kudos.all.section_title')}
              />
            </View>
          }
          ListEmptyComponent={
            isEmpty ? (
              <Text style={styles.stateText}>{t('kudos.feed.empty')}</Text>
            ) : null
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator style={styles.footer} color="#FFEA9E" />
            ) : null
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  stateText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    paddingVertical: 24,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  cardSlot: {
    marginBottom: 16,
  },
  footer: {
    paddingVertical: 16,
  },
});
