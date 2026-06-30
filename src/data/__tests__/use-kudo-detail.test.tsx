/**
 * Tests for useKudoDetail hook.
 * Covers: fetches single kudo by id with same joins as feed; disabled when id empty;
 * returns mapped KudosView; null when not found; error on failure.
 */
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useKudoDetail } from '../use-kudo-detail';
import { createTestQueryClient } from '../../test/render-with-providers';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

jest.mock('../query-keys', () => ({
  queryKeys: {
    kudoDetail: jest.fn((id: string) => ['kudoDetail', id]),
  },
}));

jest.mock('../kudos-helpers', () => ({
  getAuthUserId: jest.fn(() => Promise.resolve('auth-user-123')),
  getCurrentSunnerId: jest.fn(() => Promise.resolve('current-user-123')),
  getLikedKudoIds: jest.fn(() => Promise.resolve(new Set(['kudo-1']))),
}));

import { supabase } from '../../lib/supabase';
import { getCurrentSunnerId, getLikedKudoIds } from '../kudos-helpers';

const mockSupabase = supabase as jest.Mocked<any>;
const mockGetCurrentSunnerId = getCurrentSunnerId as jest.Mock;
const mockGetLikedKudoIds = getLikedKudoIds as jest.Mock;

describe('useKudoDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetCurrentSunnerId.mockResolvedValue('current-user-123');
    mockGetLikedKudoIds.mockResolvedValue(new Set(['kudo-1']));
  });

  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  describe('successful fetch', () => {
    it('fetches a kudo and maps to KudosView', async () => {
      const rawRow = {
        id: 'kudo-1',
        sender_id: 's1',
        receiver_id: 'r1',
        title: 'IDOL GIỚI TRẺ',
        body: 'Cảm ơn em',
        is_anonymous: false,
        anonymous_nickname: null,
        heart_count: 1000,
        photo_urls: [],
        status: 'active',
        created_at: '2025-10-30T10:00:00.000Z',
        deleted_at: null,
        sender: {
          id: 's1',
          full_name: 'Đỗ Hoàng Hiệp',
          role_code: 'CECV10',
          avatar_url: 'https://example.com/a.png',
          kudos_received_count: 0,
          unique_sender_count: 5,
          department_id: 'd1',
        },
        receiver: {
          id: 'r1',
          full_name: 'Dương Thúy An',
          role_code: 'DEV01',
          avatar_url: 'https://example.com/b.png',
          kudos_received_count: 30,
          unique_sender_count: 10,
          department_id: 'd1',
        },
        kudo_hashtags: [{ hashtag_id: 'h1', hashtags: { tag: 'Dedicated' } }],
      };

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: rawRow,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = await renderHook(
        () => useKudoDetail('kudo-1'),
        { wrapper: createWrapper() }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.kudo).not.toBeNull();
      expect(result.current.kudo?.kudoId).toBe('kudo-1');
      expect(result.current.kudo?.title).toBe('IDOL GIỚI TRẺ');
      expect(result.current.isError).toBe(false);
    });

    it('returns null when kudo not found', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: null,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = await renderHook(
        () => useKudoDetail('non-existent'),
        { wrapper: createWrapper() }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.kudo).toBeNull();
      expect(result.current.isError).toBe(false);
    });
  });

  describe('disabled when no id', () => {
    it('does not fetch when kudoId is empty string', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                maybeSingle: jest.fn(),
              }),
            }),
          }),
        }),
      });

      const { result } = await renderHook(
        () => useKudoDetail(''),
        { wrapper: createWrapper() }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Query is disabled (enabled: kudoId.length > 0)
      expect(result.current.kudo).toBeNull();
      expect(mockSupabase.from).not.toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('sets isError when supabase query fails', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: null,
                  error: new Error('Database error'),
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = await renderHook(
        () => useKudoDetail('kudo-1'),
        { wrapper: createWrapper() }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isError).toBe(true);
      expect(result.current.kudo).toBeNull();
    });
  });
});
