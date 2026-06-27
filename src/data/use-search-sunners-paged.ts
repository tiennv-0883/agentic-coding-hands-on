/**
 * Paginated sunner search for the Search screen.
 * Searches by full_name (ilike), 10 results/page via useInfiniteQuery.
 * Embeds department name (departments.name) for the result subtitle.
 * Caller is responsible for debouncing the query before passing it in.
 *
 * Email search is out of scope — the sunners table has no email column.
 */
import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { queryKeys } from './query-keys';

export const SEARCH_PAGE_SIZE = 10;

export interface SearchSunnerItem {
  id: string;
  fullName: string;
  /** department name (e.g. "CEVC1"); empty string when sunner has no department */
  departmentName: string;
  avatarUrl: string | null;
}

/** Raw row shape from Supabase select with embedded departments(name). */
interface SunnerSearchRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
  // Supabase returns the embedded relation as an object (or null).
  departments: { name: string } | { name: string }[] | null;
}

function departmentName(row: SunnerSearchRow): string {
  const dep = row.departments;
  if (!dep) return '';
  if (Array.isArray(dep)) return dep[0]?.name ?? '';
  return dep.name ?? '';
}

async function fetchSearchPage(
  query: string,
  page: number,
): Promise<SearchSunnerItem[]> {
  const from = page * SEARCH_PAGE_SIZE;
  const to = from + SEARCH_PAGE_SIZE - 1;

  const { data, error } = await supabase
    .from('sunners')
    .select('id, full_name, avatar_url, departments(name)')
    .ilike('full_name', `%${query}%`)
    .order('full_name', { ascending: true })
    .range(from, to);

  if (error) throw error;

  return ((data ?? []) as SunnerSearchRow[]).map(row => ({
    id: row.id,
    fullName: row.full_name,
    departmentName: departmentName(row),
    avatarUrl: row.avatar_url,
  }));
}

export interface UseSearchSunnersPagedResult {
  results: SearchSunnerItem[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  /** True when query is non-empty but produced zero results (and not loading). */
  isEmpty: boolean;
  /** True when the search query failed (e.g. network/Supabase error). */
  isError: boolean;
}

/**
 * Infinite-scroll sunner search.
 * Disabled when the trimmed query is empty (< 1 char).
 */
export function useSearchSunnersPaged(
  query: string,
): UseSearchSunnersPagedResult {
  const trimmed = query.trim();
  const enabled = trimmed.length >= 1;

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
  } = useInfiniteQuery({
    queryKey: queryKeys.sunnerSearchPaged(trimmed),
    queryFn: ({ pageParam }) => fetchSearchPage(trimmed, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === SEARCH_PAGE_SIZE ? allPages.length : undefined,
    enabled,
    staleTime: 30_000,
  });

  const results = data?.pages.flat() ?? [];

  return {
    results,
    isLoading: isLoading && enabled,
    isFetchingNextPage,
    hasNextPage: hasNextPage ?? false,
    fetchNextPage,
    isEmpty: enabled && !isLoading && !isError && results.length === 0,
    isError: enabled && isError,
  };
}
