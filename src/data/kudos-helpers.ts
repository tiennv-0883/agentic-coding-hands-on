/**
 * Shared helpers used by kudos-queries-feed.ts and kudos-queries-stats.ts.
 * Extracted here to eliminate duplication (DRY).
 */
import { supabase } from '../lib/supabase';

/**
 * Resolve the `sunners.id` (UUID) for the currently authenticated user.
 * Returns null if the user is not authenticated or has no sunners row.
 */
export async function getCurrentSunnerId(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('sunners')
    .select('id')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (error) throw error;
  return data?.id ?? null;
}

/**
 * Return the set of kudo IDs (from the provided list) that the current user
 * has liked. Returns an empty set if the user is not authenticated or the
 * input list is empty.
 */
export async function getLikedKudoIds(kudoIds: string[]): Promise<Set<string>> {
  if (kudoIds.length === 0) return new Set();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Set();

  const { data, error } = await supabase
    .from('kudo_hearts')
    .select('kudo_id')
    .eq('user_id', user.id)
    .in('kudo_id', kudoIds);

  if (error) throw error;
  return new Set((data ?? []).map(r => r.kudo_id as string));
}
