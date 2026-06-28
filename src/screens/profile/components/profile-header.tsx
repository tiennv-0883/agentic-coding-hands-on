import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FONT = 'Montserrat';

// Achievement badge images (label baked into the artwork), keyed by tier label.
const BADGE_IMAGES: Record<string, ReturnType<typeof require>> = {
  'Legend Hero': require('../../../assets/kudos/mm_media_legend.png'),
  'Rising Hero': require('../../../assets/kudos/mm_media_rising.png'),
};

interface ProfileHeaderProps {
  fullName: string;
  roleCode: string;
  avatarUrl: string | null;
  badge?: string;
  /** Tapping the avatar opens the Account screen (logout). */
  onAvatarPress?: () => void;
}

/**
 * Profile info block — node mms_1.1_member (6885:10339).
 * Centered avatar (circle) + full name (gold) + team code + achievement badge.
 * Avatar falls back to the first initial when there's no avatar_url.
 */
export function ProfileHeader({
  fullName,
  roleCode,
  avatarUrl,
  badge,
  onAvatarPress,
}: ProfileHeaderProps): React.JSX.Element {
  const badgeImage = badge ? BADGE_IMAGES[badge] : undefined;

  const avatarContent = avatarUrl ? (
    <Image
      source={{ uri: avatarUrl }}
      style={styles.avatar}
      testID="profile-avatar"
    />
  ) : (
    <View style={styles.avatarFallback}>
      <Text style={styles.avatarInitial}>
        {(fullName.charAt(0) || '?').toUpperCase()}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {onAvatarPress ? (
        <TouchableOpacity
          onPress={onAvatarPress}
          accessibilityRole="button"
          accessibilityLabel="Account"
          activeOpacity={0.8}>
          {avatarContent}
        </TouchableOpacity>
      ) : (
        avatarContent
      )}

      <Text style={styles.name} numberOfLines={2}>
        {fullName}
      </Text>

      <View style={styles.metaRow}>
        {roleCode ? <Text style={styles.role}>{roleCode}</Text> : null}
        {badge ? (
          badgeImage ? (
            <Image
              source={badgeImage}
              style={styles.badge}
              resizeMode="contain"
              accessibilityLabel={badge}
            />
          ) : (
            <Text style={styles.badgeText}>{badge}</Text>
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#2E3940',
    borderWidth: 2,
    borderColor: '#FFEA9E',
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#2E3940',
    borderWidth: 2,
    borderColor: '#FFEA9E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 32,
    color: '#FFEA9E',
  },
  name: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 26,
    color: '#FFEA9E',
    textAlign: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  role: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  badge: {
    height: 18,
    width: 72,
  },
  badgeText: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 11,
    color: '#FFEA9E',
  },
});
