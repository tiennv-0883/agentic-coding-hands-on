/**
 * Tests for useSearchSunnersPaged hook.
 * Covers: Supabase integration, pagination, departmentName mapping,
 * isEmpty logic, and getNextPageParam (TC_FUN_012).
 */
import { renderHook, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import {
  useSearchSunnersPaged,
  SEARCH_PAGE_SIZE,
  type SearchSunnerItem,
} from '../use-search-sunners-paged';
import * as supabaseModule from '../../lib/supabase';

// ─── Mock Supabase ────────────────────────────────────────────────────────
jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

interface MockSunnerRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
  departments: { name: string } | { name: string }[] | null;
}

function makeMockRow(overrides: Partial<MockSunnerRow> = {}): MockSunnerRow {
  return {
    id: 's1',
    full_name: 'Nguyễn Văn A',
    avatar_url: 'https://example.com/avatar.jpg',
    departments: { name: 'CEVC1' },
    ...overrides,
  };
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
}

function Wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = makeQueryClient();
  return React.createElement(QueryClientProvider, { client: queryClient }, children);
}

async function renderSearchHook(query: string) {
  return renderHook(() => useSearchSunnersPaged(query), { wrapper: Wrapper });
}

// ─── Tests ────────────────────────────────────────────────────────────────

describe('useSearchSunnersPaged', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('disabled state (empty query)', () => {
    it('disabled when query is empty', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      });

      const { result } = await renderSearchHook('');

      expect(result.current.results).toEqual([]);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isEmpty).toBe(false);
    });

    it('disabled when query is only whitespace', async () => {
      const { result } = await renderSearchHook('   ');

      expect(result.current.results).toEqual([]);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isEmpty).toBe(false);
    });
  });

  describe('departmentName mapping', () => {
    it('extracts department name when departments is an object', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;

      const rows = [
        makeMockRow({
          id: 's1',
          full_name: 'Alice',
          departments: { name: 'CEVC1' },
        }),
      ];

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: rows, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('Alice');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.results).toHaveLength(1);
      expect(result.current.results[0]?.departmentName).toBe('CEVC1');
    });

    it('extracts first department when departments is an array', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const rows = [
        makeMockRow({
          id: 's1',
          full_name: 'Alice',
          departments: [{ name: 'CEVC1' }, { name: 'CEVC2' }],
        }),
      ];

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: rows, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('Alice');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.results[0]?.departmentName).toBe('CEVC1');
    });

    it('returns empty string when departments is null', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const rows = [
        makeMockRow({
          id: 's1',
          full_name: 'Alice',
          departments: null,
        }),
      ];

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: rows, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('Alice');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.results[0]?.departmentName).toBe('');
    });

    it('returns empty string when array departments has no items', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const rows = [
        makeMockRow({
          id: 's1',
          full_name: 'Alice',
          departments: [],
        }),
      ];

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: rows, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('Alice');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.results[0]?.departmentName).toBe('');
    });
  });

  describe('isEmpty logic (TC_FUN_004/010)', () => {
    it('isEmpty is true when query is non-empty, not loading, and zero results', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('nonexistent');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isEmpty).toBe(true);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.results).toHaveLength(0);
    });

    it('isEmpty is false when results are present', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const rows = [makeMockRow({ id: 's1', full_name: 'Alice' })];

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: rows, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('Alice');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.isEmpty).toBe(false);
      expect(result.current.results).toHaveLength(1);
    });

    it('isEmpty is false when query is empty (disabled state)', async () => {
      const { result } = await renderSearchHook('');

      expect(result.current.isEmpty).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('getNextPageParam (pagination logic TC_FUN_012)', () => {
    it('hasNextPage is true when last page has exactly SEARCH_PAGE_SIZE results', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const fullPage = Array.from({ length: SEARCH_PAGE_SIZE }, (_, i) =>
        makeMockRow({
          id: `s${i}`,
          full_name: `User ${i}`,
        }),
      );

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: fullPage, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('User');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.hasNextPage).toBe(true);
    });

    it('hasNextPage is false when last page has fewer than SEARCH_PAGE_SIZE results', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const partialPage = Array.from({ length: 5 }, (_, i) =>
        makeMockRow({
          id: `s${i}`,
          full_name: `User ${i}`,
        }),
      );

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({
                data: partialPage,
                error: null,
              }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('User');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.hasNextPage).toBe(false);
    });

    it('hasNextPage is false when result count is zero', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('nonexistent');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.hasNextPage).toBe(false);
    });
  });

  describe('data mapping', () => {
    it('maps row fields to SearchSunnerItem correctly', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const rows = [
        makeMockRow({
          id: 's-abc',
          full_name: 'Nguyễn Văn A',
          avatar_url: 'https://example.com/avatar.jpg',
          departments: { name: 'CEVC1' },
        }),
      ];

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: rows, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('Nguyễn');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      const item = result.current.results[0];
      expect(item).toEqual({
        id: 's-abc',
        fullName: 'Nguyễn Văn A',
        departmentName: 'CEVC1',
        avatarUrl: 'https://example.com/avatar.jpg',
      });
    });

    it('handles null avatarUrl', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      const rows = [
        makeMockRow({
          id: 's1',
          full_name: 'Bob',
          avatar_url: null,
        }),
      ];

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: rows, error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('Bob');

      await act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      });

      expect(result.current.results[0]?.avatarUrl).toBeNull();
    });
  });

  describe('isFetchingNextPage', () => {
    it('exposes isFetchingNextPage state', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('test');

      expect(typeof result.current.isFetchingNextPage).toBe('boolean');
    });
  });

  describe('fetchNextPage', () => {
    it('exposes fetchNextPage function', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<
        typeof supabaseModule.supabase
      >;

      (mockSupabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          ilike: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              range: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      } as any);

      const { result } = await renderSearchHook('test');

      expect(typeof result.current.fetchNextPage).toBe('function');
    });
  });
});
