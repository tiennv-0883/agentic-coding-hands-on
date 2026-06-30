import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import { COLORS, FONT } from './kudos-card.styles';

// Give→receive connector arrow (node 89:2952→89:2953, 16x16) — dark navy asset
const ARROW_ICON = require('../../../../assets/kudos/ic-araw-right.png');

// Badge image assets — pill images with baked text
const BADGE_IMAGES: Record<string, ReturnType<typeof require>> = {
  'New Hero': require('../../../../assets/home/figma/ic-new-hero.png'),
  'Super Hero': require('../../../../assets/home/figma/ic-super-hero.png'),
  'Legend Hero': require('../../../../assets/kudos/mm_media_legend.png'),
  'Rising Hero': require('../../../../assets/kudos/mm_media_rising.png'),
};

export type StarTier = 0 | 1 | 2 | 3;

export interface PersonProps {
  name: string;
  roleCode: string;
  badge?: string;
  avatarUrl?: string;
  /** Receiver only: filled star count (hoa thị) 1/2/3 by kudos tier */
  starTier?: StarTier;
  /** Mask name/avatar when anonymous sender (feed variant) */
  anonymous?: boolean;
  onPress?: () => void;
}

/** Sender/receiver block — node 89:2951/89:2954, column 109 center gap 8. */
function PersonBlock({
  name,
  roleCode,
  badge,
  avatarUrl,
  starTier = 0,
  anonymous = false,
  onPress,
}: PersonProps): React.JSX.Element {
  const { t } = useTranslation();
  // Anonymous: show the chosen nickname (passed in `name`) + an "anonymous
  // sender" subtitle, with a masked (default) avatar.
  const displayName = name;
  const displayAvatar = anonymous ? null : avatarUrl;

  return (
    <TouchableOpacity
      style={personStyles.block}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={displayName}>
      {/* Avatar 24x24 rounded — node mm_media_img */}
      <View style={personStyles.avatarWrap}>
        {displayAvatar ? (
          <Image
            source={{ uri: displayAvatar }}
            style={personStyles.avatar}
            resizeMode="cover"
          />
        ) : (
          <View style={[personStyles.avatar, personStyles.avatarPlaceholder]}>
            <Text style={personStyles.avatarInitial}>
              {anonymous ? '?' : (name[0] ?? '?').toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      {/* Info column — node 89:2599, gap 4 */}
      <View style={personStyles.info}>
        <Text style={personStyles.name} numberOfLines={1}>{displayName}</Text>
        {/* Code + badge on ONE row (node 89:2599 second child).
            Anonymous sender shows an "anonymous sender" subtitle instead. */}
        {anonymous ? (
          <Text style={personStyles.role} numberOfLines={1}>
            {t('kudos.card.anonymous_sender')}
          </Text>
        ) : (
          <View style={personStyles.roleRow}>
            <Text style={personStyles.role} numberOfLines={1}>
              {roleCode}
            </Text>
            {badge ? (
              BADGE_IMAGES[badge] ? (
                <Image
                  source={BADGE_IMAGES[badge]}
                  style={personStyles.badge}
                  resizeMode="contain"
                  accessibilityLabel={badge}
                />
              ) : (
                <Text style={personStyles.role} numberOfLines={1}>{badge}</Text>
              )
            ) : null}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

/** Give/receive row — node 89:2950: row 250×62 gap 8 align center. */
export function CardPersonRow({
  sender,
  receiver,
  isAnonymous,
  onSenderPress,
  onReceiverPress,
}: {
  sender: PersonProps;
  receiver: PersonProps;
  isAnonymous?: boolean;
  onSenderPress?: () => void;
  onReceiverPress?: () => void;
}): React.JSX.Element {
  return (
    <View style={personStyles.row}>
      <PersonBlock {...sender} anonymous={isAnonymous} onPress={onSenderPress} />

      {/* Transfer arrow — node 89:2952→89:2953: ic-araw-right.png (dark navy, no tint) */}
      <Image
        source={ARROW_ICON}
        style={personStyles.arrow}
        resizeMode="contain"
        accessibilityElementsHidden
      />

      <PersonBlock {...receiver} onPress={onReceiverPress} />
    </View>
  );
}

const personStyles = StyleSheet.create({
  // Row: flex to fill width, gap 8. Top-align so the two avatars + names line up
  // on the same row even if one block is slightly taller (design 89:2950).
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    flex: 1,
  },

  // Person block: column ~109 center gap 8, flex 1 for equal split
  block: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },

  // Avatar wrapper for shadow/clip
  avatarWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },

  // Avatar image: 24x24 circle (node mm_media_img)
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },

  avatarPlaceholder: {
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarInitial: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 10,
    color: COLORS.dark,
  },

  // Info column: gap 4, node 89:2599
  info: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    width: '100%',
  },

  // Code + badge on one row — node 89:2599 second child
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },

  // Name: truncated, Montserrat 500 10px dark
  name: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 10,
    lineHeight: 14,
    color: COLORS.dark,
    textAlign: 'center',
  },

  // Role code + badge: Montserrat 400 10px grey
  role: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 14,
    color: COLORS.grey,
    textAlign: 'center',
  },

  // Badge pill image — height 14, width auto via aspectRatio (contain handles it)
  badge: {
    height: 14,
    width: 56,
  },

  // Star tier: cream stars ★
  stars: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 14,
    color: COLORS.cream,
    textAlign: 'center',
    letterSpacing: 1,
  },

  // Arrow icon: 16x16, node 89:2953
  arrow: {
    width: 16,
    height: 16,
    flexShrink: 0,
  },
});
