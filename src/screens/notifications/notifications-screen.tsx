/**
 * Notifications screen — node 6885:9370 ([iOS] Notifications).
 * Lists the current user's notifications (7 types), each with a type icon,
 * localised message, relative time and an unread dot. "Đánh dấu đọc tất cả"
 * marks every unread row read. Tapping an item marks it read and navigates to
 * the type's destination (kudo detail / secret box / profile / community rules).
 */
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const HERO_BG = require('../../assets/home/hero-bg.png');
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import type { AppStackNavigationProp } from '../../navigation/types';
import { useNotifications } from '../../data/use-notifications';
import { useMarkNotificationsRead } from '../../data/use-mark-notifications-read';
import type { NotificationView } from '../../data/notification-types';
import { NotificationItem } from './components/notification-item';
import { renderNotificationMessage } from './render-notification-message';
import { formatRelativeTime } from './relative-time';
import { styles } from './notifications-screen.styles';

export function NotificationsScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<AppStackNavigationProp>();
  const { notifications, isLoading, isError, refetch } = useNotifications();
  const { markAll, markOne, isMarking } = useMarkNotificationsRead();

  const navigateFor = useCallback(
    (item: NotificationView) => {
      switch (item.type) {
        case 'kudos_received':
        case 'heart_received':
        case 'content_hidden':
          if (item.targetId) {
            navigation.navigate('KudosDetail', { kudosId: item.targetId });
          }
          return;
        case 'secret_box':
          navigation.navigate('SecretBox');
          return;
        case 'level_up':
        case 'badge_collected':
          navigation.navigate('MainTabs', { screen: 'Profile' });
          return;
        case 'review_request':
        default:
          // No admin-review screen yet — no-op (see plan: out of scope).
          return;
      }
    },
    [navigation],
  );

  const onPressItem = useCallback(
    (item: NotificationView) => {
      if (item.isUnread) void markOne(item.id).catch(() => undefined);
      navigateFor(item);
    },
    [markOne, navigateFor],
  );

  const onPressStandards = useCallback(() => {
    navigation.navigate('CommunityStandards');
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }: { item: NotificationView }) => (
      <NotificationItem
        item={item}
        message={renderNotificationMessage(item.type, item.params, t)}
        time={formatRelativeTime(item.createdAt, t)}
        onPress={() => onPressItem(item)}
        onPressStandards={onPressStandards}
      />
    ),
    [t, onPressItem, onPressStandards],
  );

  return (
    <View style={styles.root}>
      <Image source={HERO_BG} style={styles.heroBg} resizeMode="stretch" accessibilityElementsHidden />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.chevron}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('notifications.header')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <TouchableOpacity
        style={styles.markAll}
        onPress={() => void markAll().catch(() => undefined)}
        disabled={isMarking}
        accessibilityRole="button"
        accessibilityState={{ disabled: isMarking }}
        accessibilityLabel={t('notifications.mark_all_read')}>
        <Text style={styles.markAllText}>≡ {t('notifications.mark_all_read')}</Text>
      </TouchableOpacity>

      {isLoading ? (
        <ActivityIndicator
          style={styles.center}
          color="#FFEA9E"
          accessibilityLabel={t('notifications.header')}
        />
      ) : isError ? (
        <TouchableOpacity style={styles.center} onPress={() => refetch()}>
          <Text style={styles.stateText}>{t('notifications.error')}</Text>
        </TouchableOpacity>
      ) : notifications.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.stateText}>{t('notifications.empty')}</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={n => n.id}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
