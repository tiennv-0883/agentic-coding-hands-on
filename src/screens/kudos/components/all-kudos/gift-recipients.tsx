import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GiftRecipient {
  id: string;
  name: string;
  subtitle: string;
  avatarUrl?: string;
}

export interface GiftRecipientsProps {
  items: GiftRecipient[];
  onPressRecipient?: (id: string) => void;
}

// ─── Mock data (from Figma — section-styles.md D.3) ──────────────────────────

export const GIFT_RECIPIENTS_MOCK: GiftRecipient[] = [
  { id: '1', name: 'Huỳnh Dương Xuân', subtitle: 'Nhận được 1 áo phông SAA' },
  { id: '2', name: 'Dương Xuân Huỳnh', subtitle: 'Nhận được 1 áo phông SAA' },
  { id: '3', name: 'Huỳnh Dương Xuân', subtitle: 'Nhận được 1 áo phông SAA' },
];

// ─── Constants ────────────────────────────────────────────────────────────────

const FONT = 'Montserrat';
const AVATAR_SIZE = 36;

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * GiftRecipients — "10 SUNNER NHẬN QUÀ MỚI NHẤT" panel.
 * Node 6885:9255 (column, gap 8, padding 12, border 0.794px #998C5F,
 * bg #00070C, radius 8, alignSelf stretch).
 *
 * Each row (component 6885:8515): avatar circle ~36 + column(name + subtitle).
 * Up to 10 rows; empty state shows Vietnamese "Chưa có dữ liệu".
 */
export function GiftRecipients({
  items,
  onPressRecipient,
}: GiftRecipientsProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Title — node 6885:9258 */}
      <Text style={styles.title}>{t('kudos.recipients.title')}</Text>

      {items.length === 0 ? (
        <Text style={styles.empty}>{t('kudos.recipients.empty')}</Text>
      ) : (
        items.slice(0, 10).map(item => (
          <RecipientRow
            key={item.id}
            item={item}
            onPress={onPressRecipient ? () => onPressRecipient(item.id) : undefined}
          />
        ))
      )}
    </View>
  );
}

// ─── Sub-component: single recipient row ─────────────────────────────────────

interface RecipientRowProps {
  item: GiftRecipient;
  onPress?: () => void;
}

function RecipientRow({ item, onPress }: RecipientRowProps): React.JSX.Element {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={item.name}>
      {/* Avatar circle — ~36px diameter */}
      <View style={styles.avatarContainer}>
        {item.avatarUrl ? (
          <Image
            source={{ uri: item.avatarUrl }}
            style={styles.avatar}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitial}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      {/* Info column: name + subtitle */}
      <View style={styles.infoColumn}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {item.subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // node 6885:9255: column, gap 8, padding 12, border 0.794px #998C5F,
  // bg #00070C, borderRadius 8, alignSelf stretch
  container: {
    alignSelf: 'stretch',
    gap: 8,
    padding: 12,
    borderWidth: 0.794,
    borderColor: '#998C5F',
    backgroundColor: '#00070C',
    borderRadius: 8,
  },
  // title — node 6885:9258: Montserrat 700, 14px, lineHeight 20, cream, center
  title: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFEA9E',
    textAlign: 'center',
  },
  empty: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    color: '#FFFFFF',
    textAlign: 'center',
    paddingVertical: 8,
  },
  // row — component 6885:8515: height 38, row, gap ~6, align center
  row: {
    flexDirection: 'row',
    height: 38,
    gap: 6,
    alignItems: 'center',
  },
  // avatar container: circle 36×36
  avatarContainer: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    overflow: 'hidden',
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
  },
  // fallback when no avatarUrl: cream circle with initial
  avatarFallback: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: 'rgba(255,234,158,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    color: '#FFEA9E',
  },
  // info column: fills remaining width
  infoColumn: {
    flex: 1,
    gap: 2,
  },
  // name: Montserrat 700, cream
  name: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 13,
    color: '#FFEA9E',
  },
  // subtitle: Montserrat 400, ~12px, white
  subtitle: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    color: '#FFFFFF',
  },
});
