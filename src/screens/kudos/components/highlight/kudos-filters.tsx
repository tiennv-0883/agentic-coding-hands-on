import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import { FilterDropdown, FilterOption } from './filter-dropdown';

const FONT = 'Montserrat';

type OpenFilter = 'hashtag' | 'department' | null;

interface KudosFiltersProps {
  hashtagOptions: FilterOption[];
  departmentOptions: FilterOption[];
  selectedHashtagId?: string;
  selectedDepartmentId?: string;
  /** Called with the selected id, or undefined when the user clears the filter
   *  by tapping the already-selected option. */
  onSelectHashtag: (id: string | undefined) => void;
  onSelectDepartment: (id: string | undefined) => void;
}

/**
 * Two filter buttons with anchored dark dropdowns.
 * Design node: 6885:9087 — row gap8 height40.
 *
 * Each button: border 1px #998C5F, padding 8, bg rgba(255,234,158,0.10),
 * borderRadius 4, height 40, row space-between, label (white) + chevron.
 *
 * Tapping a button opens its FilterDropdown anchored below it.
 * Tapping the already-selected option clears that filter.
 * Only one dropdown is open at a time.
 */
export function KudosFilters({
  hashtagOptions,
  departmentOptions,
  selectedHashtagId,
  selectedDepartmentId,
  onSelectHashtag,
  onSelectDepartment,
}: KudosFiltersProps): React.JSX.Element {
  const { t } = useTranslation();
  const [openFilter, setOpenFilter] = useState<OpenFilter>(null);

  const hashtagLabel = hashtagOptions.find(o => o.id === selectedHashtagId)?.label;
  const departmentLabel = departmentOptions.find(
    o => o.id === selectedDepartmentId,
  )?.label;

  function toggleFilter(filter: 'hashtag' | 'department'): void {
    setOpenFilter(prev => (prev === filter ? null : filter));
  }

  function handleSelectHashtag(id: string): void {
    // If tapping the already-selected option → clear (deselect)
    onSelectHashtag(id === selectedHashtagId ? undefined : id);
  }

  function handleSelectDepartment(id: string): void {
    onSelectDepartment(id === selectedDepartmentId ? undefined : id);
  }

  return (
    <View style={styles.row}>
      {/* ── Hashtag filter ─────────────────────────────────────── */}
      <View style={styles.anchorWrapper}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => toggleFilter('hashtag')}
          accessibilityRole="button"
          accessibilityLabel={hashtagLabel ?? t('kudos.highlight.filter_hashtag')}
          accessibilityState={{ expanded: openFilter === 'hashtag' }}>
          <Text style={styles.label} numberOfLines={1}>
            {hashtagLabel ?? t('kudos.highlight.filter_hashtag')}
          </Text>
          <Text style={styles.chevron}>▾</Text>
        </TouchableOpacity>

        <FilterDropdown
          visible={openFilter === 'hashtag'}
          options={hashtagOptions}
          selectedId={selectedHashtagId}
          onSelect={handleSelectHashtag}
          onClose={() => setOpenFilter(null)}
        />
      </View>

      {/* ── Department filter ───────────────────────────────────── */}
      <View style={styles.anchorWrapper}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => toggleFilter('department')}
          accessibilityRole="button"
          accessibilityLabel={
            departmentLabel ?? t('kudos.highlight.filter_department')
          }
          accessibilityState={{ expanded: openFilter === 'department' }}>
          <Text style={styles.label} numberOfLines={1}>
            {departmentLabel ?? t('kudos.highlight.filter_department')}
          </Text>
          <Text style={styles.chevron}>▾</Text>
        </TouchableOpacity>

        <FilterDropdown
          visible={openFilter === 'department'}
          options={departmentOptions}
          selectedId={selectedDepartmentId}
          onSelect={handleSelectDepartment}
          onClose={() => setOpenFilter(null)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:9087 — row gap8, height40, left-aligned (buttons are fixed 129, not full-width).
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  // Anchor wrapper — fixed 129px (design dropdown width); position relative so dropdown anchors below.
  anchorWrapper: {
    width: 129,
    position: 'relative',
    zIndex: 30,
    elevation: 30,
  },
  // Each dropdown button
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 40,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(255,234,158,0.10)',
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 4,
  },
  // Label: Montserrat 14 white
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    flex: 1,
  },
  // Chevron: unicode ▾
  chevron: {
    fontSize: 16,
    color: '#FFEA9E',
    marginLeft: 4,
  },
});
