/**
 * React Query mutation hook for creating a kudo.
 * On success: invalidates allKudos, highlightKudos, spotlight, personalStats.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createKudo } from '../features/kudos/create-kudo';
import type { CreateKudoInput } from '../features/kudos/create-kudo';
import { queryKeys } from './query-keys';

export interface UseCreateKudoResult {
  submit: (input: CreateKudoInput) => void;
  submitAsync: (input: CreateKudoInput) => Promise<string>;
  isPending: boolean;
  error: Error | null;
  reset: () => void;
}

export function useCreateKudo(): UseCreateKudoResult {
  const queryClient = useQueryClient();

  const mutation = useMutation<string, Error, CreateKudoInput>({
    mutationFn: createKudo,

    onSuccess: () => {
      // Invalidate all caches that may show the new kudo or updated counts.
      queryClient.invalidateQueries({ queryKey: queryKeys.allKudos() });
      queryClient.invalidateQueries({ queryKey: queryKeys.highlightKudos() });
      queryClient.invalidateQueries({ queryKey: queryKeys.spotlight() });
      queryClient.invalidateQueries({ queryKey: queryKeys.personalStats() });
    },
  });

  return {
    submit: (input: CreateKudoInput) => mutation.mutate(input),
    submitAsync: (input: CreateKudoInput) => mutation.mutateAsync(input),
    isPending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
