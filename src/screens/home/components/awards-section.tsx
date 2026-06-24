import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Award } from '../../../data/types';
import { useTranslation } from '../../../i18n/i18n-context';
import { AwardCard } from './award-card';

interface AwardsSectionProps {
  awards: Award[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  onRetry: () => void;
  onAwardDetail: (awardId: string) => void;
}

/**
 * Awards section with header + horizontal scroll + loading/empty/error states.
 * TC_GUI_002: loading indicator
 * TC_GUI_003: empty state
 * TC_GUI_004: error state + Retry button
 * TC_FUN_003: Retry → refetch
 * TC_FUN_005: horizontal scroll
 */
export function AwardsSection({
  awards,
  isLoading,
  isError,
  isEmpty,
  onRetry,
  onAwardDetail,
}: AwardsSectionProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.header}>
        <Text style={styles.sectionLabel}>{t('home.awards.section_label')}</Text>
        {/* Divider between label and title — node I6885:9031;75:1885 (#2E3940) */}
        <View style={styles.headerLine} />
        <Text style={styles.sectionTitle}>{t('home.awards.section_title')}</Text>
      </View>

      {/* Content area */}
      {isLoading && (
        <View style={styles.stateContainer}>
          <ActivityIndicator color="#FFEA9E" size="large" />
          <Text style={styles.stateText}>{t('home.awards.loading')}</Text>
        </View>
      )}

      {isError && !isLoading && (
        <View style={styles.stateContainer}>
          <Text style={styles.errorText}>{t('home.awards.error')}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel={t('home.awards.retry')}>
            <Text style={styles.retryText}>{t('home.awards.retry')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {isEmpty && !isLoading && !isError && (
        <View style={styles.stateContainer}>
          <Text style={styles.stateText}>{t('home.awards.empty')}</Text>
        </View>
      )}

      {!isLoading && !isError && !isEmpty && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          accessibilityRole="list"
          accessibilityLabel="Awards list">
          {awards.map(award => (
            <AwardCard
              key={award.id}
              award={award}
              onDetailPress={onAwardDetail}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const FONT_FAMILY = 'Montserrat';

const styles = StyleSheet.create({
  // Node 6885:9030: section starts at y925, gap 24, column
  container: {
    paddingTop: 24,
    paddingBottom: 0,
  },
  // Node 6885:9031 header: width 335, height 53, at x20 y925, gap 4, column
  header: {
    paddingHorizontal: 20,
    gap: 4,
    marginBottom: 24,
  },
  // Node I6885:9031;75:1885 "Rectangle 26": 1px line, #2E3940, full width
  headerLine: {
    alignSelf: 'stretch',
    height: 1,
    backgroundColor: '#2E3940',
  },
  // Node I6885:9031;75:1884 section label: fontSize 12, fontWeight 400, lineHeight 16, letterSpacing 0%
  // backgroundColor rgba(255,255,255,1) → color white
  sectionLabel: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 12,
    color: '#FFFFFF',
    lineHeight: 16,
    letterSpacing: 0,
  },
  // Node I6885:9031;75:1887 title: fontSize 22, fontWeight 500, lineHeight 28, letterSpacing 0%
  // backgroundColor rgba(255,234,158,1) → color cream gold
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 22,
    lineHeight: 28,
    color: '#FFEA9E',
    letterSpacing: 0,
  },
  // Node 6885:9032: list row, gap 16, starts at x20
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  stateContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
    gap: 12,
  },
  stateText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 14,
    color: '#FF6B6B',
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFEA9E',
  },
  retryText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFEA9E',
    lineHeight: 20,
  },
});
