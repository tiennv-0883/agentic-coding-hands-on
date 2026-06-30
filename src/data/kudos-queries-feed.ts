/**
 * Supabase query functions for the kudos feed (highlight + all kudos).
 * Each throws on error — QueryCache.onError handles routing.
 */
import { supabase } from '../lib/supabase';
import type {
  KudosFilter,
  FetchAllKudosOpts,
  KudosView,
  ToggleHeartResult,
  Hashtag,
  Department,
} from './kudos-types';
import { mapKudoToView } from './kudos-map';
import {
  getAuthUserId,
  getCurrentSunnerId,
  getLikedKudoIds,
} from './kudos-helpers';

// ─── feed queries ─────────────────────────────────────────────────────────────

/**
 * Fetch top 5 kudos by heart_count DESC for the highlight carousel.
 * Optionally filters by hashtag and/or department (AND-combined).
 */
export async function fetchHighlightKudos(filter?: KudosFilter): Promise<KudosView[]> {
  let query = supabase
    .from('kudos')
    .select(
      `id, sender_id, receiver_id, title, body, is_anonymous, anonymous_nickname,
       heart_count, photo_urls, status, created_at, deleted_at,
       sender:sunners!kudos_sender_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, unique_sender_count, department_id),
       receiver:sunners!kudos_receiver_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, unique_sender_count, department_id),
       kudo_hashtags(hashtag_id, hashtags(tag))`
    )
    .is('deleted_at', null)
    .eq('status', 'active')
    .order('heart_count', { ascending: false })
    .limit(5);

  if (filter?.hashtagId) {
    const { data: matchingKudoIds, error: htError } = await supabase
      .from('kudo_hashtags')
      .select('kudo_id')
      .eq('hashtag_id', filter.hashtagId);
    if (htError) throw htError;
    const ids = (matchingKudoIds ?? []).map(r => r.kudo_id as string);
    if (ids.length === 0) return [];
    query = query.in('id', ids);
  }

  if (filter?.departmentId) {
    const { data: matchingSunners, error: deptError } = await supabase
      .from('sunners')
      .select('id')
      .eq('department_id', filter.departmentId);
    if (deptError) throw deptError;
    const ids = (matchingSunners ?? []).map(r => r.id as string);
    if (ids.length === 0) return [];
    query = query.in('receiver_id', ids);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = data ?? [];
  // Resolve auth once, reuse for both lookups (avoids 2 auth round-trips per page).
  const authUserId = await getAuthUserId();
  const currentSunnerId = await getCurrentSunnerId(authUserId);
  const likedIds = await getLikedKudoIds(
    rows.map(r => r.id as string),
    authUserId,
  );

  return rows.map(row => mapKudoToView(row, currentSunnerId, likedIds));
}

/**
 * Fetch paginated kudos feed (created_at DESC, active + not deleted).
 */
export async function fetchAllKudos(
  filter?: KudosFilter,
  opts?: FetchAllKudosOpts,
): Promise<KudosView[]> {
  const page = opts?.page ?? 0;
  const limit = opts?.limit ?? 20;
  const from = page * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('kudos')
    .select(
      `id, sender_id, receiver_id, title, body, is_anonymous, anonymous_nickname,
       heart_count, photo_urls, status, created_at, deleted_at,
       sender:sunners!kudos_sender_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, unique_sender_count, department_id),
       receiver:sunners!kudos_receiver_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, unique_sender_count, department_id),
       kudo_hashtags(hashtag_id, hashtags(tag))`
    )
    .is('deleted_at', null)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range(from, to);

  if (filter?.hashtagId) {
    const { data: matchingKudoIds, error: htError } = await supabase
      .from('kudo_hashtags')
      .select('kudo_id')
      .eq('hashtag_id', filter.hashtagId);
    if (htError) throw htError;
    const ids = (matchingKudoIds ?? []).map(r => r.kudo_id as string);
    if (ids.length === 0) return [];
    query = query.in('id', ids);
  }

  if (filter?.departmentId) {
    const { data: matchingSunners, error: deptError } = await supabase
      .from('sunners')
      .select('id')
      .eq('department_id', filter.departmentId);
    if (deptError) throw deptError;
    const ids = (matchingSunners ?? []).map(r => r.id as string);
    if (ids.length === 0) return [];
    query = query.in('receiver_id', ids);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = data ?? [];
  // Resolve auth once, reuse for both lookups (avoids 2 auth round-trips per page).
  const authUserId = await getAuthUserId();
  const currentSunnerId = await getCurrentSunnerId(authUserId);
  const likedIds = await getLikedKudoIds(
    rows.map(r => r.id as string),
    authUserId,
  );

  return rows.map(row => mapKudoToView(row, currentSunnerId, likedIds));
}

/**
 * Fetch a single kudo by id with the same joins as the feed (sender/receiver/
 * hashtags) + the current user's liked state. Returns null when not found
 * (or hidden / soft-deleted). Used by the View-kudo detail screen.
 */
export async function fetchKudoById(kudoId: string): Promise<KudosView | null> {
  const { data, error } = await supabase
    .from('kudos')
    .select(
      `id, sender_id, receiver_id, title, body, is_anonymous, anonymous_nickname,
       heart_count, photo_urls, status, created_at, deleted_at,
       sender:sunners!kudos_sender_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, unique_sender_count, department_id),
       receiver:sunners!kudos_receiver_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, unique_sender_count, department_id),
       kudo_hashtags(hashtag_id, hashtags(tag))`
    )
    .eq('id', kudoId)
    .is('deleted_at', null)
    .eq('status', 'active')
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const authUserId = await getAuthUserId();
  const currentSunnerId = await getCurrentSunnerId(authUserId);
  const likedIds = await getLikedKudoIds([data.id as string], authUserId);

  return mapKudoToView(data, currentSunnerId, likedIds);
}

/** Fetch all hashtags for filter dropdowns. */
export async function fetchHashtags(): Promise<Hashtag[]> {
  const { data, error } = await supabase
    .from('hashtags')
    .select('id, tag')
    .order('tag', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Fetch all departments for filter dropdowns. */
export async function fetchDepartments(): Promise<Department[]> {
  const { data, error } = await supabase
    .from('departments')
    .select('id, name')
    .order('name', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/**
 * Atomically toggle a heart on a kudo via RPC.
 * Returns { liked, heart_count } from the DB function.
 */
export async function toggleHeart(kudoId: string): Promise<ToggleHeartResult> {
  const { data, error } = await supabase.rpc('toggle_heart', { p_kudo_id: kudoId });

  if (error) throw error;

  const result = data as { liked: boolean; heart_count: number };
  return { liked: result.liked, heart_count: result.heart_count };
}
