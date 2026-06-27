/**
 * Pure Supabase query functions (no React). Each throws on error so react-query
 * can catch and route through QueryCache.onError → mapApiError.
 */
import { supabase } from '../lib/supabase';
import type { Award, FeatureFlagKey } from './types';

/** Fetch all awards ordered by sort_order ascending. */
export async function fetchAwards(): Promise<Award[]> {
  const { data, error } = await supabase
    .from('awards')
    .select(
      'id, name, image_key, description, quantity, quantity_unit, prize_value, prizes, sort_order, created_at',
    )
    .order('sort_order', { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

/**
 * Fetch whether a feature flag is enabled.
 * Returns `false` when the row is absent (safe default: feature off).
 */
export async function fetchFeatureFlagEnabled(
  key: FeatureFlagKey,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('feature_flags')
    .select('enabled')
    .eq('key', key)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data?.enabled ?? false;
}

/**
 * Fetch the count of unread notifications for the currently authenticated user.
 * RLS scopes the query to auth.uid() automatically.
 */
export async function fetchUnreadNotificationCount(): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .is('read_at', null);

  if (error) {
    throw error;
  }

  return count ?? 0;
}
