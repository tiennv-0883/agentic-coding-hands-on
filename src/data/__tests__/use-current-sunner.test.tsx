/**
 * Tests for useCurrentSunner hook.
 * Covers: null when no auth user; maps sunner row → {id, fullName, roleCode, avatarUrl, badge};
 * badge derivation: >=50 → 'Legend Hero', >=20 → 'Rising Hero', else undefined.
 */
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useCurrentSunner } from '../use-current-sunner';
import { createTestQueryClient } from '../../test/render-with-providers';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
  },
}));

import { supabase } from '../../lib/supabase';

const mockSupabase = supabase as jest.Mocked<any>;

describe('useCurrentSunner', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createWrapper = () => {
    const queryClient = createTestQueryClient();
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  describe('authentication', () => {
    it('returns null profile when no auth user', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: null },
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.profile).toBeNull();
      expect(result.current.isError).toBe(false);
    });

    it('returns null profile when sunner row not found', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: null,
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.profile).toBeNull();
    });
  });

  describe('data mapping', () => {
    it('maps sunner row to CurrentSunnerProfile correctly', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-456',
                full_name: 'Tien Nguyen',
                role_code: 'SWE',
                avatar_url: 'https://example.com/avatar.jpg',
                kudos_received_count: 25,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.profile).toEqual({
        id: 'sunner-456',
        fullName: 'Tien Nguyen',
        roleCode: 'SWE',
        avatarUrl: 'https://example.com/avatar.jpg',
        badge: 'Rising Hero',
        kudosReceivedCount: 25,
      });
    });

    it('handles null full_name, role_code, avatar_url gracefully', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-789',
                full_name: null,
                role_code: null,
                avatar_url: null,
                kudos_received_count: 10,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.profile).toEqual({
        id: 'sunner-789',
        fullName: '',
        roleCode: '',
        avatarUrl: null,
        badge: undefined,
        kudosReceivedCount: 10,
      });
    });
  });

  describe('badge derivation', () => {
    it('returns "Legend Hero" when kudos_received_count >= 50', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-1',
                full_name: 'Alice',
                role_code: 'PM',
                avatar_url: null,
                kudos_received_count: 50,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.profile?.badge).toBe('Legend Hero');
      });
    });

    it('returns "Legend Hero" for count > 50', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-2',
                full_name: 'Bob',
                role_code: 'SWE',
                avatar_url: null,
                kudos_received_count: 100,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.profile?.badge).toBe('Legend Hero');
      });
    });

    it('returns "Rising Hero" when kudos_received_count >= 20 and < 50', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-3',
                full_name: 'Charlie',
                role_code: 'DEV',
                avatar_url: null,
                kudos_received_count: 20,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.profile?.badge).toBe('Rising Hero');
      });
    });

    it('returns "Rising Hero" for count between 20 and 49', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-4',
                full_name: 'Diana',
                role_code: 'QA',
                avatar_url: null,
                kudos_received_count: 35,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.profile?.badge).toBe('Rising Hero');
      });
    });

    it('returns undefined badge when kudos_received_count < 20', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-5',
                full_name: 'Eve',
                role_code: 'HR',
                avatar_url: null,
                kudos_received_count: 10,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.profile?.badge).toBeUndefined();
      });
    });

    it('returns undefined badge when kudos_received_count is 0', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                id: 'sunner-6',
                full_name: 'Frank',
                role_code: 'CS',
                avatar_url: null,
                kudos_received_count: 0,
              },
              error: null,
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.profile?.badge).toBeUndefined();
      });
    });
  });

  describe('error handling', () => {
    it('returns isError=true when supabase query fails', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: 'auth-123' } },
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: null,
              error: new Error('Supabase error'),
            }),
          }),
        }),
      });

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });

  describe('loading state', () => {
    it('shows isLoading=true while fetching', async () => {
      let resolveAuth: (value: any) => void;
      const authPromise = new Promise(resolve => {
        resolveAuth = resolve;
      });

      mockSupabase.auth.getUser.mockReturnValue(authPromise);

      const { result } = await renderHook(() => useCurrentSunner(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);

      resolveAuth!({
        data: { user: null },
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });
});
