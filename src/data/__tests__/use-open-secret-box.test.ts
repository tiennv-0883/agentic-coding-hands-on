/**
 * Tests for useOpenSecretBox hook.
 * Covers: openSecretBox() calls supabase.rpc('open_secret_box'); maps result → {reward, remaining} with null/0 fallbacks.
 * useOpenSecretBox() mutation invalidates queryKeys.personalStats() on success; exposes {openAsync, isOpening}.
 */
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useOpenSecretBox, type OpenSecretBoxResult } from '../use-open-secret-box';
import { createTestQueryClient } from '../../test/render-with-providers';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    rpc: jest.fn(),
  },
}));

jest.mock('../query-keys', () => ({
  queryKeys: {
    personalStats: jest.fn(() => ['personalStats']),
    currentSunner: jest.fn(() => ['currentSunner']),
  },
}));

import { supabase } from '../../lib/supabase';
import { queryKeys } from '../query-keys';

const mockSupabaseRpc = supabase.rpc as jest.Mock;
const mockQueryKeysPersonalStats = queryKeys.personalStats as jest.Mock;

describe('useOpenSecretBox', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = createTestQueryClient();
    mockQueryKeysPersonalStats.mockReturnValue(['personalStats']);
  });

  const renderHookWithProvider = async (callback: () => any) => {
    return renderHook(callback, {
      wrapper: ({ children }: { children: React.ReactNode }) =>
        React.createElement(QueryClientProvider, { client: queryClient }, children),
    });
  };

  describe('openSecretBox function', () => {
    it('calls supabase.rpc("open_secret_box") and returns {kind, reward, remaining}', async () => {
      mockSupabaseRpc.mockResolvedValue({
        data: { kind: 'badge', reward: 'Golden Badge', remaining: 3 },
        error: null,
      });

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      let openResult: OpenSecretBoxResult | undefined;
      await act(async () => {
        openResult = await result.current.openAsync();
      });

      expect(mockSupabaseRpc).toHaveBeenCalledWith('open_secret_box');
      expect(openResult).toEqual({
        kind: 'badge',
        reward: 'Golden Badge',
        remaining: 3,
      });
    });

    it('fallback: reward to null when result.reward is undefined', async () => {
      mockSupabaseRpc.mockResolvedValue({
        data: { reward: undefined, remaining: 2 },
        error: null,
      });

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      let openResult: OpenSecretBoxResult | undefined;
      await act(async () => {
        openResult = await result.current.openAsync();
      });

      expect(openResult?.reward).toBeNull();
      expect(openResult?.remaining).toBe(2);
    });

    it('fallback: remaining to 0 when result.remaining is undefined', async () => {
      mockSupabaseRpc.mockResolvedValue({
        data: { reward: 'Crown', remaining: undefined },
        error: null,
      });

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      let openResult: OpenSecretBoxResult | undefined;
      await act(async () => {
        openResult = await result.current.openAsync();
      });

      expect(openResult?.reward).toBe('Crown');
      expect(openResult?.remaining).toBe(0);
    });

    it('fallback: both reward and remaining to null/0 when data is null', async () => {
      mockSupabaseRpc.mockResolvedValue({
        data: null,
        error: null,
      });

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      let openResult: OpenSecretBoxResult | undefined;
      await act(async () => {
        openResult = await result.current.openAsync();
      });

      expect(openResult).toEqual({
        kind: null,
        reward: null,
        remaining: 0,
      });
    });

    it('throws error when supabase.rpc returns an error', async () => {
      const testError = new Error('RPC failed');
      mockSupabaseRpc.mockResolvedValue({
        data: null,
        error: testError,
      });

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      await expect(
        act(async () => {
          await result.current.openAsync();
        }),
      ).rejects.toThrow('RPC failed');
    });
  });

  describe('isOpening state', () => {
    it('exposes isOpening as false initially', async () => {
      mockSupabaseRpc.mockImplementation(
        () =>
          new Promise(resolve =>
            setTimeout(
              () => resolve({ data: { reward: 'Badge', remaining: 1 }, error: null }),
              100,
            ),
          ),
      );

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      expect(result.current.isOpening).toBe(false);
    });

    it('exposes isOpening as true while mutation is pending', async () => {
      let resolveRpc: any;
      mockSupabaseRpc.mockImplementation(
        () =>
          new Promise(resolve => {
            resolveRpc = resolve;
          }),
      );

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      let mutationPending = false;
      await act(async () => {
        const promise = result.current.openAsync();
        // Small delay to let mutation start
        await new Promise<void>(resolve => setTimeout(() => resolve(), 10));
        mutationPending = result.current.isOpening;
        resolveRpc({ data: { reward: 'Badge', remaining: 1 }, error: null });
        await promise;
      });

      expect(mutationPending).toBe(true);
    });

    it('exposes isOpening as false after mutation completes', async () => {
      mockSupabaseRpc.mockResolvedValue({
        data: { reward: 'Badge', remaining: 1 },
        error: null,
      });

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      await act(async () => {
        await result.current.openAsync();
      });

      expect(result.current.isOpening).toBe(false);
    });
  });

  describe('invalidateQueries on success', () => {
    it('invalidates personalStats query after successful open', async () => {
      mockSupabaseRpc.mockResolvedValue({
        data: { reward: 'Diamond', remaining: 5 },
        error: null,
      });

      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      await act(async () => {
        await result.current.openAsync();
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['personalStats'],
        });
      });

      invalidateSpy.mockRestore();
    });

    it('does not invalidate on error', async () => {
      const testError = new Error('Network error');
      mockSupabaseRpc.mockResolvedValue({
        data: null,
        error: testError,
      });

      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      try {
        await act(async () => {
          await result.current.openAsync();
        });
      } catch (e) {
        // Expected to throw
      }

      expect(invalidateSpy).not.toHaveBeenCalled();

      invalidateSpy.mockRestore();
    });
  });

  describe('multiple opens', () => {
    it('can call openAsync multiple times in sequence', async () => {
      const mockResults = [
        { data: { kind: 'badge', reward: 'Gold', remaining: 2 }, error: null },
        { data: { kind: 'gift', reward: null, remaining: 1 }, error: null },
        { data: { kind: 'badge', reward: 'Bronze', remaining: 0 }, error: null },
      ];
      let callCount = 0;
      mockSupabaseRpc.mockImplementation(() => {
        const result = mockResults[callCount];
        callCount += 1;
        return Promise.resolve(result);
      });

      const { result } = await renderHookWithProvider(() => useOpenSecretBox());

      let results: OpenSecretBoxResult[] = [];
      await act(async () => {
        results.push(await result.current.openAsync());
        results.push(await result.current.openAsync());
        results.push(await result.current.openAsync());
      });

      expect(results).toEqual([
        { kind: 'badge', reward: 'Gold', remaining: 2 },
        { kind: 'gift', reward: null, remaining: 1 },
        { kind: 'badge', reward: 'Bronze', remaining: 0 },
      ]);
    });
  });

  describe('hook cleanup', () => {
    it('does not leak state between hook instances', async () => {
      mockSupabaseRpc.mockResolvedValue({
        data: { reward: 'Medal', remaining: 4 },
        error: null,
      });

      const { result: result1 } = await renderHookWithProvider(() => useOpenSecretBox());

      let res1: OpenSecretBoxResult | undefined;
      await act(async () => {
        res1 = await result1.current.openAsync();
      });

      // Create a new instance (simulating a component remount)
      const { result: result2 } = await renderHookWithProvider(() => useOpenSecretBox());

      expect(result2.current.isOpening).toBe(false);
      expect(res1?.reward).toBe('Medal');
    });
  });
});
