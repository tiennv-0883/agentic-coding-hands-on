/**
 * Fetch a single kudo by id for the View-kudo detail screen.
 * Disabled when no id is provided. Returns the mapped KudosView (or null).
 */
import { useQuery } from '@tanstack/react-query';
import { fetchKudoById } from './kudos-queries-feed';
import { queryKeys } from './query-keys';
import type { KudosView } from './kudos-types';

export interface UseKudoDetailResult {
  kudo: KudosView | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export function useKudoDetail(kudoId: string): UseKudoDetailResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.kudoDetail(kudoId),
    queryFn: () => fetchKudoById(kudoId),
    enabled: kudoId.length > 0,
    staleTime: 30_000,
  });

  return {
    kudo: data ?? null,
    isLoading,
    isError,
    refetch,
  };
}
