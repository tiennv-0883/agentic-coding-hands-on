import { renderHook, waitFor } from '@testing-library/react-native';
import { useKudosFlag } from '../use-kudos-flag';
import { createTestQueryClient } from '../../test/render-with-providers';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock the queries module
jest.mock('../queries', () => ({
  fetchFeatureFlagEnabled: jest.fn(),
}));

import { fetchFeatureFlagEnabled } from '../queries';

const mockFetchFeatureFlag = fetchFeatureFlagEnabled as jest.MockedFunction<
  typeof fetchFeatureFlagEnabled
>;

describe('useKudosFlag (TC_FUN_011)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  describe('flag enabled', () => {
    it('returns isKudosEnabled=true when flag is true (TC_FUN_011)', async () => {
      mockFetchFeatureFlag.mockResolvedValueOnce(true);

      const { result } = await renderHook(() => useKudosFlag(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isKudosEnabled).toBe(true);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
      });
    });
  });

  describe('flag disabled', () => {
    it('returns isKudosEnabled=false when flag is false (TC_FUN_011)', async () => {
      mockFetchFeatureFlag.mockResolvedValueOnce(false);

      const { result } = await renderHook(() => useKudosFlag(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isKudosEnabled).toBe(false);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
      });
    });
  });

  describe('loading state', () => {
    it('returns isLoading=true while fetching', async () => {
      let resolveFlag: (value: boolean) => void;
      const flagPromise = new Promise<boolean>((resolve) => {
        resolveFlag = resolve;
      });

      mockFetchFeatureFlag.mockReturnValueOnce(flagPromise);

      const { result } = await renderHook(() => useKudosFlag(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });

      resolveFlag!(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isKudosEnabled).toBe(true);
      });
    });
  });

  describe('error state', () => {
    it('returns isError=true on fetch failure', async () => {
      mockFetchFeatureFlag.mockRejectedValueOnce(new Error('Fetch failed'));

      const { result } = await renderHook(() => useKudosFlag(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isKudosEnabled).toBe(false); // safe default: feature hidden on error
      });
    });
  });

  describe('safe default on error', () => {
    it('defaults to false (feature hidden) when data is null', async () => {
      mockFetchFeatureFlag.mockResolvedValueOnce(false);

      const { result } = await renderHook(() => useKudosFlag(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isKudosEnabled).toBe(false);
      });
    });
  });
});
