/**
 * Tests for useNotifications hook.
 * Covers: mock supabase.from().select().order().limit() chain to resolve rows → assert mapped list;
 * error path sets isError. Mirror use-current-sunner.test.tsx pattern.
 */
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useNotifications, type UseNotificationsResult } from '../use-notifications';
import { createTestQueryClient } from '../../test/render-with-providers';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

jest.mock('../query-keys', () => ({
  queryKeys: {
    notifications: jest.fn(() => ['notifications']),
  },
}));

import { supabase } from '../../lib/supabase';
import { queryKeys } from '../query-keys';

const mockSupabase = supabase as jest.Mocked<any>;
const mockQueryKeysNotifications = queryKeys.notifications as jest.Mock;

describe('useNotifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockQueryKeysNotifications.mockReturnValue(['notifications']);
  });

  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  describe('successful fetch', () => {
    it('fetches notifications and maps rows to NotificationView[]', async () => {
      const rawRows = [
        {
          id: 'n-1',
          type: 'kudos_received',
          target_id: 'kudo-123',
          params: { name: 'Alice' },
          read_at: null,
          created_at: '2026-06-25T10:00:00Z',
        },
        {
          id: 'n-2',
          type: 'secret_box',
          target_id: null,
          params: null,
          read_at: '2026-06-24T15:00:00Z',
          created_at: '2026-06-24T14:00:00Z',
        },
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue({
              data: rawRows,
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.notifications).toHaveLength(2);
      expect(result.current.notifications[0]).toEqual({
        id: 'n-1',
        type: 'kudos_received',
        targetId: 'kudo-123',
        params: { name: 'Alice' },
        isUnread: true,
        createdAt: '2026-06-25T10:00:00Z',
      });
      expect(result.current.notifications[1]).toEqual({
        id: 'n-2',
        type: 'secret_box',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-24T14:00:00Z',
      });
    });

    it('returns empty array when data is null', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue({
              data: null,
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.notifications).toEqual([]);
      expect(result.current.isError).toBe(false);
    });

    it('returns empty array when data is empty', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.notifications).toEqual([]);
    });
  });

  describe('supabase chain calls', () => {
    it('calls from().select().order().limit() with correct params', async () => {
      const selectMock = jest.fn().mockReturnValue({
        order: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue({ data: [], error: null }),
        }),
      });

      mockSupabase.from.mockReturnValue({
        select: selectMock,
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(mockSupabase.from).toHaveBeenCalledWith('notifications');
      expect(selectMock).toHaveBeenCalledWith(
        'id, type, target_id, params, read_at, created_at',
      );
    });

    it('orders by created_at descending', async () => {
      const orderMock = jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue({ data: [], error: null }),
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: orderMock,
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(orderMock).toHaveBeenCalledWith('created_at', { ascending: false });
    });

    it('limits to 50 notifications', async () => {
      const limitMock = jest
        .fn()
        .mockResolvedValue({ data: [], error: null });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: limitMock,
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(limitMock).toHaveBeenCalledWith(50);
    });
  });

  describe('error handling', () => {
    it('sets isError=true when supabase query fails', async () => {
      const error = new Error('Supabase error: Row-level security policy violation');

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue({
              data: null,
              error,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.notifications).toEqual([]);
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('loading state', () => {
    it('exposes isLoading=true while fetching', async () => {
      let resolveQuery: (value: any) => void;
      const queryPromise = new Promise(resolve => {
        resolveQuery = resolve;
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue(queryPromise),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);

      resolveQuery!({ data: [], error: null });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('transitions isLoading from true to false', async () => {
      const states: boolean[] = [];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest
              .fn()
              .mockResolvedValue({
                data: [
                  {
                    id: 'n-1',
                    type: 'kudos_received',
                    target_id: null,
                    params: null,
                    read_at: null,
                    created_at: '2026-06-25T10:00:00Z',
                  },
                ],
                error: null,
              }),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      states.push(result.current.isLoading);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      states.push(result.current.isLoading);

      expect(states).toEqual([true, false]);
    });
  });

  describe('refetch', () => {
    it('exposes refetch function', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(typeof result.current.refetch).toBe('function');
    });
  });

  describe('return interface', () => {
    it('returns UseNotificationsResult with all required fields', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useNotifications(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const resultValue = result.current as UseNotificationsResult;
      expect(resultValue).toHaveProperty('notifications');
      expect(resultValue).toHaveProperty('isLoading');
      expect(resultValue).toHaveProperty('isError');
      expect(resultValue).toHaveProperty('refetch');
      expect(Array.isArray(resultValue.notifications)).toBe(true);
      expect(typeof resultValue.isLoading).toBe('boolean');
      expect(typeof resultValue.isError).toBe('boolean');
      expect(typeof resultValue.refetch).toBe('function');
    });
  });
});
