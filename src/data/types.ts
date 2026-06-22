/**
 * Row types matching the phase-1 Supabase schema.
 * Keep in sync with supabase/migrations/0001_home_schema.sql.
 */

export interface Award {
  id: string;
  name: string;
  /** Maps to a locally bundled RN asset key (e.g. 'top_talent'). Null until assets are hosted. */
  image_key: string | null;
  description: string | null;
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
