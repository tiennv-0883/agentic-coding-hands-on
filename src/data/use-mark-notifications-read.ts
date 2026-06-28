/**
 * Mark notifications read. `markAll` clears every unread row for the user;
 * `markOne` clears a single notification (on tap). Both invalidate the list and
 * the unread-count badge. RLS (migration 0018 notif_update) scopes writes to
 * the caller's own rows.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';

async function markAllRead(): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .is('read_at', null);
  if (error) throw error;
}

async function markOneRead(id: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id)
    .is('read_at', null);
  if (error) throw error;
}

export interface UseMarkNotificationsReadResult {
  markAll: () => Promise<void>;
  markOne: (id: string) => Promise<void>;
  isMarking: boolean;
}

export function useMarkNotificationsRead(): UseMarkNotificationsReadResult {
  const queryClient = useQueryClient();

  const invalidate = (): void => {
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications() });
    queryClient.invalidateQueries({ queryKey: queryKeys.unreadCount() });
  };

  const allMutation = useMutation({ mutationFn: markAllRead, onSuccess: invalidate });
  const oneMutation = useMutation({ mutationFn: markOneRead, onSuccess: invalidate });

  return {
    markAll: allMutation.mutateAsync,
    markOne: oneMutation.mutateAsync,
    isMarking: allMutation.isPending || oneMutation.isPending,
  };
}
