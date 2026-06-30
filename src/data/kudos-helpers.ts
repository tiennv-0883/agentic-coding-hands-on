/**
 * Shared helpers used by kudos-queries-feed.ts and kudos-queries-stats.ts.
 * Extracted here to eliminate duplication (DRY).
 */
import { supabase } from '../lib/supabase';

/** Resolve the current auth user id once (null if not authenticated). */
export async function getAuthUserId(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

/**
 * Resolve the `sunners.id` (UUID) for the currently authenticated user.
 * Returns null if the user is not authenticated or has no sunners row.
 * Pass `authUserId` to skip the auth.getUser() round-trip (e.g. when a caller
 * has already resolved it — see fetchAllKudos paging).
 */
export async function getCurrentSunnerId(
  authUserId?: string | null,
): Promise<string | null> {
  const userId = authUserId === undefined ? await getAuthUserId() : authUserId;
  if (!userId) return null;

  const { data, error } = await supabase
    .from('sunners')
    .select('id')
    .eq('auth_user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data?.id ?? null;
}

/**
 * Return the set of kudo IDs (from the provided list) that the current user
 * has liked. Returns an empty set if the user is not authenticated or the
 * input list is empty. Pass `authUserId` to skip the auth.getUser() round-trip.
 */
export async function getLikedKudoIds(
  kudoIds: string[],
  authUserId?: string | null,
): Promise<Set<string>> {
  if (kudoIds.length === 0) return new Set();

  const userId = authUserId === undefined ? await getAuthUserId() : authUserId;
  if (!userId) return new Set();

  const { data, error } = await supabase
    .from('kudo_hearts')
    .select('kudo_id')
    .eq('user_id', userId)
    .in('kudo_id', kudoIds);

  if (error) throw error;
  return new Set((data ?? []).map(r => r.kudo_id as string));
}
