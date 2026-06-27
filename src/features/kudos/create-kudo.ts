/**
 * Core mutation function for creating a new Kudo.
 * Inserts into `kudos` then inserts `kudo_hashtags` rows.
 * Throws on any error — the caller (useCreateKudo) handles error routing.
 */
import { supabase } from '../../lib/supabase';
import { getCurrentSunnerId } from '../../data/kudos-helpers';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CreateKudoInput {
  receiverId: string;
  /** Danh hiệu — 1–100 chars */
  title: string;
  /** Markdown body — 1–1000 chars */
  body: string;
  /** IDs from the hashtags table — 1–5 required */
  hashtagIds: string[];
  /** Public Storage URLs already uploaded before calling createKudo */
  photoUrls: string[];
  isAnonymous: boolean;
  /** Nickname shown when kudo is anonymous — stored only when isAnonymous is true */
  anonymousNickname?: string;
}

/** Typed error thrown when sender === receiver guard fires. */
export class SelfKudoError extends Error {
  constructor() {
    super('You cannot send a kudo to yourself.');
    this.name = 'SelfKudoError';
  }
}

// ─── Mutation fn ─────────────────────────────────────────────────────────────

/**
 * Insert a new kudo row and its hashtag links.
 * Returns the new kudo's UUID.
 *
 * @throws {SelfKudoError} when sender === receiver
 * @throws {Error} on any Supabase error
 */
export async function createKudo(input: CreateKudoInput): Promise<string> {
  const senderId = await getCurrentSunnerId();

  if (!senderId) {
    throw new Error('User must be authenticated to send a kudo');
  }

  if (senderId === input.receiverId) {
    throw new SelfKudoError();
  }

  // ── 1. Insert kudo row ────────────────────────────────────────────────────
  const { data: kudoRow, error: kudoError } = await supabase
    .from('kudos')
    .insert({
      sender_id: senderId,
      receiver_id: input.receiverId,
      title: input.title,
      body: input.body,
      is_anonymous: input.isAnonymous,
      anonymous_nickname: input.isAnonymous ? (input.anonymousNickname?.trim() || null) : null,
      photo_urls: input.photoUrls,
    })
    .select('id')
    .single();

  if (kudoError) throw kudoError;

  const kudoId = kudoRow.id as string;

  // ── 2. Insert kudo_hashtags rows ──────────────────────────────────────────
  if (input.hashtagIds.length > 0) {
    const hashtagRows = input.hashtagIds.map(hashtagId => ({
      kudo_id: kudoId,
      hashtag_id: hashtagId,
    }));

    const { error: htError } = await supabase
      .from('kudo_hashtags')
      .insert(hashtagRows);

    if (htError) throw htError;
  }

  return kudoId;
}
