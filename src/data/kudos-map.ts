/**
 * Maps a raw Supabase kudos row (with joined sender/receiver/kudo_hashtags)
 * to the KudosView view-model consumed by KudosCard.
 */
import type { KudosView, KudosViewPerson, KudosViewReceiver, StarTier } from './kudos-types';

// ─── star tier ────────────────────────────────────────────────────────────────

function toStarTier(kudosReceivedCount: number): StarTier {
  if (kudosReceivedCount >= 50) return 3;
  if (kudosReceivedCount >= 20) return 2;
  if (kudosReceivedCount >= 10) return 1;
  return 0;
}

// ─── badge label ──────────────────────────────────────────────────────────────

/**
 * Hero badge tier from the number of UNIQUE senders (Thể lệ rules):
 *   New 1-4 · Rising 5-9 · Super 10-20 · Legend >20.
 * Returns undefined when the sunner has no senders yet.
 */
export function toBadgeLabel(uniqueSenderCount: number): string | undefined {
  if (uniqueSenderCount > 20) return 'Legend Hero';
  if (uniqueSenderCount >= 10) return 'Super Hero';
  if (uniqueSenderCount >= 5) return 'Rising Hero';
  if (uniqueSenderCount >= 1) return 'New Hero';
  return undefined;
}

// ─── time format ──────────────────────────────────────────────────────────────

/** Formats an ISO timestamptz to "HH:mm - MM/DD/YYYY". */
function formatTime(isoString: string): string {
  const d = new Date(isoString);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  return `${hh}:${mm} - ${month}/${day}/${year}`;
}

// ─── raw joined row shape (from Supabase select) ──────────────────────────────

interface RawSunnerJoin {
  id: string;
  full_name: string;
  role_code: string | null;
  avatar_url: string | null;
  kudos_received_count: number;
  /** Drives the Hero badge tier (unique senders); see toBadgeLabel. */
  unique_sender_count: number;
  department_id: string | null;
}

interface RawHashtagJoin {
  tag: string;
}

interface RawKudoHashtagJoin {
  hashtag_id: string;
  hashtags: RawHashtagJoin | RawHashtagJoin[] | null;
}

export interface RawKudoRow {
  id: string;
  sender_id: string;
  receiver_id: string;
  title: string;
  body: string | null;
  is_anonymous: boolean;
  anonymous_nickname: string | null;
  heart_count: number;
  photo_urls: string[];
  status: string;
  created_at: string;
  deleted_at: string | null;
  sender: RawSunnerJoin | RawSunnerJoin[] | null;
  receiver: RawSunnerJoin | RawSunnerJoin[] | null;
  kudo_hashtags: RawKudoHashtagJoin[] | null;
}

// ─── mapper ───────────────────────────────────────────────────────────────────

/**
 * Map a raw joined kudos row → KudosView.
 *
 * @param row            Raw row from Supabase with joined sender/receiver/hashtags.
 * @param currentSunnerId  sunners.id for the auth'd user (null if not in directory).
 * @param likedKudoIds   Set of kudo ids the current user has hearted.
 */
export function mapKudoToView(
  row: RawKudoRow,
  currentSunnerId: string | null,
  likedKudoIds: Set<string>,
): KudosView {
  // Supabase returns a single object or array for to-one joins depending on
  // whether we used !inner vs default; normalise both.
  const senderRow = Array.isArray(row.sender) ? row.sender[0] : row.sender;
  const receiverRow = Array.isArray(row.receiver) ? row.receiver[0] : row.receiver;

  const isAnonymous = row.is_anonymous ?? false;

  const sender: KudosViewPerson = {
    name: isAnonymous
      ? (row.anonymous_nickname ?? 'Ẩn danh')
      : (senderRow?.full_name ?? ''),
    roleCode: isAnonymous ? '' : (senderRow?.role_code ?? ''),
    badge: isAnonymous ? undefined : toBadgeLabel(senderRow?.unique_sender_count ?? 0),
    avatarUrl: isAnonymous ? undefined : (senderRow?.avatar_url ?? undefined),
  };

  const receiverReceived = receiverRow?.kudos_received_count ?? 0;
  const receiver: KudosViewReceiver = {
    name: receiverRow?.full_name ?? '',
    roleCode: receiverRow?.role_code ?? '',
    badge: toBadgeLabel(receiverRow?.unique_sender_count ?? 0),
    avatarUrl: receiverRow?.avatar_url ?? undefined,
    starTier: toStarTier(receiverReceived),
  };

  // Extract hashtag strings from the nested join.
  const hashtags: string[] = (row.kudo_hashtags ?? []).flatMap(kh => {
    if (!kh.hashtags) return [];
    const ht = Array.isArray(kh.hashtags) ? kh.hashtags[0] : kh.hashtags;
    return ht?.tag ? [`#${ht.tag}`] : [];
  });

  return {
    kudoId: row.id,
    senderSunnerId: row.sender_id,
    receiverSunnerId: row.receiver_id,
    sender,
    receiver,
    time: formatTime(row.created_at),
    title: row.title,
    body: row.body ?? '',
    hashtags,
    heartCount: row.heart_count,
    liked: likedKudoIds.has(row.id),
    likeDisabled: currentSunnerId !== null && row.sender_id === currentSunnerId,
    photoUrls: row.photo_urls ?? [],
    isAnonymous,
  };
}
