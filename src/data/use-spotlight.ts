import { useQuery } from '@tanstack/react-query';
import { fetchSpotlight } from './kudos-queries-stats';
import { queryKeys } from './query-keys';
import type { SpotlightData } from './kudos-types';

export interface UseSpotlightResult {
  spotlight: SpotlightData | undefined;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  refetch: () => void;
}

/**
 * Spotlight board data (B.6/B.7):
 * - totalKudos for the "388 KUDOS" counter
 * - names[] for the word-cloud (weight = kudos_received_count, capped at 200)
 */
export function useSpotlight(): UseSpotlightResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.spotlight(),
    queryFn: fetchSpotlight,
  });

  return {
    spotlight: data,
    isLoading,
    isError,
    isEmpty: !isLoading && !isError && (data?.names.length ?? 0) === 0,
    refetch,
  };
}
