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
  container: {
    paddingVertical: 20,
  },
  header: {
    paddingHorizontal: 20,
    gap: 4,
    marginBottom: 16,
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
  scrollContent: {
    paddingHorizontal: 20,
    gap: 12,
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
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
  errorText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 13,
    color: '#FF6B6B',
    textAlign: 'center',
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFEA9E',
  },
  retryText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    fontSize: 13,
    color: '#FFEA9E',
  },
});
