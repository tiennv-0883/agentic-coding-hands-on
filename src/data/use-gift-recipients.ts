import { useQuery } from '@tanstack/react-query';
import { fetchGiftRecipients } from './kudos-queries-stats';
import { queryKeys } from './query-keys';
import type { GiftRecipientView } from './kudos-types';

export interface UseGiftRecipientsResult {
  recipients: GiftRecipientView[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  refetch: () => void;
}

/**
 * Top 10 most recent gift recipients (D.3 block).
 * Includes joined sunner name and avatar for display.
 */
export function useGiftRecipients(): UseGiftRecipientsResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.giftRecipients(),
    queryFn: fetchGiftRecipients,
  });

  return {
    recipients: data ?? [],
    isLoading,
    isError,
    isEmpty: !isLoading && !isError && (data?.length ?? 0) === 0,
    refetch,
  };
}
