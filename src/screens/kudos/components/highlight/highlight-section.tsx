import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import { KUDOS_CARD_MOCK, KudosCardProps } from '../kudos-card';
import { KudosSectionHeader } from '../kudos-section-header';
import { FilterOption } from './filter-dropdown';
import { HighlightCarousel } from './highlight-carousel';
import { KudosFilters } from './kudos-filters';

// ─── Default mock data (×5 from Figma, variant forced to highlight) ──────────

const MOCK_ITEMS: KudosCardProps[] = Array.from({ length: 5 }, (_, i) => ({
  ...KUDOS_CARD_MOCK,
  variant: 'highlight' as const,
  heartCount: KUDOS_CARD_MOCK.heartCount + i * 37,
}));

// ─── Props ────────────────────────────────────────────────────────────────────

interface HighlightSectionProps {
  /** Kudos cards to display in the carousel */
  items?: KudosCardProps[];
  /** Controlled carousel page */
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Hashtag filter options */
  hashtagOptions?: FilterOption[];
  /** Department filter options */
  departmentOptions?: FilterOption[];
  /** Currently selected hashtag option id */
  selectedHashtagId?: string;
  /** Currently selected department option id */
  selectedDepartmentId?: string;
  /** Called with selected id or undefined when user clears by re-tapping */
  onSelectHashtag?: (id: string | undefined) => void;
  onSelectDepartment?: (id: string | undefined) => void;
  /** Card interaction callbacks — passed through to carousel */
  onCardHeart?: (index: number) => void;
  onCardCopyLink?: (index: number) => void;
  onCardDetail?: (index: number) => void;
  onCardHashtagPress?: (tag: string) => void;
}

/**
 * Highlight section — composes:
 *   KudosSectionHeader ("HIGHLIGHT KUDOS")
 *   KudosFilters (hashtag + department anchored dropdowns)
 *   HighlightCarousel (paged KudosCard list)
 *
 * KudosFilters owns its own dropdown open/close state internally.
 * All data/selection state flows in via props so the parent (kudos screen)
 * owns the source of truth via useKudosFilters.
 *
 * The filter row has a higher zIndex than the carousel so dropdowns
 * overlay the cards correctly.
 *
 * Design node: 6885:9084 (Highlight container), x20 y331.
 * Standalone preview: pass no props — renders 5 mock cards.
 */
export function HighlightSection({
  items = MOCK_ITEMS,
  activeIndex,
  onIndexChange,
  hashtagOptions = [],
  departmentOptions = [],
  selectedHashtagId,
  selectedDepartmentId,
  onSelectHashtag,
  onSelectDepartment,
  onCardHeart,
  onCardCopyLink,
  onCardDetail,
  onCardHashtagPress,
}: HighlightSectionProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Header — node 6885:9085/9086 */}
      <KudosSectionHeader
        label={t('kudos.highlight.section_label')}
        title={t('kudos.highlight.section_title')}
      />

      {/* Filter row — zIndex 10 so anchored dropdowns overlay the carousel */}
      <View style={styles.filterRow}>
        <KudosFilters
          hashtagOptions={hashtagOptions}
          departmentOptions={departmentOptions}
          selectedHashtagId={selectedHashtagId}
          selectedDepartmentId={selectedDepartmentId}
          onSelectHashtag={id => onSelectHashtag?.(id)}
          onSelectDepartment={id => onSelectDepartment?.(id)}
        />
      </View>

      {/* Carousel — nodes 6885:9090 (cards) + 6885:9098 (pagination) */}
      <View style={styles.carouselRow}>
        <HighlightCarousel
          items={items}
          activeIndex={activeIndex}
          onIndexChange={onIndexChange}
          onCardHeart={onCardHeart}
          onCardCopyLink={onCardCopyLink}
          onCardDetail={onCardDetail}
          onCardHashtagPress={onCardHashtagPress}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:9084 — column gap16, x20 y331, paddingHorizontal from parent
  container: {
    gap: 16,
  },
  // Filter row sits above carousel in z-stack so dropdowns overlay cards
  filterRow: {
    zIndex: 10,
    elevation: 10,
  },
  // Carousel behind filter dropdowns
  carouselRow: {
    zIndex: 1,
    elevation: 1,
  },
});
