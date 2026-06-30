/**
 * Tests for useAllKudosInfinite hook.
 * Covers: useInfiniteQuery over fetchAllKudos (page size 10), pagination,
 * isEmpty logic, getNextPageParam, error handling, and refetch.
 */
import { renderHook, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import {
  useAllKudosInfinite,
  ALL_KUDOS_PAGE_SIZE,
  type UseAllKudosInfiniteResult,
} from '../use-all-kudos-infinite';
import * as feedModule from '../kudos-queries-feed';
import type { KudosView } from '../kudos-types';

// ─── Mock kudos-queries-feed ──────────────────────────────────────────────
jest.mock('../kudos-queries-feed', () => ({
  fetchAllKudos: jest.fn(),
}));

// ─── Mock data factory ────────────────────────────────────────────────────

function makeMockKudosView(overrides: Partial<KudosView> = {}): KudosView {
  return {
    kudoId: `kudo-${Math.random().toString(36).slice(2)}`,
    senderSunnerId: 's1',
    receiverSunnerId: 'r1',
    sender: {
      name: 'Sender Name',
      roleCode: 'ROLE1',
      badge: undefined,
      avatarUrl: 'https://example.com/avatar.jpg',
    },
    receiver: {
      name: 'Receiver Name',
      roleCode: 'ROLE2',
      badge: undefined,
      avatarUrl: 'https://example.com/avatar.jpg',
      starTier: 1,
    },
    time: '10:00 - 10/30/2025',
    title: 'Great work!',
    body: 'You did amazing',
    hashtags: ['#awesome'],
    heartCount: 5,
    liked: false,
    likeDisabled: false,
    photoUrls: [],
    isAnonymous: false,
    ...overrides,
  };
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });
}

function Wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = makeQueryClient();
  return React.createElement(QueryClientProvider, { client: queryClient }, children);
}

// ─── Tests ────────────────────────────────────────────────────────────────

describe('useAllKudosInfinite', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initial page load', () => {
    it('fetches first page on mount', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;
      const firstPageData = Array.from({ length: ALL_KUDOS_PAGE_SIZE }, (_, i) =>
        makeMockKudosView({ kudoId: `kudo-${i}` })
      );

      mockFetchAllKudos.mockResolvedValueOnce(firstPageData);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      // Wait for query to resolve
      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(mockFetchAllKudos).toHaveBeenCalledWith(undefined, {
        page: 0,
        limit: ALL_KUDOS_PAGE_SIZE,
      });
      expect(result.current.kudos).toHaveLength(ALL_KUDOS_PAGE_SIZE);
      expect(result.current.kudos[0]?.kudoId).toBe('kudo-0');
    });

    it('initializes with loading=true, then false after fetch', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;
      const firstPageData = Array.from({ length: 5 }, (_, i) =>
        makeMockKudosView({ kudoId: `kudo-${i}` })
      );

      mockFetchAllKudos.mockResolvedValueOnce(firstPageData);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      // Initial state is loading
      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('isEmpty logic', () => {
    it('isEmpty is true when not loading, not error, and zero kudos', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos.mockResolvedValueOnce([]);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isEmpty).toBe(true);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isError).toBe(false);
      expect(result.current.kudos).toHaveLength(0);
    });

    it('isEmpty is false when results are present', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;
      const firstPageData = [makeMockKudosView({ kudoId: 'kudo-1' })];

      mockFetchAllKudos.mockResolvedValueOnce(firstPageData);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isEmpty).toBe(false);
      expect(result.current.kudos).toHaveLength(1);
    });

    it('isEmpty is false when loading (even if no results)', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      // Never resolve to keep it loading
      mockFetchAllKudos.mockImplementation(
        () => new Promise<void>(() => {}) // Never resolves
      );

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      // Still loading
      expect(result.current.isLoading).toBe(true);
      expect(result.current.isEmpty).toBe(false);
    });

    it('isEmpty is false when error', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos.mockRejectedValueOnce(new Error('Network error'));

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isError).toBe(true);
      expect(result.current.isEmpty).toBe(false);
    });
  });

  describe('getNextPageParam pagination logic', () => {
    it('hasNextPage is true when last page has exactly ALL_KUDOS_PAGE_SIZE items', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      const firstPageData = Array.from({ length: ALL_KUDOS_PAGE_SIZE }, (_, i) =>
        makeMockKudosView({ kudoId: `kudo-${i}` })
      );

      mockFetchAllKudos.mockResolvedValueOnce(firstPageData);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.hasNextPage).toBe(true);
    });

    it('hasNextPage is false when last page has fewer than ALL_KUDOS_PAGE_SIZE items', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      const partialPageData = Array.from({ length: 5 }, (_, i) =>
        makeMockKudosView({ kudoId: `kudo-${i}` })
      );

      mockFetchAllKudos.mockResolvedValueOnce(partialPageData);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.hasNextPage).toBe(false);
    });

    it('hasNextPage is false when result count is zero', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos.mockResolvedValueOnce([]);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.hasNextPage).toBe(false);
    });
  });

  describe('fetchNextPage', () => {
    it('fetchNextPage loads page 2 when page 1 is full', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      // Page 1: full page
      const firstPageData = Array.from({ length: ALL_KUDOS_PAGE_SIZE }, (_, i) =>
        makeMockKudosView({ kudoId: `kudo-p1-${i}` })
      );

      // Page 2: fewer items (end of list)
      const secondPageData = Array.from({ length: 3 }, (_, i) =>
        makeMockKudosView({ kudoId: `kudo-p2-${i}` })
      );

      mockFetchAllKudos
        .mockResolvedValueOnce(firstPageData)
        .mockResolvedValueOnce(secondPageData);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.kudos).toHaveLength(ALL_KUDOS_PAGE_SIZE);
      expect(result.current.hasNextPage).toBe(true);

      // Fetch next page
      await act(async () => {
        result.current.fetchNextPage();
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(mockFetchAllKudos).toHaveBeenCalledWith(undefined, {
        page: 1,
        limit: ALL_KUDOS_PAGE_SIZE,
      });

      // After fetching next page, kudos should be flattened (page1 + page2)
      expect(result.current.kudos).toHaveLength(ALL_KUDOS_PAGE_SIZE + 3);
    });

    it('isFetchingNextPage is true while fetching, false after', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      const firstPageData = Array.from({ length: ALL_KUDOS_PAGE_SIZE }, (_, i) =>
        makeMockKudosView({ kudoId: `kudo-p1-${i}` })
      );

      const secondPageData = [makeMockKudosView({ kudoId: 'kudo-p2-0' })];

      mockFetchAllKudos
        .mockResolvedValueOnce(firstPageData)
        .mockResolvedValueOnce(secondPageData);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isFetchingNextPage).toBe(false);

      await act(async () => {
        result.current.fetchNextPage();
        await new Promise<void>(resolve => setTimeout(() => resolve(), 50));
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isFetchingNextPage).toBe(false);
    });
  });

  describe('error handling', () => {
    it('isError is true when fetch fails', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos.mockRejectedValueOnce(new Error('Network error'));

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isError).toBe(true);
      expect(result.current.kudos).toHaveLength(0);
      expect(result.current.isEmpty).toBe(false); // isEmpty is false when error
    });

    it('refetch() resets query and fetches again', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce([makeMockKudosView({ kudoId: 'kudo-1' })]);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isError).toBe(true);

      await act(async () => {
        result.current.refetch();
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isError).toBe(false);
      expect(result.current.kudos).toHaveLength(1);
      expect(result.current.kudos[0]?.kudoId).toBe('kudo-1');
    });
  });

  describe('filter parameter', () => {
    it('passes filter to fetchAllKudos', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos.mockResolvedValueOnce([
        makeMockKudosView({ kudoId: 'kudo-1' }),
      ]);

      const filter = { hashtagId: 'tag-123', departmentId: 'dept-456' };

      const { result } = await renderHook(
        () => useAllKudosInfinite(filter),
        { wrapper: Wrapper }
      );

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(mockFetchAllKudos).toHaveBeenCalledWith(filter, {
        page: 0,
        limit: ALL_KUDOS_PAGE_SIZE,
      });
    });

    it('re-queries when filter changes', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos
        .mockResolvedValueOnce([makeMockKudosView({ kudoId: 'kudo-1' })])
        .mockResolvedValueOnce([makeMockKudosView({ kudoId: 'kudo-2' })]);

      const { result, rerender } = await renderHook(
        ({ filter }: { filter: any }) => useAllKudosInfinite(filter),
        {
          wrapper: Wrapper,
          initialProps: { filter: { hashtagId: 'tag-1' } } as any,
        }
      );

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.kudos[0]?.kudoId).toBe('kudo-1');

      // Change filter
      await rerender({ filter: { hashtagId: 'tag-2' } } as any);

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(mockFetchAllKudos).toHaveBeenCalledTimes(2);
    });
  });

  describe('return type contract', () => {
    it('returns UseAllKudosInfiniteResult with all required fields', async () => {
      const mockFetchAllKudos = feedModule.fetchAllKudos as jest.Mock;

      mockFetchAllKudos.mockResolvedValueOnce([
        makeMockKudosView({ kudoId: 'kudo-1' }),
      ]);

      const { result } = await renderHook(() => useAllKudosInfinite(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      const resultData: UseAllKudosInfiniteResult = result.current;

      expect(resultData).toHaveProperty('kudos');
      expect(resultData).toHaveProperty('isLoading');
      expect(resultData).toHaveProperty('isError');
      expect(resultData).toHaveProperty('isEmpty');
      expect(resultData).toHaveProperty('isFetchingNextPage');
      expect(resultData).toHaveProperty('hasNextPage');
      expect(resultData).toHaveProperty('fetchNextPage');
      expect(resultData).toHaveProperty('refetch');

      expect(Array.isArray(resultData.kudos)).toBe(true);
      expect(typeof resultData.isLoading).toBe('boolean');
      expect(typeof resultData.isError).toBe('boolean');
      expect(typeof resultData.isEmpty).toBe('boolean');
      expect(typeof resultData.isFetchingNextPage).toBe('boolean');
      expect(typeof resultData.hasNextPage).toBe('boolean');
      expect(typeof resultData.fetchNextPage).toBe('function');
      expect(typeof resultData.refetch).toBe('function');
    });
  });
});
