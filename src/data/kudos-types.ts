/**
 * TypeScript types matching 0003_kudos_schema.sql tables + KudosView view-model.
 * Keep in sync with supabase/migrations/0003_kudos_schema.sql.
 */

// ─── DB row types ─────────────────────────────────────────────────────────────

export interface Sunner {
  id: string;
  auth_user_id: string | null;
  full_name: string;
  role_code: string | null;
  department_id: string | null;
  avatar_url: string | null;
  kudos_received_count: number;
}

export interface Department {
  id: string;
  name: string;
}

export interface Hashtag {
  id: string;
  tag: string;
}

export interface Kudo {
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
}

export interface KudoHashtag {
  kudo_id: string;
  hashtag_id: string;
}

export interface KudoHeart {
  id: string;
  kudo_id: string;
  user_id: string;
  created_at: string;
}

export interface GiftRecipient {
  id: string;
  sunner_id: string;
  gift_label: string;
  created_at: string;
}

export interface SecretBox {
  id: string;
  user_id: string;
  opened_at: string | null;
  /** Reward name assigned when the box is opened (open_secret_box RPC); null until opened. */
  reward: string | null;
  created_at: string;
}

export interface AppConfig {
  key: string;
  value: unknown;
}

// ─── Derived / computed types ─────────────────────────────────────────────────

export interface PersonalStats {
  receivedCount: number;
  sentCount: number;
  heartsReceived: number;
  secretBoxOpened: number;
  secretBoxUnopened: number;
}

export interface SpotlightNode {
  name: string;
  /** weight = kudos_received_count; used to size the word-cloud node */
  weight: number;
}

export interface SpotlightData {
  totalKudos: number;
  names: SpotlightNode[];
}

export interface AppConfigValues {
  specialDayActive: boolean;
  heartMultiplier: number;
}

export interface GiftRecipientView {
  id: string;
  sunnerName: string;
  avatarUrl: string | null;
  giftLabel: string;
  createdAt: string;
}

// ─── KudosView — view-model fed directly to KudosCard ────────────────────────
// Star tier thresholds (from kudos_received_count): ≥50 → 3, ≥20 → 2, ≥10 → 1, else 0.
// Hero badge is derived from unique_sender_count on the sunner (see toBadgeLabel).

export type StarTier = 0 | 1 | 2 | 3;

export interface KudosViewPerson {
  name: string;
  roleCode: string;
  badge?: string;
  avatarUrl?: string;
}

export interface KudosViewReceiver extends KudosViewPerson {
  starTier: StarTier;
}

export interface KudosView {
  kudoId: string;
  senderSunnerId: string;
  receiverSunnerId: string;
  sender: KudosViewPerson;
  receiver: KudosViewReceiver;
  /** Preformatted: "HH:mm - MM/DD/YYYY" */
  time: string;
  title: string;
  body: string;
  hashtags: string[];
  heartCount: number;
  liked: boolean;
  /** True when the current user is the sender — heart button disabled */
  likeDisabled: boolean;
  photoUrls: string[];
  isAnonymous: boolean;
}

/** Result of the toggle_heart RPC. */
export interface ToggleHeartResult {
  liked: boolean;
  heart_count: number;
}

// ─── Filter params ────────────────────────────────────────────────────────────

export interface KudosFilter {
  hashtagId?: string;
  departmentId?: string;
}

export interface FetchAllKudosOpts {
  page?: number;
  limit?: number;
}
