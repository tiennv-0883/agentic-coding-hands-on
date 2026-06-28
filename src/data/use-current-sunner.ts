/**
 * Current authenticated sunner's profile (Profile screen header):
 * name, team/role code, avatar, and achievement badge derived from
 * kudos_received_count. RLS scopes the row to auth.uid().
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';
import { toBadgeLabel } from './kudos-map';

export interface CurrentSunnerProfile {
  id: string;
  fullName: string;
  roleCode: string;
  avatarUrl: string | null;
  /** "Legend Hero" | "Rising Hero" | undefined — derived from received count. */
  badge?: string;
}

async function fetchCurrentSunner(): Promise<CurrentSunnerProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('sunners')
    .select('id, full_name, role_code, avatar_url, kudos_received_count')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id as string,
    fullName: (data.full_name as string) ?? '',
    roleCode: (data.role_code as string | null) ?? '',
    avatarUrl: (data.avatar_url as string | null) ?? null,
    badge: toBadgeLabel((data.kudos_received_count as number) ?? 0),
  };
}

export interface UseCurrentSunnerResult {
  profile: CurrentSunnerProfile | null;
  isLoading: boolean;
  isError: boolean;
}

export function useCurrentSunner(): UseCurrentSunnerResult {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.currentSunner(),
    queryFn: fetchCurrentSunner,
    staleTime: 60_000,
  });

  return {
    profile: data ?? null,
    isLoading,
    isError,
  };
}
