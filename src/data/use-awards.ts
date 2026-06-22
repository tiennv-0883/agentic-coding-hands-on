import { useQuery } from '@tanstack/react-query';
import { fetchAwards } from './queries';
import { queryKeys } from './query-keys';
import type { Award } from './types';

export interface UseAwardsResult {
  awards: Award[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  refetch: () => void;
}

/**
 * Fetch and cache the awards list.
 * Exposes loading / empty / error / refetch states for TC_GUI_002-004 / TC_FUN_003.
 */
export function useAwards(): UseAwardsResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.awards(),
    queryFn: fetchAwards,
  });

  return {
    awards: data ?? [],
    isLoading,
    isError,
    isEmpty: !isLoading && !isError && (data?.length ?? 0) === 0,
    refetch,
  };
}
