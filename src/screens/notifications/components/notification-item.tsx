import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';
import type {
  NotificationType,
  NotificationView,
} from '../../../data/notification-types';

const FONT = 'Montserrat';

/** Per-type accent colour + glyph (placeholder for real icon assets). */
const TYPE_ICON: Record<NotificationType, { glyph: string; color: string }> = {
  kudos_received: { glyph: '✉️', color: '#4A90E2' },
  heart_received: { glyph: '❤️', color: '#FF6B9D' },
  secret_box: { glyph: '🎁', color: '#3DD68C' },
  level_up: { glyph: '⭐', color: '#FFD60A' },
  content_hidden: { glyph: '⚠️', color: '#FFD60A' },
  badge_collected: { glyph: '🛡️', color: '#4A90E2' },
  review_request: { glyph: '✏️', color: '#A78BFA' },
};

interface NotificationItemProps {
  item: NotificationView;
  /** Pre-rendered, localised message text. */
  message: string;
  /** Pre-formatted relative time. */
  time: string;
  onPress: () => void;
  /** Inline "Tiêu chuẩn cộng đồng" link handler (content_hidden type only). */
  onPressStandards: () => void;
}

/**
 * One notification row — node mms_B.1_Noti. Type icon (left) + message + relative
 * time (right) + unread red dot. The content_hidden type adds an inline link to
 * the community-standards screen.
 */
export function NotificationItem({
  item,
  message,
  time,
  onPress,
  onPressStandards,
}: NotificationItemProps): React.JSX.Element {
  const { t } = useTranslation();
  // Fallback guards against an unknown/future type reaching the UI.
  const icon = TYPE_ICON[item.type] ?? TYPE_ICON.kudos_received;

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={message}
      activeOpacity={0.7}>
      <View style={[styles.iconWrap, { borderColor: icon.color }]}>
        <Text style={styles.iconGlyph}>{icon.glyph}</Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.message, item.isUnread && styles.messageUnread]}>
          {message}
        </Text>

        {item.type === 'content_hidden' ? (
          <TouchableOpacity
            onPress={onPressStandards}
            accessibilityRole="link"
            accessibilityLabel={t('notifications.community_standards_link')}>
            <Text style={styles.link}>
              {t('notifications.community_standards_link')} ↗
            </Text>
          </TouchableOpacity>
        ) : null}

        <Text style={styles.time}>{time}</Text>
      </View>

      {item.isUnread ? <View style={styles.dot} testID="unread-dot" /> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 4,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(153,140,95,0.25)',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  iconGlyph: {
    fontSize: 18,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  message: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.85)',
  },
  messageUnread: {
    fontWeight: '600',
    color: '#FFFFFF',
  },
  link: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: '#FFEA9E',
    textDecorationLine: 'underline',
  },
  time: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(255,255,255,0.5)',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4D4F',
    marginTop: 6,
  },
});
