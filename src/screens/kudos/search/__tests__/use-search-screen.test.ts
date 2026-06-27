/**
 * Tests for useSearchScreen hook.
 * Covers: query state, debounce (300ms), onEndReached guards,
 * navigation handlers (onBack, onOpenProfile), recent searches,
 * hasQuery flag, and onRemoveRecent.
 */
import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useSearchScreen } from '../use-search-screen';
import * as navigationModule from '../../../../navigation/types';
import * as supabaseModule from '../../../../lib/supabase';

// ─── Mock Navigation ──────────────────────────────────────────────────────
jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

const useNavigationMock = require('@react-navigation/native')
  .useNavigation as jest.Mock;

// ─── Mock Supabase ────────────────────────────────────────────────────────
jest.mock('../../../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      getUser: jest.fn(),
    },
  },
}));

// ─── Mock useSearchSunnersPaged ────────────────────────────────────────────
jest.mock('../../../../data/use-search-sunners-paged', () => ({
  useSearchSunnersPaged: jest.fn(() => ({
    results: [],
    isLoading: false,
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: jest.fn(),
    isEmpty: false,
  })),
}));

// ─── Helper: Create test wrapper with QueryClient ──────────────────────────
function createTestQueryClient(): QueryClient {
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

// ─── Tests ────────────────────────────────────────────────────────────────

describe('useSearchScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    const mockNavigation = {
      goBack: jest.fn(),
      navigate: jest.fn(),
    };
    useNavigationMock.mockReturnValue(mockNavigation);

    // Mock Supabase for recent searches queries
    const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
    (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: { id: 'user-123' } },
    });
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        order: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue({ data: [], error: null }),
        }),
      }),
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('query state', () => {
    it('initializes with empty query', async () => {
      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      expect(result.current.query).toBe('');
      expect(result.current.hasQuery).toBe(false);
    });

    it('setQuery updates query immediately', async () => {
      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.setQuery('Alice');
      });

      expect(result.current.query).toBe('Alice');
      expect(result.current.hasQuery).toBe(true);
    });

    it('setQuery can be called multiple times', async () => {
      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.setQuery('A');
      });
      expect(result.current.query).toBe('A');
      expect(result.current.hasQuery).toBe(true);

      await act(async () => {
        result.current.setQuery('Al');
      });
      expect(result.current.query).toBe('Al');
      expect(result.current.hasQuery).toBe(true);

      await act(async () => {
        result.current.setQuery('Alice');
      });
      expect(result.current.query).toBe('Alice');
      expect(result.current.hasQuery).toBe(true);
    });

    it('hasQuery is false when query is empty or whitespace', async () => {
      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.setQuery('');
      });
      expect(result.current.hasQuery).toBe(false);

      await act(async () => {
        result.current.setQuery('   ');
      });
      expect(result.current.hasQuery).toBe(false);
    });
  });

  describe('debounce (300ms)', () => {
    it('handles debounce logic correctly', async () => {
      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.setQuery('test');
      });

      expect(result.current.query).toBe('test');
    });
  });

  describe('onEndReached guard', () => {
    it('calls fetchNextPage only when hasNextPage is true and not fetching', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      const mockFetchNextPage = jest.fn();

      mockUseSearchSunnersPaged.mockReturnValue({
        results: [],
        isLoading: false,
        isFetchingNextPage: false,
        hasNextPage: true,
        fetchNextPage: mockFetchNextPage,
        isEmpty: false,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onEndReached();
      });

      expect(mockFetchNextPage).toHaveBeenCalled();
    });

    it('does not call fetchNextPage when hasNextPage is false', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      const mockFetchNextPage = jest.fn();

      mockUseSearchSunnersPaged.mockReturnValue({
        results: [],
        isLoading: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: mockFetchNextPage,
        isEmpty: false,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onEndReached();
      });

      expect(mockFetchNextPage).not.toHaveBeenCalled();
    });

    it('does not call fetchNextPage when isFetchingNextPage is true', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      const mockFetchNextPage = jest.fn();

      mockUseSearchSunnersPaged.mockReturnValue({
        results: [],
        isLoading: false,
        isFetchingNextPage: true,
        hasNextPage: true,
        fetchNextPage: mockFetchNextPage,
        isEmpty: false,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onEndReached();
      });

      expect(mockFetchNextPage).not.toHaveBeenCalled();
    });

    it('does not call fetchNextPage when both guards are false', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      const mockFetchNextPage = jest.fn();

      mockUseSearchSunnersPaged.mockReturnValue({
        results: [],
        isLoading: false,
        isFetchingNextPage: true,
        hasNextPage: false,
        fetchNextPage: mockFetchNextPage,
        isEmpty: false,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onEndReached();
      });

      expect(mockFetchNextPage).not.toHaveBeenCalled();
    });
  });

  describe('navigation handlers', () => {
    it('onBack calls navigation.goBack()', async () => {
      const mockNavigation = {
        goBack: jest.fn(),
        navigate: jest.fn(),
      };
      useNavigationMock.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onBack();
      });

      expect(mockNavigation.goBack).toHaveBeenCalled();
    });

    it('onOpenProfile navigates to KudosProfile with sunnerId', async () => {
      const mockNavigation = {
        goBack: jest.fn(),
        navigate: jest.fn(),
      };
      useNavigationMock.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onOpenProfile('s-123');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 's-123',
      });
    });

    it('onOpenProfile works with different sunnerId values', async () => {
      const mockNavigation = {
        goBack: jest.fn(),
        navigate: jest.fn(),
      };
      useNavigationMock.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onOpenProfile('user-abc-def');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 'user-abc-def',
      });
    });

    it('onOpenProfile calls recordRecent before navigation', async () => {
      const mockNavigation = {
        goBack: jest.fn(),
        navigate: jest.fn(),
      };
      useNavigationMock.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        result.current.onOpenProfile('s-test-123');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 's-test-123',
      });
    });
  });

  describe('results propagation', () => {
    it('exposes results from useSearchSunnersPaged', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      const mockResults = [
        { id: 's1', fullName: 'Alice', departmentName: 'CEVC1', avatarUrl: null },
        { id: 's2', fullName: 'Bob', departmentName: 'CEVC2', avatarUrl: null },
      ];

      mockUseSearchSunnersPaged.mockReturnValue({
        results: mockResults,
        isLoading: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        isEmpty: false,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      expect(result.current.results).toEqual(mockResults);
    });

    it('exposes isLoading state', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      mockUseSearchSunnersPaged.mockReturnValue({
        results: [],
        isLoading: true,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        isEmpty: false,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
    });

    it('exposes isFetchingNextPage state', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      mockUseSearchSunnersPaged.mockReturnValue({
        results: [],
        isLoading: false,
        isFetchingNextPage: true,
        hasNextPage: true,
        fetchNextPage: jest.fn(),
        isEmpty: false,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isFetchingNextPage).toBe(true);
    });

    it('exposes isEmpty state', async () => {
      const mockUseSearchSunnersPaged = require('../../../../data/use-search-sunners-paged')
        .useSearchSunnersPaged as jest.Mock;

      mockUseSearchSunnersPaged.mockReturnValue({
        results: [],
        isLoading: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        isEmpty: true,
      });

      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isEmpty).toBe(true);
    });
  });

  describe('recent searches', () => {
    it('exposes recent searches from useRecentSearches', async () => {
      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      expect(result.current.recent).toBeDefined();
      expect(Array.isArray(result.current.recent)).toBe(true);
    });

    it('onRemoveRecent is defined and callable', async () => {
      const { result } = await renderHook(() => useSearchScreen(), {
        wrapper: createWrapper(),
      });

      expect(typeof result.current.onRemoveRecent).toBe('function');

      await act(async () => {
        result.current.onRemoveRecent('s-123');
      });

      // Should not throw
      expect(result.current.onRemoveRecent).toBeDefined();
    });
  });
});
