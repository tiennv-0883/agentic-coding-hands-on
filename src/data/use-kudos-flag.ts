import { useQuery } from '@tanstack/react-query';
import { fetchFeatureFlagEnabled } from './queries';
import { queryKeys } from './query-keys';

export interface UseKudosFlagResult {
  isKudosEnabled: boolean;
  isLoading: boolean;
  isError: boolean;
}

/**
 * Fetch the 'kudos' feature flag.
 * Returns false while loading or on error (safe default: feature hidden).
 * Drives TC_FUN_011 (Kudos shown when flag true) / TC_GUI_004 (hidden when false).
 */
export function useKudosFlag(): UseKudosFlagResult {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.featureFlag('kudos'),
    queryFn: () => fetchFeatureFlagEnabled('kudos'),
  });

  return {
    isKudosEnabled: data ?? false,
    isLoading,
    isError,
  };
}
