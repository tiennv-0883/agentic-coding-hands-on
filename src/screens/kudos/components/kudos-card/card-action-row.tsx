import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import { COLORS, styles } from './kudos-card.styles';

// Arrow icon for "Xem chi tiết" button (node 89:3026 arrow 12x12)
const ARROW_ICON = require('../../../../assets/home/mm_media_icon.png');
// Heart icon — solid red; grey tint applied when not liked
const HEART_ICON = require('../../../../assets/kudos/ic-heart.png');
// Copy link chain icon — dark
const COPY_ICON = require('../../../../assets/kudos/ic-copy.png');

/**
 * Format a heart count with Vietnamese dot-thousand separator.
 * 1000 → "1.000", 999 → "999", 12500 → "12.500"
 */
export function formatHeartCount(n: number): string {
  // Intl not guaranteed on older RN Hermes builds → manual fallback
  try {
    return new Intl.NumberFormat('vi-VN').format(n);
  } catch {
    // Manual dot-separator fallback
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
}

interface ActionRowProps {
  heartCount: number;
  liked: boolean;
  likeDisabled?: boolean;
  onHeart?: () => void;
  onCopyLink?: () => void;
  onDetail?: () => void;
}

/**
 * Action row — node 89:2972, row 250×24 space-between align center.
 * Left: heart count + heart icon (grey inactive / red #D4271D active).
 * Right: Copy Link button (node 89:3019, 79×24) + Xem chi tiết button (node 89:3026, 90×24).
 */
export function CardActionRow({
  heartCount,
  liked,
  likeDisabled = false,
  onHeart,
  onCopyLink,
  onDetail,
}: ActionRowProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.actionRow}>
      {/* Hearts — node 89:2973: count text + 16×16 heart icon */}
      <TouchableOpacity
        style={styles.heartCluster}
        onPress={onHeart}
        disabled={likeDisabled || !onHeart}
        accessibilityRole="button"
        accessibilityLabel={`${formatHeartCount(heartCount)} likes`}
        accessibilityState={{ selected: liked }}>
        <Text style={styles.heartCount}>{formatHeartCount(heartCount)}</Text>
        {/* Heart icon — ic-heart.png; tap toggles: red #D4271D when liked, grey when not */}
        <Image
          source={HEART_ICON}
          style={styles.heartIcon}
          resizeMode="contain"
          tintColor={liked ? COLORS.red : COLORS.grey}
          accessibilityElementsHidden
        />
      </TouchableOpacity>

      {/* Button group — node 89:2976 */}
      <View style={styles.buttonGroup}>
        {/* Copy Link — node 89:3019: text LEFT, icon RIGHT (children 89:3020 text → 89:3023 icon) */}
        <TouchableOpacity
          style={styles.copyBtn}
          onPress={onCopyLink}
          accessibilityRole="button"
          accessibilityLabel={t('kudos.card.copy_link')}>
          <Text style={styles.btnLabel}>{t('kudos.card.copy_link')}</Text>
          <Image
            source={COPY_ICON}
            style={styles.btnIcon}
            resizeMode="contain"
            tintColor={COLORS.dark}
            accessibilityElementsHidden
          />
        </TouchableOpacity>

        {/* Xem chi tiết — node 89:3026: 90×24, text + arrow.
            Hidden when no handler (e.g. the View-kudo detail screen itself). */}
        {onDetail ? (
          <TouchableOpacity
            style={styles.detailBtn}
            onPress={onDetail}
            accessibilityRole="button"
            accessibilityLabel={t('kudos.card.view_detail')}>
            <Text style={styles.btnLabel}>{t('kudos.card.view_detail')}</Text>
            <Image
              source={ARROW_ICON}
              style={styles.btnIcon}
              resizeMode="contain"
              tintColor={COLORS.dark}
              accessibilityElementsHidden
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}
