import { useQuery } from '@tanstack/react-query';
import { fetchHashtags, fetchDepartments } from './kudos-queries-feed';
import { queryKeys } from './query-keys';
import type { Hashtag, Department } from './kudos-types';

export interface UseKudosFiltersDataResult {
  hashtags: Hashtag[];
  departments: Department[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Fetch hashtags + departments for the filter dropdowns (B.1).
 * Both lists are static enough to share one combined hook — each has its own
 * cache entry so either can be invalidated independently via queryKeys.
 */
export function useKudosFiltersData(): UseKudosFiltersDataResult {
  const hashtagsQuery = useQuery({
    queryKey: queryKeys.hashtags(),
    queryFn: fetchHashtags,
  });

  const departmentsQuery = useQuery({
    queryKey: queryKeys.departments(),
    queryFn: fetchDepartments,
  });

  return {
    hashtags: hashtagsQuery.data ?? [],
    departments: departmentsQuery.data ?? [],
    isLoading: hashtagsQuery.isLoading || departmentsQuery.isLoading,
    isError: hashtagsQuery.isError || departmentsQuery.isError,
    refetch: () => {
      hashtagsQuery.refetch();
      departmentsQuery.refetch();
    },
  };
}
