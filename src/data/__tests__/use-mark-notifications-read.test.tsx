/**
 * Tests for useMarkNotificationsRead hook.
 * Covers: markAll and markOne call supabase update with read_at + filters;
 * onSuccess invalidates queryKeys.notifications() and unreadCount().
 * Assert the update chain is called; spy on queryClient.invalidateQueries.
 */
import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useMarkNotificationsRead,
  type UseMarkNotificationsReadResult,
} from '../use-mark-notifications-read';
import { createTestQueryClient } from '../../test/render-with-providers';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

jest.mock('../query-keys', () => ({
  queryKeys: {
    notifications: jest.fn(() => ['notifications']),
    unreadCount: jest.fn(() => ['unreadCount']),
  },
}));

import { supabase } from '../../lib/supabase';
import { queryKeys } from '../query-keys';

const mockSupabase = supabase as jest.Mocked<any>;
const mockQueryKeysNotifications = queryKeys.notifications as jest.Mock;
const mockQueryKeysUnreadCount = queryKeys.unreadCount as jest.Mock;

describe('useMarkNotificationsRead', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = createTestQueryClient();
    mockQueryKeysNotifications.mockReturnValue(['notifications']);
    mockQueryKeysUnreadCount.mockReturnValue(['unreadCount']);
  });

  const renderHookWithProvider = async (callback: () => any) => {
    return renderHook(callback, {
      wrapper: ({ children }: { children: React.ReactNode }) =>
        React.createElement(QueryClientProvider, { client: queryClient }, children),
    });
  };

  describe('markAll', () => {
    it('calls supabase.from().update().is() to mark all unread as read', async () => {
      const updateMock = jest.fn().mockReturnValue({
        is: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      mockSupabase.from.mockReturnValue({
        update: updateMock,
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markAll();
      });

      expect(mockSupabase.from).toHaveBeenCalledWith('notifications');
      expect(updateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          read_at: expect.any(String),
        }),
      );
    });

    it('filters by read_at is null in markAll', async () => {
      const isMock = jest.fn().mockResolvedValue({ data: null, error: null });

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          is: isMock,
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markAll();
      });

      expect(isMock).toHaveBeenCalledWith('read_at', null);
    });

    it('sets read_at to ISO string', async () => {
      const updateMock = jest.fn().mockReturnValue({
        is: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      mockSupabase.from.mockReturnValue({
        update: updateMock,
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markAll();
      });

      const callArg = updateMock.mock.calls[0][0];
      expect(typeof callArg.read_at).toBe('string');
      expect(callArg.read_at).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('invalidates notifications and unreadCount queries on success', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          is: jest.fn().mockResolvedValue({ data: null, error: null }),
        }),
      });

      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markAll();
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['notifications'],
        });
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['unreadCount'],
        });
      });

      invalidateSpy.mockRestore();
    });

    it('throws error when update fails', async () => {
      const testError = new Error('Update failed');
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          is: jest.fn().mockResolvedValue({
            data: null,
            error: testError,
          }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await expect(
        act(async () => {
          await result.current.markAll();
        }),
      ).rejects.toThrow('Update failed');
    });
  });

  describe('markOne', () => {
    it('calls supabase.from().update().eq().is() to mark one notification read', async () => {
      const isMock = jest.fn().mockResolvedValue({ data: null, error: null });
      const eqMock = jest.fn().mockReturnValue({
        is: isMock,
      });

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: eqMock,
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markOne('notif-123');
      });

      expect(eqMock).toHaveBeenCalledWith('id', 'notif-123');
    });

    it('filters by read_at is null in markOne', async () => {
      const isMock = jest.fn().mockResolvedValue({ data: null, error: null });

      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: isMock,
          }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markOne('notif-456');
      });

      expect(isMock).toHaveBeenCalledWith('read_at', null);
    });

    it('sets read_at to ISO string in markOne', async () => {
      const updateMock = jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          is: jest.fn().mockResolvedValue({ data: null, error: null }),
        }),
      });

      mockSupabase.from.mockReturnValue({
        update: updateMock,
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markOne('notif-789');
      });

      const callArg = updateMock.mock.calls[0][0];
      expect(typeof callArg.read_at).toBe('string');
      expect(callArg.read_at).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('invalidates notifications and unreadCount queries on success', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      });

      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markOne('notif-xyz');
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['notifications'],
        });
        expect(invalidateSpy).toHaveBeenCalledWith({
          queryKey: ['unreadCount'],
        });
      });

      invalidateSpy.mockRestore();
    });

    it('throws error when markOne update fails', async () => {
      const testError = new Error('Single update failed');
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({
              data: null,
              error: testError,
            }),
          }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await expect(
        act(async () => {
          await result.current.markOne('notif-error');
        }),
      ).rejects.toThrow('Single update failed');
    });

    it('handles multiple markOne calls sequentially', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markOne('notif-1');
        await result.current.markOne('notif-2');
        await result.current.markOne('notif-3');
      });

      const eqMock = mockSupabase.from().update().eq;
      expect(eqMock).toHaveBeenCalledTimes(3);
      expect(eqMock).toHaveBeenNthCalledWith(1, 'id', 'notif-1');
      expect(eqMock).toHaveBeenNthCalledWith(2, 'id', 'notif-2');
      expect(eqMock).toHaveBeenNthCalledWith(3, 'id', 'notif-3');
    });
  });

  describe('isMarking state', () => {
    it('exposes isMarking as false initially', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          is: jest.fn().mockResolvedValue({ data: null, error: null }),
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      expect(result.current.isMarking).toBe(false);
    });

    it('exposes isMarking state', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          is: jest.fn().mockResolvedValue({ data: null, error: null }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      expect(result.current.isMarking).toBe(false);

      await act(async () => {
        await result.current.markAll();
      });

      expect(result.current.isMarking).toBe(false);
    });
  });

  describe('return interface', () => {
    it('returns UseMarkNotificationsReadResult with all required fields', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          is: jest.fn().mockResolvedValue({ data: null, error: null }),
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      const resultValue = result.current as UseMarkNotificationsReadResult;
      expect(resultValue).toHaveProperty('markAll');
      expect(resultValue).toHaveProperty('markOne');
      expect(resultValue).toHaveProperty('isMarking');
      expect(typeof resultValue.markAll).toBe('function');
      expect(typeof resultValue.markOne).toBe('function');
      expect(typeof resultValue.isMarking).toBe('boolean');
    });
  });

  describe('separate mutation instances', () => {
    it('markAll and markOne use separate mutations', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          is: jest.fn().mockResolvedValue({ data: null, error: null }),
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      });

      const { result } = await renderHookWithProvider(() =>
        useMarkNotificationsRead(),
      );

      await act(async () => {
        await result.current.markAll();
        await result.current.markOne('notif-single');
      });

      const updateMock = mockSupabase.from().update;
      expect(updateMock).toHaveBeenCalledTimes(2);
    });
  });
});
