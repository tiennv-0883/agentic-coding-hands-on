/**
 * Current user's notification list (Notifications screen). RLS scopes rows to
 * auth.uid(); newest first, capped. Mirrors useUnreadCount's on-focus refetch
 * (no realtime per project convention).
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';
import {
  NOTIFICATION_SELECT,
  mapNotificationRow,
  type NotificationView,
  type RawNotificationRow,
} from './notification-types';

const MAX_NOTIFICATIONS = 50;

async function fetchNotifications(): Promise<NotificationView[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select(NOTIFICATION_SELECT)
    .order('created_at', { ascending: false })
    .limit(MAX_NOTIFICATIONS);

  if (error) throw error;
  return ((data as RawNotificationRow[] | null) ?? []).map(mapNotificationRow);
}

export interface UseNotificationsResult {
  notifications: NotificationView[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export function useNotifications(): UseNotificationsResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.notifications(),
    queryFn: fetchNotifications,
    refetchOnWindowFocus: true,
  });

  return {
    notifications: data ?? [],
    isLoading,
    isError,
    refetch,
  };
}
