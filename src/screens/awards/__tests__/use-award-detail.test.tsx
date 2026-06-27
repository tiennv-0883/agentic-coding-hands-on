/**
 * Tests for useAwardDetail hook.
 * Covers: selection state, route param handling, navigation calls.
 * TC: use-award-detail defaults to first award, respects route param, falls back correctly.
 */
import { renderHook, waitFor, act } from '@testing-library/react-native';
import { useAwardDetail } from '../use-award-detail';
import { createTestQueryClient } from '../../../test/render-with-providers';
import type { Award } from '../../../data/types';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock useAwards
jest.mock('../../../data/use-awards', () => ({
  useAwards: jest.fn(),
}));

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
  useRoute: jest.fn(),
}));

import { useAwards } from '../../../data/use-awards';
import { useNavigation, useRoute } from '@react-navigation/native';

const mockUseAwards = useAwards as any;
const mockUseNavigation = useNavigation as any;
const mockUseRoute = useRoute as any;

describe('useAwardDetail', () => {
  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  const mockAwards: Award[] = [
    {
      id: '1',
      name: 'Top Talent',
      image_key: 'top_talent',
      description: 'Excellence in work',
      quantity: 10,
      quantity_unit: 'Cá nhân',
      prize_value: '7.000.000 VNĐ',
      prizes: null,
      sort_order: 1,
      created_at: '2024-01-01T00:00:00Z',
    },
    {
      id: '2',
      name: 'Top Project',
      image_key: 'top_project',
      description: 'Best project',
      quantity: null,
      quantity_unit: null,
      prize_value: null,
      prizes: null,
      sort_order: 2,
      created_at: '2024-01-01T00:00:00Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseNavigation.mockReturnValue({
      navigate: jest.fn(),
    } as any);
    mockUseRoute.mockReturnValue({
      params: {},
    } as any);
    mockUseAwards.mockReturnValue({
      awards: mockAwards,
      isLoading: false,
      isError: false,
      isEmpty: false,
      refetch: jest.fn(),
    } as any);
  });

  describe('selection', () => {
    it('defaults to first award when awards load and no route param', async () => {
      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBe('1');
        expect(result.current.selected?.name).toBe('Top Talent');
      });
    });

    it('respects route param awardId on mount', async () => {
      mockUseRoute.mockReturnValue({
        params: { awardId: '2' },
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBe('2');
        expect(result.current.selected?.name).toBe('Top Project');
      });
    });

    it('falls back to first award if route param awardId not in list', async () => {
      mockUseRoute.mockReturnValue({
        params: { awardId: '999' },
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBe('1');
        expect(result.current.selected?.id).toBe('1');
      });
    });

    it('onSelect changes selected award', async () => {
      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBe('1');
      });

      await act(async () => {
        result.current.onSelect('2');
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBe('2');
        expect(result.current.selected?.name).toBe('Top Project');
      });
    });
  });

  describe('navigation', () => {
    it('onSearch calls navigate with Search route', async () => {
      const mockNavigate = jest.fn();
      mockUseNavigation.mockReturnValue({
        navigate: mockNavigate,
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBeDefined();
      });

      await act(async () => {
        result.current.onSearch();
      });

      expect(mockNavigate).toHaveBeenCalledWith('Search');
    });

    it('onBell calls navigate with Notifications route', async () => {
      const mockNavigate = jest.fn();
      mockUseNavigation.mockReturnValue({
        navigate: mockNavigate,
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBeDefined();
      });

      await act(async () => {
        result.current.onBell();
      });

      expect(mockNavigate).toHaveBeenCalledWith('Notifications');
    });

    it('onKudosDetail navigates to Kudos tab', async () => {
      const mockNavigate = jest.fn();
      mockUseNavigation.mockReturnValue({
        navigate: mockNavigate,
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.selectedId).toBeDefined();
      });

      await act(async () => {
        result.current.onKudosDetail();
      });

      expect(mockNavigate).toHaveBeenCalledWith('MainTabs', {
        screen: 'Kudos',
      });
    });
  });

  describe('loading and error states', () => {
    it('returns isLoading when useAwards is loading', async () => {
      mockUseAwards.mockReturnValue({
        awards: [],
        isLoading: true,
        isError: false,
        isEmpty: false,
        refetch: jest.fn(),
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });
    });

    it('returns isError when useAwards has error', async () => {
      mockUseAwards.mockReturnValue({
        awards: [],
        isLoading: false,
        isError: true,
        isEmpty: true,
        refetch: jest.fn(),
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('onRetry calls refetch', async () => {
      const mockRefetch = jest.fn();
      mockUseAwards.mockReturnValue({
        awards: [],
        isLoading: false,
        isError: true,
        isEmpty: true,
        refetch: mockRefetch,
      } as any);

      const { result } = await renderHook(() => useAwardDetail(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      await act(async () => {
        result.current.onRetry();
      });

      expect(mockRefetch).toHaveBeenCalled();
    });
  });
});
