/**
 * Current authenticated sunner's profile (Profile screen header):
 * name, team/role code, avatar, and Hero badge derived from
 * unique_sender_count. RLS scopes the row to auth.uid().
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';
import { toBadgeLabel } from './kudos-map';

export interface CurrentSunnerProfile {
  id: string;
  fullName: string;
  roleCode: string;
  /** Department name (e.g. "CEVC3") — shown as the "Phòng ban" line. */
  departmentName: string;
  avatarUrl: string | null;
  /** "New/Rising/Super/Legend Hero" | undefined — derived from unique senders. */
  badge?: string;
  /** Total kudos received (authoritative count; not capped by any list limit). */
  kudosReceivedCount?: number;
  /** Achievement-badge names earned via Secret Boxes (e.g. "Stay Gold"). */
  collectedIcons: string[];
}

/** Columns selected for a sunner profile (own or other). */
export const SUNNER_PROFILE_SELECT =
  'id, full_name, role_code, avatar_url, kudos_received_count, unique_sender_count, collected_icons, department:departments(name)';

/** Map a raw sunners row → CurrentSunnerProfile (shared by own + other profile). */
export function mapSunnerRowToProfile(
  data: Record<string, unknown>,
): CurrentSunnerProfile {
  // Supabase returns a to-one join as an object or a single-element array.
  const deptRaw = data.department as
    | { name?: string }
    | { name?: string }[]
    | null
    | undefined;
  const dept = Array.isArray(deptRaw) ? deptRaw[0] : deptRaw;

  return {
    id: data.id as string,
    fullName: (data.full_name as string) ?? '',
    roleCode: (data.role_code as string | null) ?? '',
    departmentName: dept?.name ?? '',
    avatarUrl: (data.avatar_url as string | null) ?? null,
    badge: toBadgeLabel((data.unique_sender_count as number) ?? 0),
    kudosReceivedCount: (data.kudos_received_count as number) ?? 0,
    collectedIcons: (data.collected_icons as string[] | null) ?? [],
  };
}

async function fetchCurrentSunner(): Promise<CurrentSunnerProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('sunners')
    .select(SUNNER_PROFILE_SELECT)
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapSunnerRowToProfile(data);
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
