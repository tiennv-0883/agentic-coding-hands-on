/**
 * Hook for the Profile screen's Kudos list — current user's received/sent kudos.
 */
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './query-keys';
import {
  fetchMyKudos,
  fetchKudosForSunner,
  fetchKudosCountForSunner,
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

/**
 * Exact count of a sunner's received/sent kudos — matches the list source
 * (not the denormalized kudos_received_count score). Used by the Other Profile
 * "Đã nhận {n} kudos" pill.
 */
export function useSunnerKudosCount(
  sunnerId: string,
  mode: MyKudosMode = 'received',
): number {
  const { data } = useQuery({
    queryKey: queryKeys.sunnerKudosCount(sunnerId, mode),
    queryFn: () => fetchKudosCountForSunner(sunnerId, mode),
    enabled: sunnerId.length > 0,
    staleTime: 30_000,
  });
  return data ?? 0;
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
