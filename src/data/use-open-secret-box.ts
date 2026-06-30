/**
 * Open one secret box via the open_secret_box() RPC. The server opens the
 * caller's oldest unopened box, assigns a random reward, and returns the reward
 * + remaining unopened count. On success the personal-stats query is invalidated
 * so the opened/unopened counts refresh.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';

/** Prize kind from the server: a physical gift, a badge, or null (no box). */
export type PrizeKind = 'gift' | 'badge' | null;

export interface OpenSecretBoxResult {
  /** What was won: 'gift' (no icon) | 'badge' (adds to collection) | null. */
  kind: PrizeKind;
  /** Badge name when kind === 'badge'; null for gifts / no box. */
  reward: string | null;
  /** Remaining unopened boxes after this open. */
  remaining: number;
}

async function openSecretBox(): Promise<OpenSecretBoxResult> {
  const { data, error } = await supabase.rpc('open_secret_box');
  if (error) throw error;
  const result = data as {
    kind?: PrizeKind;
    reward: string | null;
    remaining: number;
  } | null;
  return {
    kind: result?.kind ?? null,
    reward: result?.reward ?? null,
    remaining: result?.remaining ?? 0,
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
      // Refresh the opened/unopened counts AND the current sunner (its
      // collected_icons read-model updates when a badge is won → Profile
      // icon-collection reflects it immediately).
      queryClient.invalidateQueries({ queryKey: queryKeys.personalStats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.currentSunner() });
    },
  });
  return { openAsync: mutateAsync, isOpening: isPending };
}
