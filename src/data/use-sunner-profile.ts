/**
 * Profile of an arbitrary sunner by id (Other Profile screen header).
 * Same shape/derivation as the current-user profile; selected by sunners.id.
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';
import {
  SUNNER_PROFILE_SELECT,
  mapSunnerRowToProfile,
  type CurrentSunnerProfile,
} from './use-current-sunner';

export type SunnerProfile = CurrentSunnerProfile;

async function fetchSunnerById(
  sunnerId: string,
): Promise<SunnerProfile | null> {
  const { data, error } = await supabase
    .from('sunners')
    .select(SUNNER_PROFILE_SELECT)
    .eq('id', sunnerId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapSunnerRowToProfile(data);
}

export interface UseSunnerProfileResult {
  profile: SunnerProfile | null;
  isLoading: boolean;
  isError: boolean;
}

export function useSunnerProfile(sunnerId: string): UseSunnerProfileResult {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.sunnerProfile(sunnerId),
    queryFn: () => fetchSunnerById(sunnerId),
    enabled: sunnerId.length > 0,
    staleTime: 60_000,
  });

  return {
    profile: data ?? null,
    isLoading,
    isError,
  };
}
