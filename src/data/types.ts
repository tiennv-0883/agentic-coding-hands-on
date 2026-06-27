/**
 * Row types matching the phase-1 Supabase schema.
 * Keep in sync with supabase/migrations/0001_home_schema.sql.
 */

/** One prize tier for an award (e.g. individual vs team) — used by `Award.prizes`. */
export interface AwardPrize {
  /** Pre-formatted money string (e.g. "5.000.000 VNĐ"). */
  value: string;
  /** Note shown beside the value (e.g. "cho giải cá nhân"). */
  note: string;
}

export interface Award {
  id: string;
  name: string;
  /** Maps to a locally bundled RN asset key (e.g. 'top_talent'). Null until assets are hosted. */
  image_key: string | null;
  description: string | null;
  /** Number of prizes for this award (e.g. 10). Null until provided. */
  quantity: number | null;
  /** Unit for the quantity (e.g. "Cá nhân"). Null until provided. */
  quantity_unit: string | null;
  /** Single pre-formatted prize string (e.g. "7.000.000 VNĐ"). Null when the
   *  award uses multi-tier `prizes` instead, or until provided. */
  prize_value: string | null;
  /** Multi-tier prizes (e.g. individual + team). Null for single-prize awards;
   *  when present it takes precedence over `prize_value`. */
  prizes: AwardPrize[] | null;
  sort_order: number;
  created_at: string;
}

export interface FeatureFlag {
  key: string;
  enabled: boolean;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  /** Null = unread. */
  read_at: string | null;
  created_at: string;
}

/** Valid feature-flag keys defined in the feature_flags table. */
export type FeatureFlagKey = 'kudos';
