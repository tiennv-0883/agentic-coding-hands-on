import { useQuery } from '@tanstack/react-query';
import { fetchPersonalStats } from './kudos-queries-stats';
import { queryKeys } from './query-keys';
import type { PersonalStats } from './kudos-types';

export interface UsePersonalStatsResult {
  stats: PersonalStats | undefined;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  refetch: () => void;
}

/**
 * Personal stats for the current user (D.1 stats block):
 * received/sent counts, hearts received, secret-box opened/unopened.
 * RLS scopes all counts to auth.uid() — no client-side user id needed.
 */
export function usePersonalStats(): UsePersonalStatsResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.personalStats(),
    queryFn: fetchPersonalStats,
  });

  return {
    stats: data,
    isLoading,
    isError,
    isEmpty: !isLoading && !isError && data === undefined,
    refetch,
  };
}
