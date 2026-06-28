/**
 * Supabase query for the Profile screen's Kudos list — the current user's
 * received or sent kudos. Reuses mapKudoToView (same KudosView shape as the feed).
 * Each throws on error — QueryCache.onError handles routing.
 */
import { supabase } from '../lib/supabase';
import { mapKudoToView, type RawKudoRow } from './kudos-map';
import { getCurrentSunnerId, getLikedKudoIds } from './kudos-helpers';
import type { KudosView } from './kudos-types';

export type MyKudosMode = 'received' | 'sent';

/** Max kudos shown in the profile list (no infinite scroll — short list). */
const MAX_PROFILE_KUDOS = 20;

// Same joined projection the feed uses (sender/receiver/hashtags).
const KUDO_SELECT = `id, sender_id, receiver_id, title, body, is_anonymous, anonymous_nickname,
   heart_count, photo_urls, status, created_at, deleted_at,
   sender:sunners!kudos_sender_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, department_id),
   receiver:sunners!kudos_receiver_id_fkey(id, full_name, role_code, avatar_url, kudos_received_count, department_id),
   kudo_hashtags(hashtag_id, hashtags(tag))`;

/**
 * Fetch the current user's kudos, filtered by mode:
 *  - received → kudos where receiver is the current sunner
 *  - sent     → kudos where sender is the current sunner
 * Returns [] when the user has no sunners row.
 */
export async function fetchMyKudos(mode: MyKudosMode): Promise<KudosView[]> {
  const currentSunnerId = await getCurrentSunnerId();
  if (!currentSunnerId) return [];

  const column = mode === 'received' ? 'receiver_id' : 'sender_id';

  const { data, error } = await supabase
    .from('kudos')
    .select(KUDO_SELECT)
    .is('deleted_at', null)
    .eq('status', 'active')
    .eq(column, currentSunnerId)
    .order('created_at', { ascending: false })
    .limit(MAX_PROFILE_KUDOS);

  if (error) throw error;

  const rows = (data ?? []) as unknown as RawKudoRow[];
  const likedIds = await getLikedKudoIds(rows.map(r => r.id));

  return rows.map(row => mapKudoToView(row, currentSunnerId, likedIds));
}
