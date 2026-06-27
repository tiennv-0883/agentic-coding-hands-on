import { renderHook, waitFor } from '@testing-library/react-native';
import { useAwards } from '../use-awards';
import { createTestQueryClient } from '../../test/render-with-providers';
import type { Award } from '../types';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock the queries module
jest.mock('../queries', () => ({
  fetchAwards: jest.fn(),
}));

import { fetchAwards } from '../queries';

const mockFetchAwards = fetchAwards as jest.MockedFunction<typeof fetchAwards>;

describe('useAwards (TC_GUI_002/003/004, TC_FUN_003)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  describe('loading state', () => {
    it('returns isLoading=true while fetching (TC_GUI_002)', async () => {
      let resolveAwards: (value: Award[]) => void;
      const awardsPromise = new Promise<Award[]>((resolve) => {
        resolveAwards = resolve;
      });

      mockFetchAwards.mockReturnValueOnce(awardsPromise);

      const { result } = await renderHook(() => useAwards(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });

      const awards: Award[] = [
        {
          id: '1',
          name: 'Top Talent',
          image_key: 'top_talent',
          description: 'Excellent work',
          quantity: 10,
          quantity_unit: 'Cá nhân',
          prize_value: '7.000.000 VNĐ',
          prizes: null,
          sort_order: 1,
          created_at: '2024-01-01T00:00:00Z',
        },
      ];
      resolveAwards!(awards);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('success state', () => {
    it('returns awards data on successful fetch (TC_FUN_003)', async () => {
      const awards: Award[] = [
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
          name: 'Team Player',
          image_key: 'team_player',
          description: 'Great collaboration',
          quantity: null,
          quantity_unit: null,
          prize_value: null,
          prizes: null,
          sort_order: 2,
          created_at: '2024-01-01T00:00:00Z',
        },
      ];

      mockFetchAwards.mockResolvedValueOnce(awards);

      const { result } = await renderHook(() => useAwards(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.awards).toEqual(awards);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
      });
    });
  });

  describe('empty state', () => {
    it('returns isEmpty=true when awards list is empty (TC_GUI_003)', async () => {
      mockFetchAwards.mockResolvedValueOnce([]);

      const { result } = await renderHook(() => useAwards(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.awards).toEqual([]);
        expect(result.current.isEmpty).toBe(true);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
      });
    });

    it('returns isEmpty=false when awards list has items', async () => {
      const awards: Award[] = [
        {
          id: '1',
          name: 'Award',
          image_key: 'award',
          description: 'desc',
          quantity: 10,
          quantity_unit: 'Cá nhân',
          prize_value: '7.000.000 VNĐ',
          prizes: null,
          sort_order: 1,
          created_at: '2024-01-01T00:00:00Z',
        },
      ];

      mockFetchAwards.mockResolvedValueOnce(awards);

      const { result } = await renderHook(() => useAwards(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isEmpty).toBe(false);
      });
    });
  });

  describe('error state', () => {
    it('returns isError=true on fetch failure (TC_GUI_004)', async () => {
      const error = new Error('Fetch failed');
      mockFetchAwards.mockRejectedValueOnce(error);

      const { result } = await renderHook(() => useAwards(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.awards).toEqual([]);
      });
    });
  });

  describe('refetch action', () => {
    it('refetch triggers a new query (TC_FUN_003)', async () => {
      const awards: Award[] = [
        {
          id: '1',
          name: 'Award',
          image_key: 'award',
          description: 'desc',
          quantity: 10,
          quantity_unit: 'Cá nhân',
          prize_value: '7.000.000 VNĐ',
          prizes: null,
          sort_order: 1,
          created_at: '2024-01-01T00:00:00Z',
        },
      ];

      mockFetchAwards.mockResolvedValueOnce(awards);

      const { result } = await renderHook(() => useAwards(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.awards).toEqual(awards);
      });

      mockFetchAwards.mockClear();

      const newAwards: Award[] = [
        {
          id: '2',
          name: 'New Award',
          image_key: 'new_award',
          description: 'new desc',
          quantity: null,
          quantity_unit: null,
          prize_value: null,
          prizes: null,
          sort_order: 1,
          created_at: '2024-01-02T00:00:00Z',
        },
      ];

      mockFetchAwards.mockResolvedValueOnce(newAwards);
      result.current.refetch();

      await waitFor(() => {
        expect(mockFetchAwards).toHaveBeenCalled();
      });
    });
  });
});
