import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import type { SearchSunnerItem } from '../../../../data/use-search-sunners-paged';
import { SearchResultRow } from './search-result-row';

const FONT = 'Montserrat';
const COLLAPSED_COUNT = 3;

interface SearchRecentSectionProps {
  items: SearchSunnerItem[];
  onOpen: (sunnerId: string) => void;
  onRemove: (sunnerId: string) => void;
}

/**
 * Default-state "Recent" searches block — node 6891:22086 + 6891:22102.
 * Header ("Recent" + "View all") then recent sunner rows (each removable via X).
 * Collapsed shows up to COLLAPSED_COUNT; "View all" reveals the rest (≤5).
 * Renders nothing when there are no recent searches.
 */
export function SearchRecentSection({
  items,
  onOpen,
  onRemove,
}: SearchRecentSectionProps): React.JSX.Element | null {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (items.length === 0) {
    return null;
  }

  const visible = expanded ? items : items.slice(0, COLLAPSED_COUNT);
  const showViewAll = !expanded && items.length > COLLAPSED_COUNT;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('kudos.search.recent')}</Text>
        {showViewAll ? (
          <TouchableOpacity
            onPress={() => setExpanded(true)}
            accessibilityRole="button"
            accessibilityLabel={t('kudos.search.view_all')}>
            <Text style={styles.viewAll}>{t('kudos.search.view_all')}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {visible.map(item => (
        <SearchResultRow
          key={item.id}
          item={item}
          onPress={() => onOpen(item.id)}
          onRemove={() => onRemove(item.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
  },
  viewAll: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    textDecorationLine: 'underline',
  },
});
