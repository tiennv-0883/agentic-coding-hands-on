import { useQuery } from '@tanstack/react-query';
import { fetchAllKudos } from './kudos-queries-feed';
import { queryKeys } from './query-keys';
import type { KudosFilter, FetchAllKudosOpts, KudosView } from './kudos-types';

export interface UseAllKudosResult {
  kudos: KudosView[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  refetch: () => void;
}

/**
 * Paginated all-kudos feed (C.3), created_at DESC.
 * Each filter+page combination gets its own cache entry.
 */
export function useAllKudos(
  filter?: KudosFilter,
  opts?: FetchAllKudosOpts,
): UseAllKudosResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.allKudos(filter, opts?.page),
    queryFn: () => fetchAllKudos(filter, opts),
  });

  return {
    kudos: data ?? [],
    isLoading,
    isError,
    isEmpty: !isLoading && !isError && (data?.length ?? 0) === 0,
    refetch,
  };
}
