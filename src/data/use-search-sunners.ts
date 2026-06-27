/**
 * Hook for searching sunners by full_name (recipient search in Write Kudo).
 * Excludes the current sunner from results.
 * Query is skipped when the search term is empty (< 1 char).
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { getCurrentSunnerId } from './kudos-helpers';
import type { Sunner } from './kudos-types';

export interface SunnerSearchResult {
  id: string;
  full_name: string;
  role_code: string | null;
  avatar_url: string | null;
  department_id: string | null;
}

async function searchSunners(query: string): Promise<SunnerSearchResult[]> {
  const currentSunnerId = await getCurrentSunnerId();

  let qb = supabase
    .from('sunners')
    .select('id, full_name, role_code, avatar_url, department_id')
    .ilike('full_name', `%${query}%`)
    .limit(20);

  if (currentSunnerId) {
    qb = qb.neq('id', currentSunnerId);
  }

  const { data, error } = await qb;
  if (error) throw error;

  return (data ?? []) as SunnerSearchResult[];
}

export interface UseSearchSunnersResult {
  results: SunnerSearchResult[];
  isLoading: boolean;
}

/**
 * Search sunners whose full_name matches the given query string (ilike).
 * Caller is responsible for debouncing the query before passing it in.
 * Query is disabled when term is empty.
 */
export function useSearchSunners(query: string): UseSearchSunnersResult {
  const trimmed = query.trim();

  const { data, isLoading } = useQuery({
    queryKey: ['sunnerSearch', trimmed],
    queryFn: () => searchSunners(trimmed),
    enabled: trimmed.length >= 1,
    staleTime: 30_000,
  });

  return {
    results: data ?? [],
    isLoading: isLoading && trimmed.length >= 1,
  };
}
