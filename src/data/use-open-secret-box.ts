/**
 * Open one secret box via the open_secret_box() RPC. The server opens the
 * caller's oldest unopened box, assigns a random reward, and returns the reward
 * + remaining unopened count. On success the personal-stats query is invalidated
 * so the opened/unopened counts refresh.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';

export interface OpenSecretBoxResult {
  /** Reward icon name (e.g. "Stay Gold"), or null when no new icon was awarded. */
  reward: string | null;
  /** Remaining unopened boxes after this open. */
  remaining: number;
  /** True when the box opened but all 6 icons are already collected (no new icon). */
  allCollected: boolean;
}

async function openSecretBox(): Promise<OpenSecretBoxResult> {
  const { data, error } = await supabase.rpc('open_secret_box');
  if (error) throw error;
  const result = data as {
    reward: string | null;
    remaining: number;
    all_collected?: boolean;
  } | null;
  return {
    reward: result?.reward ?? null,
    remaining: result?.remaining ?? 0,
    allCollected: result?.all_collected ?? false,
  };
}

export interface UseOpenSecretBoxResult {
  openAsync: () => Promise<OpenSecretBoxResult>;
  isOpening: boolean;
}

export function useOpenSecretBox(): UseOpenSecretBoxResult {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: openSecretBox,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.personalStats() });
    },
  });
  return { openAsync: mutateAsync, isOpening: isPending };
}
