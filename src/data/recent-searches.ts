/**
 * Supabase data functions for per-user recent sunner searches.
 * Backs the default (inactive) state of the Search screen — max 5 items,
 * most-recently-searched first. RLS restricts every row to the current user.
 */
import { supabase } from '../lib/supabase';
import type { SearchSunnerItem } from './use-search-sunners-paged';

export const RECENT_SEARCH_LIMIT = 5;

/** Raw row shape from recent_searches joined with sunners + departments. */
interface RecentSearchRow {
  sunner_id: string;
  sunners:
    | {
        id: string;
        full_name: string;
        avatar_url: string | null;
        departments: { name: string } | { name: string }[] | null;
      }
    | null;
}

function departmentName(
  departments: { name: string } | { name: string }[] | null,
): string {
  if (!departments) return '';
  if (Array.isArray(departments)) return departments[0]?.name ?? '';
  return departments.name ?? '';
}

/** Fetch the current user's recent searches (≤ RECENT_SEARCH_LIMIT). */
export async function fetchRecentSearches(): Promise<SearchSunnerItem[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('recent_searches')
    .select('sunner_id, sunners(id, full_name, avatar_url, departments(name))')
    .order('searched_at', { ascending: false })
    .limit(RECENT_SEARCH_LIMIT);

  if (error) throw error;

  return ((data ?? []) as unknown as RecentSearchRow[])
    .filter(row => row.sunners != null)
    .map(row => ({
      id: row.sunners!.id,
      fullName: row.sunners!.full_name,
      departmentName: departmentName(row.sunners!.departments),
      avatarUrl: row.sunners!.avatar_url,
    }));
}

/** Record (or bump) a sunner in the current user's recent searches. */
export async function recordRecentSearch(sunnerId: string): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase.from('recent_searches').upsert(
    {
      user_id: user.id,
      sunner_id: sunnerId,
      searched_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,sunner_id' },
  );

  if (error) throw error;
}

/** Remove a single sunner from the current user's recent searches. */
export async function removeRecentSearch(sunnerId: string): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('recent_searches')
    .delete()
    .eq('user_id', user.id)
    .eq('sunner_id', sunnerId);

  if (error) throw error;
}
