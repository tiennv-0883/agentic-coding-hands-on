import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import {
  KudosCard,
  type KudosCardProps,
} from '../kudos-card';

// "View all Kudos" up-right arrow — node 6891:15987 icon (72:2030)
const ARROW_UP = require('../../../../assets/kudos/ic_araw_up.png');

// ─── Types ────────────────────────────────────────────────────────────────────

export interface KudosFeedListProps {
  items: KudosCardProps[];
  onViewAll: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FONT = 'Montserrat';

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * KudosFeedList — vertical list of KudosCard (feed variant) for the
 * All-Kudos section. Cards are spaced 16px apart. A "View all Kudos" link
 * row appears at the bottom.
 *
 * Empty state: "Hiện tại chưa có Kudos nào." (no card, link still shown).
 * Presentational: all interactions via injected callbacks on KudosCardProps.
 */
export function KudosFeedList({
  items,
  onViewAll,
}: KudosFeedListProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {items.length === 0 ? (
        <Text style={styles.empty}>{t('kudos.feed.empty')}</Text>
      ) : (
        <View style={styles.list}>
          {items.map((cardProps, index) => (
            <View
              key={
                // Prefer a stable key from sender+receiver+time if available
                `${cardProps.sender.name}-${cardProps.receiver.name}-${cardProps.time}-${index}`
              }
              style={styles.cardSlot}>
              <KudosCard {...cardProps} variant="feed" />
            </View>
          ))}
        </View>
      )}

      {/* "View all Kudos" link row — always visible */}
      <TouchableOpacity
        style={styles.viewAllRow}
        onPress={onViewAll}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={t('kudos.feed.view_all')}>
        <Text style={styles.viewAllText}>{t('kudos.feed.view_all')}</Text>
        {/* Up-right arrow — ic_araw_up.png, tinted cream to match label */}
        <Image
          source={ARROW_UP}
          style={styles.viewAllArrow}
          resizeMode="contain"
          tintColor="#FFEA9E"
          accessibilityElementsHidden
        />
      </TouchableOpacity>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  list: {
    gap: 16,
  },
  // Feed card sits 50px from each screen edge (node 6885:9263 x50→323).
  // Section already has the screen's 20px padding → +30px margin = 50px total.
  cardSlot: {
    marginHorizontal: 30,
  },
  empty: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    color: '#FFFFFF',
    textAlign: 'center',
    paddingVertical: 8,
  },
  // "View all Kudos" row: row, center aligned, gap 4, cream text
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  viewAllText: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFEA9E',
  },
  // Up-right arrow icon (cream tint), 16×16
  viewAllArrow: {
    width: 16,
    height: 16,
  },
});
