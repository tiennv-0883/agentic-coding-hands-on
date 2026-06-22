import { useQuery } from '@tanstack/react-query';
import { fetchUnreadNotificationCount } from './queries';
import { queryKeys } from './query-keys';

export interface UseUnreadCountResult {
  unreadCount: number;
  hasUnread: boolean;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Fetch the current user's unread notification count.
 * Refreshes on app focus (on-focus refetch, KISS — no realtime per clarification).
 * Drives TC_GUI_005 (unread badge visibility).
 */
export function useUnreadCount(): UseUnreadCountResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.unreadCount(),
    queryFn: fetchUnreadNotificationCount,
    // Re-fetch when the app comes back to the foreground (AppState active).
    // react-query maps React Native's AppState via the focusManager configured
    // in the provider setup; refetchOnWindowFocus is the standard toggle.
    refetchOnWindowFocus: true,
  });

  const count = data ?? 0;

  return {
    unreadCount: count,
    hasUnread: count > 0,
    isLoading,
    isError,
    refetch,
  };
}
