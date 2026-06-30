/**
 * View Kudo (detail) screen — nodes 6885:10128 ([iOS] Sun*Kudos_View kudo) +
 * 6885:10... ([iOS] Sun*Kudos_View kudo ẩn danh). Shows a single kudo as a
 * full KudosCard (variant 'detail': full body, no "Xem chi tiết") over the
 * kv-bg with a back header. Heart + Copy Link remain active.
 */
import React from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const HERO_BG = require('../../../assets/home/hero-bg.png');
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../../i18n/i18n-context';
import { KudosCard } from '../components/kudos-card';
import { useViewKudoScreen } from './use-view-kudo-screen';

const FONT = 'Montserrat';

export function ViewKudoScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { card, isLoading, isError, refetch, onBack } = useViewKudoScreen();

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
        <Text style={styles.headerTitle}>{t('kudos.detail.header')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {isLoading ? (
        <ActivityIndicator
          style={styles.center}
          color="#FFEA9E"
          accessibilityLabel={t('kudos.detail.loading')}
        />
      ) : isError ? (
        <TouchableOpacity style={styles.center} onPress={() => refetch()}>
          <Text style={styles.stateText}>{t('kudos.detail.error')}</Text>
        </TouchableOpacity>
      ) : !card ? (
        <View style={styles.center}>
          <Text style={styles.stateText}>{t('kudos.detail.not_found')}</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}>
          <KudosCard {...card} />
        </ScrollView>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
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
  },
});
