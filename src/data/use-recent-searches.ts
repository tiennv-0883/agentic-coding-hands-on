/**
 * React-query hooks for the current user's recent sunner searches.
 * - useRecentSearches: read (≤5, most-recent first)
 * - useRecordRecentSearch: upsert/bump when a sunner profile is opened
 * - useRemoveRecentSearch: delete one item (X button)
 * Mutations invalidate the recent-searches query so the list stays fresh.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from './query-keys';
import {
  fetchRecentSearches,
  recordRecentSearch,
  removeRecentSearch,
} from './recent-searches';
import type { SearchSunnerItem } from './use-search-sunners-paged';

export interface UseRecentSearchesResult {
  recent: SearchSunnerItem[];
  isLoading: boolean;
}

export function useRecentSearches(): UseRecentSearchesResult {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.recentSearches(),
    queryFn: fetchRecentSearches,
    staleTime: 30_000,
  });

  return { recent: data ?? [], isLoading };
}

export function useRecordRecentSearch(): (sunnerId: string) => void {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: recordRecentSearch,
    onError: err => {
      // Fire-and-forget: navigation is not gated on this. Log for diagnostics.
      console.warn('Failed to record recent search:', err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recentSearches() });
    },
  });
  return mutate;
}

export function useRemoveRecentSearch(): (sunnerId: string) => void {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: removeRecentSearch,
    // Optimistic removal for instant feedback; roll back if the server fails.
    onMutate: async (sunnerId: string) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.recentSearches() });
      const previous = queryClient.getQueryData<SearchSunnerItem[]>(
        queryKeys.recentSearches(),
      );
      queryClient.setQueryData<SearchSunnerItem[]>(
        queryKeys.recentSearches(),
        old => (old ?? []).filter(item => item.id !== sunnerId),
      );
      return { previous };
    },
    onError: (_err, _sunnerId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.recentSearches(), context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recentSearches() });
    },
  });
  return mutate;
}
