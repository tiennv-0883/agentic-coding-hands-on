import { useQuery } from '@tanstack/react-query';
import { fetchHighlightKudos } from './kudos-queries-feed';
import { queryKeys } from './query-keys';
import type { KudosFilter, KudosView } from './kudos-types';

export interface UseHighlightKudosResult {
  kudos: KudosView[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  refetch: () => void;
}

/**
 * Top-5 kudos by heart_count DESC for the highlight carousel (B.2).
 * Filter params are included in the cache key — distinct entries per filter combo.
 */
export function useHighlightKudos(filter?: KudosFilter): UseHighlightKudosResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.highlightKudos(filter),
    queryFn: () => fetchHighlightKudos(filter),
  });

  return {
    kudos: data ?? [],
    isLoading,
    isError,
    isEmpty: !isLoading && !isError && (data?.length ?? 0) === 0,
    refetch,
  };
}
