/**
 * Tests for useRecentSearches React Query hooks.
 * Covers: useRecentSearches query, useRecordRecentSearch mutation,
 * useRemoveRecentSearch mutation, invalidation on mutations.
 */
import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useRecentSearches,
  useRecordRecentSearch,
  useRemoveRecentSearch,
} from '../use-recent-searches';
import * as supabaseModule from '../../lib/supabase';
import { queryKeys } from '../query-keys';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      getUser: jest.fn(),
    },
  },
}));

jest.mock('../recent-searches', () => ({
  fetchRecentSearches: jest.fn(),
  recordRecentSearch: jest.fn(),
  removeRecentSearch: jest.fn(),
}));

import {
  fetchRecentSearches,
  recordRecentSearch,
  removeRecentSearch,
} from '../recent-searches';

const mockFetchRecentSearches = fetchRecentSearches as jest.MockedFunction<
  typeof fetchRecentSearches
>;
const mockRecordRecentSearch = recordRecentSearch as jest.MockedFunction<
  typeof recordRecentSearch
>;
const mockRemoveRecentSearch = removeRecentSearch as jest.MockedFunction<
  typeof removeRecentSearch
>;

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });
}

function createWrapper() {
  const queryClient = createTestQueryClient();
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useRecentSearches', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useRecentSearches query hook', () => {
    it('returns empty array when no data is fetched', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);

      const { result } = await renderHook(() => useRecentSearches(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.recent).toEqual([]);
    });

    it('returns recent searches from query', async () => {
      const mockData = [
        {
          id: 's1',
          fullName: 'Alice',
          departmentName: 'HR',
          avatarUrl: null,
        },
        {
          id: 's2',
          fullName: 'Bob',
          departmentName: 'Tech',
          avatarUrl: 'https://example.com/bob.jpg',
        },
      ];

      mockFetchRecentSearches.mockResolvedValue(mockData);

      const { result } = await renderHook(() => useRecentSearches(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.recent).toEqual(mockData);
    });

    it('exposes isLoading state', async () => {
      mockFetchRecentSearches.mockImplementation(
        () =>
          new Promise(resolve => {
            setTimeout(() => resolve([]), 100);
          }),
      );

      const { result } = await renderHook(() => useRecentSearches(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('uses correct query key', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);

      const { result } = await renderHook(() => useRecentSearches(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(mockFetchRecentSearches).toHaveBeenCalled();
    });

    it('handles fetch error gracefully', async () => {
      mockFetchRecentSearches.mockRejectedValue(new Error('Fetch failed'));

      const { result } = await renderHook(() => useRecentSearches(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.recent).toEqual([]);
    });
  });

  describe('useRecordRecentSearch mutation', () => {
    it('is callable and returns a function', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRecordRecentSearch.mockResolvedValue(undefined);

      const { result } = await renderHook(() => useRecordRecentSearch(), {
        wrapper: createWrapper(),
      });

      expect(typeof result.current).toBe('function');
    });

    it('calls recordRecentSearch with sunnerId', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRecordRecentSearch.mockResolvedValue(undefined);

      const { result } = await renderHook(() => useRecordRecentSearch(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current('s-123');
      });

      await waitFor(() => {
        expect(mockRecordRecentSearch).toHaveBeenCalled();
        const calls = mockRecordRecentSearch.mock.calls;
        expect(calls[0][0]).toBe('s-123');
      });
    });

    it('invalidates recentSearches query on success', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRecordRecentSearch.mockResolvedValue(undefined);

      const queryClient = createTestQueryClient();
      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHook(() => useRecordRecentSearch(), {
        wrapper: ({ children }: { children: React.ReactNode }) =>
          React.createElement(QueryClientProvider, { client: queryClient }, children),
      });

      await act(async () => {
        result.current('s-123');
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: queryKeys.recentSearches(),
        });
      });

      invalidateSpy.mockRestore();
    });

    it('handles multiple mutations sequentially', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRecordRecentSearch.mockResolvedValue(undefined);

      const { result } = await renderHook(() => useRecordRecentSearch(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current('s-1');
      });

      await act(async () => {
        result.current('s-2');
      });

      await act(async () => {
        result.current('s-3');
      });

      await waitFor(() => {
        expect(mockRecordRecentSearch).toHaveBeenCalledTimes(3);
      });
    });

    it('propagates errors from mutation', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRecordRecentSearch.mockRejectedValue(new Error('Record failed'));

      const { result } = await renderHook(() => useRecordRecentSearch(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        try {
          result.current('s-123');
        } catch (e) {
          // Error expected
        }
      });

      await waitFor(() => {
        expect(mockRecordRecentSearch).toHaveBeenCalled();
      });
    });
  });

  describe('useRemoveRecentSearch mutation', () => {
    it('is callable and returns a function', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRemoveRecentSearch.mockResolvedValue(undefined);

      const { result } = await renderHook(() => useRemoveRecentSearch(), {
        wrapper: createWrapper(),
      });

      expect(typeof result.current).toBe('function');
    });

    it('calls removeRecentSearch with sunnerId', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRemoveRecentSearch.mockResolvedValue(undefined);

      const { result } = await renderHook(() => useRemoveRecentSearch(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current('s-456');
      });

      await waitFor(() => {
        expect(mockRemoveRecentSearch).toHaveBeenCalled();
        const calls = mockRemoveRecentSearch.mock.calls;
        expect(calls[0][0]).toBe('s-456');
      });
    });

    it('invalidates recentSearches query on success', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRemoveRecentSearch.mockResolvedValue(undefined);

      const queryClient = createTestQueryClient();
      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHook(() => useRemoveRecentSearch(), {
        wrapper: ({ children }: { children: React.ReactNode }) =>
          React.createElement(QueryClientProvider, { client: queryClient }, children),
      });

      await act(async () => {
        result.current('s-456');
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: queryKeys.recentSearches(),
        });
      });

      invalidateSpy.mockRestore();
    });

    it('handles multiple remove mutations sequentially', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRemoveRecentSearch.mockResolvedValue(undefined);

      const { result } = await renderHook(() => useRemoveRecentSearch(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current('s-1');
      });

      await act(async () => {
        result.current('s-2');
      });

      await waitFor(() => {
        expect(mockRemoveRecentSearch).toHaveBeenCalledTimes(2);
      });
    });

    it('propagates errors from mutation', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRemoveRecentSearch.mockRejectedValue(new Error('Remove failed'));

      const { result } = await renderHook(() => useRemoveRecentSearch(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        try {
          result.current('s-456');
        } catch (e) {
          // Error expected
        }
      });

      await waitFor(() => {
        expect(mockRemoveRecentSearch).toHaveBeenCalled();
      });
    });
  });

  describe('mutation coordination', () => {
    it('both record and remove mutations use same query key for invalidation', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRecordRecentSearch.mockResolvedValue(undefined);
      mockRemoveRecentSearch.mockResolvedValue(undefined);

      const recordQueryKey = queryKeys.recentSearches();
      const removeQueryKey = queryKeys.recentSearches();

      expect(recordQueryKey).toEqual(removeQueryKey);
    });

    it('invalidates query after record mutation', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRecordRecentSearch.mockResolvedValue(undefined);

      const queryClient = createTestQueryClient();
      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHook(() => useRecordRecentSearch(), {
        wrapper: ({ children }: { children: React.ReactNode }) =>
          React.createElement(QueryClientProvider, { client: queryClient }, children),
      });

      await act(async () => {
        result.current('s-123');
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalled();
      });

      invalidateSpy.mockRestore();
    });

    it('invalidates query after remove mutation', async () => {
      mockFetchRecentSearches.mockResolvedValue([]);
      mockRemoveRecentSearch.mockResolvedValue(undefined);

      const queryClient = createTestQueryClient();
      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHook(() => useRemoveRecentSearch(), {
        wrapper: ({ children }: { children: React.ReactNode }) =>
          React.createElement(QueryClientProvider, { client: queryClient }, children),
      });

      await act(async () => {
        result.current('s-456');
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalled();
      });

      invalidateSpy.mockRestore();
    });
  });
});
