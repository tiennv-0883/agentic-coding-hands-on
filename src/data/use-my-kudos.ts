/**
 * Hook for the Profile screen's Kudos list — current user's received/sent kudos.
 */
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './query-keys';
import {
  fetchMyKudos,
  fetchKudosForSunner,
  type MyKudosMode,
} from './kudos-queries-profile';
import type { KudosView } from './kudos-types';

export interface UseMyKudosResult {
  kudos: KudosView[];
  isLoading: boolean;
  isError: boolean;
}

export function useMyKudos(mode: MyKudosMode): UseMyKudosResult {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.myKudos(mode),
    queryFn: () => fetchMyKudos(mode),
    staleTime: 30_000,
  });

  return {
    kudos: data ?? [],
    isLoading,
    isError,
  };
}

/** Kudos for a specific sunner (Other Profile). Defaults to received. */
export function useSunnerKudos(
  sunnerId: string,
  mode: MyKudosMode = 'received',
): UseMyKudosResult {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.sunnerKudos(sunnerId, mode),
    queryFn: () => fetchKudosForSunner(sunnerId, mode),
    enabled: sunnerId.length > 0,
    staleTime: 30_000,
  });

  return {
    kudos: data ?? [],
    isLoading,
    isError,
  };
}
