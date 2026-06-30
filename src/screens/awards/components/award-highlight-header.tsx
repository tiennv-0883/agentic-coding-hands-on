import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';
import type { Award } from '../../../data/types';
import { KudosSectionHeader } from '../../kudos/components/kudos-section-header';
import { AwardCategoryDropdown } from './award-category-dropdown';

interface AwardHighlightHeaderProps {
  awards: Award[];
  selectedId: string | undefined;
  onSelect: (awardId: string) => void;
}

/**
 * Award highlight header — node mms_B.1_header (6885:10284).
 * Reuses the shared section-header component (label → 1px #2E3940 divider →
 * gold title, Figma component 6885:8015) followed 16px below by the
 * award-category dropdown — matching the Figma layout exactly.
 */
export function AwardHighlightHeader({
  awards,
  selectedId,
  onSelect,
}: AwardHighlightHeaderProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <KudosSectionHeader
        label={t('award.detail.section_label')}
        title={t('award.detail.section_title')}
      />
      <AwardCategoryDropdown
        awards={awards}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // mms_B.1_header: 16px gap between the section header and the dropdown.
  container: {
    gap: 16,
    zIndex: 30,
    elevation: 30,
  },
});
