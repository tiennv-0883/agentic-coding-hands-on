import { renderHook, waitFor } from '@testing-library/react-native';
import { useUnreadCount } from '../use-unread-count';
import { createTestQueryClient } from '../../test/render-with-providers';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock the queries module
jest.mock('../queries', () => ({
  fetchUnreadNotificationCount: jest.fn(),
}));

import { fetchUnreadNotificationCount } from '../queries';

const mockFetchUnreadCount = fetchUnreadNotificationCount as jest.MockedFunction<
  typeof fetchUnreadNotificationCount
>;

describe('useUnreadCount (TC_GUI_005)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  describe('unread count > 0', () => {
    it('returns hasUnread=true when count > 0 (TC_GUI_005)', async () => {
      mockFetchUnreadCount.mockResolvedValueOnce(5);

      const { result } = await renderHook(() => useUnreadCount(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.unreadCount).toBe(5);
        expect(result.current.hasUnread).toBe(true);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
      });
    });

    it('returns the correct numeric count when unread > 0', async () => {
      mockFetchUnreadCount.mockResolvedValueOnce(42);

      const { result } = await renderHook(() => useUnreadCount(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.unreadCount).toBe(42);
        expect(result.current.hasUnread).toBe(true);
      });
    });
  });

  describe('unread count = 0', () => {
    it('returns hasUnread=false when count = 0 (TC_GUI_005)', async () => {
      mockFetchUnreadCount.mockResolvedValueOnce(0);

      const { result } = await renderHook(() => useUnreadCount(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.unreadCount).toBe(0);
        expect(result.current.hasUnread).toBe(false);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
      });
    });
  });

  describe('loading state', () => {
    it('returns isLoading=true while fetching', async () => {
      let resolveCount: (value: number) => void;
      const countPromise = new Promise<number>((resolve) => {
        resolveCount = resolve;
      });

      mockFetchUnreadCount.mockReturnValueOnce(countPromise);

      const { result } = await renderHook(() => useUnreadCount(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });

      resolveCount!(3);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.unreadCount).toBe(3);
      });
    });
  });

  describe('error state', () => {
    it('returns isError=true on fetch failure', async () => {
      mockFetchUnreadCount.mockRejectedValueOnce(new Error('Fetch failed'));

      const { result } = await renderHook(() => useUnreadCount(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.unreadCount).toBe(0); // defaults to 0 on error
      });
    });
  });

  describe('refetch action', () => {
    it('refetch triggers a new query', async () => {
      mockFetchUnreadCount.mockResolvedValueOnce(3);

      const { result } = await renderHook(() => useUnreadCount(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.unreadCount).toBe(3);
      });

      mockFetchUnreadCount.mockClear();
      mockFetchUnreadCount.mockResolvedValueOnce(7);

      result.current.refetch();

      await waitFor(() => {
        expect(mockFetchUnreadCount).toHaveBeenCalled();
      });
    });
  });
});
