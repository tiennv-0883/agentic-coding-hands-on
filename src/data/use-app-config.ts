import { useQuery } from '@tanstack/react-query';
import { fetchAppConfig } from './kudos-queries-stats';
import { queryKeys } from './query-keys';
import type { AppConfigValues } from './kudos-types';

export interface UseAppConfigResult {
  config: AppConfigValues | undefined;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Special-day config (specialDayActive, heartMultiplier).
 * Used to show the ×2 fire badge on hearts and drive the multiplier in toggle_heart.
 */
export function useAppConfig(): UseAppConfigResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.appConfig(),
    queryFn: fetchAppConfig,
  });

  return {
    config: data,
    isLoading,
    isError,
    refetch,
  };
}
