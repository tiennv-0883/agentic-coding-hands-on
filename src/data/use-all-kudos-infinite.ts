/**
 * Infinite-scroll all-kudos feed for the full-screen "All Kudos" page.
 * Pages fetchAllKudos (created_at DESC) in batches; flattens into one list.
 * The Kudos-tab section uses the single-page useAllKudos; this is the paginated
 * full-screen variant.
 */
import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchAllKudos } from './kudos-queries-feed';
import { queryKeys } from './query-keys';
import type { KudosFilter, KudosView } from './kudos-types';

export const ALL_KUDOS_PAGE_SIZE = 10;

export interface UseAllKudosInfiniteResult {
  kudos: KudosView[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refetch: () => void;
}

export function useAllKudosInfinite(
  filter?: KudosFilter,
): UseAllKudosInfiniteResult {
  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: queryKeys.allKudosInfinite(filter),
    queryFn: ({ pageParam }) =>
      fetchAllKudos(filter, { page: pageParam, limit: ALL_KUDOS_PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === ALL_KUDOS_PAGE_SIZE ? allPages.length : undefined,
    staleTime: 30_000,
  });

  const kudos = data?.pages.flat() ?? [];

  return {
    kudos,
    isLoading,
    isError,
    isEmpty: !isLoading && !isError && kudos.length === 0,
    isFetchingNextPage,
    hasNextPage: hasNextPage ?? false,
    fetchNextPage,
    refetch,
  };
}
