/**
 * Tests for useMyKudos hook.
 * Covers: query hook wrapping fetchMyKudos; returns { kudos, isLoading, isError }.
 */
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useMyKudos } from '../use-my-kudos';
import { createTestQueryClient } from '../../test/render-with-providers';
import type { KudosView } from '../kudos-types';

jest.mock('../kudos-queries-profile', () => ({
  fetchMyKudos: jest.fn(),
}));

import { fetchMyKudos } from '../kudos-queries-profile';

const mockFetchMyKudos = fetchMyKudos as jest.MockedFunction<typeof fetchMyKudos>;

describe('useMyKudos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  describe('initialization', () => {
    it('initializes with empty kudos array', async () => {
      mockFetchMyKudos.mockResolvedValue([]);

      const { result } = await renderHook(() => useMyKudos('received'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.kudos).toEqual([]);
    });
  });

  describe('mode=received', () => {
    it('fetches received kudos', async () => {
      const mockKudos: KudosView[] = [
        {
          kudoId: 'kudo-1',
          senderSunnerId: 'sunner-1',
          receiverSunnerId: 'sunner-2',
          sender: {
            name: 'John',
            roleCode: 'SWE',
            avatarUrl: 'https://example.com/avatar1.jpg',
          },
          receiver: {
            name: 'Jane',
            roleCode: 'PM',
            starTier: 1,
          },
          title: 'Great work',
          body: 'You did amazing',
          isAnonymous: false,
          time: '10:30 - 06/25/2026',
          heartCount: 5,
          liked: false,
          likeDisabled: false,
          photoUrls: [],
          hashtags: [],
        },
      ];

      mockFetchMyKudos.mockResolvedValue(mockKudos);

      const { result } = await renderHook(() => useMyKudos('received'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(mockFetchMyKudos).toHaveBeenCalledWith('received');
      expect(result.current.kudos).toEqual(mockKudos);
    });
  });

  describe('mode=sent', () => {
    it('fetches sent kudos', async () => {
      const mockKudos: KudosView[] = [
        {
          kudoId: 'kudo-2',
          senderSunnerId: 'sunner-2',
          receiverSunnerId: 'sunner-3',
          sender: {
            name: 'Jane',
            roleCode: 'PM',
          },
          receiver: {
            name: 'Bob',
            roleCode: 'SWE',
            starTier: 0,
          },
          title: 'Nice effort',
          body: 'Keep it up',
          isAnonymous: false,
          time: '14:00 - 06/25/2026',
          heartCount: 2,
          liked: true,
          likeDisabled: false,
          photoUrls: [],
          hashtags: [],
        },
      ];

      mockFetchMyKudos.mockResolvedValue(mockKudos);

      const { result } = await renderHook(() => useMyKudos('sent'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(mockFetchMyKudos).toHaveBeenCalledWith('sent');
      expect(result.current.kudos).toEqual(mockKudos);
    });
  });

  describe('loading state', () => {
    it('returns isLoading=true while fetching', async () => {
      let resolveKudos: (value: KudosView[]) => void;
      const kudosPromise = new Promise<KudosView[]>(resolve => {
        resolveKudos = resolve;
      });

      mockFetchMyKudos.mockReturnValueOnce(kudosPromise);

      const { result } = await renderHook(() => useMyKudos('received'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });

      resolveKudos!([]);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('error state', () => {
    it('returns isError=true on fetch failure', async () => {
      mockFetchMyKudos.mockRejectedValue(new Error('Fetch failed'));

      const { result } = await renderHook(() => useMyKudos('received'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.kudos).toEqual([]);
    });
  });

  describe('fallback to empty', () => {
    it('returns empty array when data is undefined', async () => {
      mockFetchMyKudos.mockResolvedValueOnce(undefined as any);

      const { result } = await renderHook(() => useMyKudos('sent'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.kudos).toEqual([]);
    });
  });

  describe('multiple kudos', () => {
    it('returns multiple kudos correctly', async () => {
      const mockKudos: KudosView[] = [
        {
          kudoId: 'kudo-1',
          senderSunnerId: 'sunner-1',
          receiverSunnerId: 'sunner-2',
          sender: {
            name: 'Alice',
            roleCode: 'SWE',
            avatarUrl: 'https://example.com/avatar-a.jpg',
          },
          receiver: {
            name: 'Bob',
            roleCode: 'PM',
            starTier: 2,
          },
          title: 'Excellent',
          body: 'Great job',
          isAnonymous: false,
          time: '10:30 - 06/25/2026',
          heartCount: 10,
          liked: true,
          likeDisabled: false,
          photoUrls: [],
          hashtags: [],
        },
        {
          kudoId: 'kudo-2',
          senderSunnerId: 'sunner-3',
          receiverSunnerId: 'sunner-2',
          sender: {
            name: 'Charlie',
            roleCode: 'HR',
          },
          receiver: {
            name: 'Bob',
            roleCode: 'PM',
            starTier: 2,
          },
          title: 'Well done',
          body: 'Perfect',
          isAnonymous: true,
          time: '14:00 - 06/24/2026',
          heartCount: 3,
          liked: false,
          likeDisabled: false,
          photoUrls: ['https://example.com/photo.jpg'],
          hashtags: [],
        },
      ];

      mockFetchMyKudos.mockResolvedValueOnce(mockKudos);

      const { result } = await renderHook(() => useMyKudos('received'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.kudos).toHaveLength(2);
      });

      expect(result.current.kudos).toEqual(mockKudos);
    });
  });
});
