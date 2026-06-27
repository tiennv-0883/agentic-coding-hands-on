import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';
import type { Award } from '../../../data/types';
import { AwardCategoryDropdown } from './award-category-dropdown';

const FONT = 'Montserrat';

interface AwardHighlightHeaderProps {
  awards: Award[];
  selectedId: string | undefined;
  onSelect: (awardId: string) => void;
}

/**
 * Award highlight header — node mms_B_Highlight (6885:10283).
 * Sub-label + "Hệ thống giải thưởng SAA 2025" title + the award-category dropdown.
 */
export function AwardHighlightHeader({
  awards,
  selectedId,
  onSelect,
}: AwardHighlightHeaderProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.subLabel}>{t('award.detail.section_label')}</Text>
      <Text style={styles.title}>{t('award.detail.section_title')}</Text>
      <AwardCategoryDropdown
        awards={awards}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    zIndex: 30,
    elevation: 30,
  },
  subLabel: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#8A949B',
  },
  title: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 30,
    color: '#FFFFFF',
  },
});
