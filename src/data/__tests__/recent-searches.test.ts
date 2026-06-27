/**
 * Tests for recent-searches data layer.
 * Covers: fetchRecentSearches (empty/auth/mapping/joins),
 * recordRecentSearch (upsert), removeRecentSearch (delete).
 */
import * as supabaseModule from '../../lib/supabase';
import {
  fetchRecentSearches,
  recordRecentSearch,
  removeRecentSearch,
  RECENT_SEARCH_LIMIT,
} from '../recent-searches';
import type { SearchSunnerItem } from '../use-search-sunners-paged';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      getUser: jest.fn(),
    },
  },
}));

describe('recent-searches', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchRecentSearches', () => {
    it('returns empty array when no user is authenticated', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
      });

      const result = await fetchRecentSearches();

      expect(result).toEqual([]);
    });

    it('fetches recent searches with correct query shape', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await fetchRecentSearches();

      expect(mockSupabase.from).toHaveBeenCalledWith('recent_searches');
      expect(mockChain.select).toHaveBeenCalledWith(
        'sunner_id, sunners(id, full_name, avatar_url, departments(name))',
      );
      expect(mockChain.order).toHaveBeenCalledWith('searched_at', {
        ascending: false,
      });
      expect(mockChain.limit).toHaveBeenCalledWith(RECENT_SEARCH_LIMIT);
    });

    it('maps single department object correctly', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [
            {
              sunner_id: 's1',
              sunners: {
                id: 's1',
                full_name: 'Alice',
                avatar_url: 'https://example.com/alice.jpg',
                departments: { name: 'HR' },
              },
            },
          ],
          error: null,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      const result = await fetchRecentSearches();

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 's1',
        fullName: 'Alice',
        avatarUrl: 'https://example.com/alice.jpg',
        departmentName: 'HR',
      });
    });

    it('maps array of departments (takes first)', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [
            {
              sunner_id: 's1',
              sunners: {
                id: 's1',
                full_name: 'Alice',
                avatar_url: null,
                departments: [{ name: 'HR' }, { name: 'Finance' }],
              },
            },
          ],
          error: null,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      const result = await fetchRecentSearches();

      expect(result).toHaveLength(1);
      expect(result[0].departmentName).toBe('HR');
    });

    it('handles null departments', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [
            {
              sunner_id: 's1',
              sunners: {
                id: 's1',
                full_name: 'Bob',
                avatar_url: 'https://example.com/bob.jpg',
                departments: null,
              },
            },
          ],
          error: null,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      const result = await fetchRecentSearches();

      expect(result).toHaveLength(1);
      expect(result[0].departmentName).toBe('');
    });

    it('filters out rows with null sunners', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [
            {
              sunner_id: 's1',
              sunners: {
                id: 's1',
                full_name: 'Alice',
                avatar_url: null,
                departments: { name: 'HR' },
              },
            },
            {
              sunner_id: 's2',
              sunners: null,
            },
            {
              sunner_id: 's3',
              sunners: {
                id: 's3',
                full_name: 'Bob',
                avatar_url: null,
                departments: { name: 'Tech' },
              },
            },
          ],
          error: null,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      const result = await fetchRecentSearches();

      expect(result).toHaveLength(2);
      expect(result[0].fullName).toBe('Alice');
      expect(result[1].fullName).toBe('Bob');
    });

    it('throws on supabase error', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('Query failed'),
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await expect(fetchRecentSearches()).rejects.toThrow('Query failed');
    });
  });

  describe('recordRecentSearch', () => {
    it('does nothing when no user is authenticated', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
      });

      await recordRecentSearch('s-123');

      expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    it('upserts with correct payload shape', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        upsert: jest.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await recordRecentSearch('s-456');

      expect(mockSupabase.from).toHaveBeenCalledWith('recent_searches');
      expect(mockChain.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: 'user-123',
          sunner_id: 's-456',
          searched_at: expect.any(String),
        }),
        { onConflict: 'user_id,sunner_id' },
      );
    });

    it('includes ISO timestamp in upsert', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        upsert: jest.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await recordRecentSearch('s-123');

      const callArg = mockChain.upsert.mock.calls[0][0];
      expect(callArg.searched_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('throws on upsert error', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const mockChain = {
        upsert: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('Upsert failed'),
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await expect(recordRecentSearch('s-123')).rejects.toThrow('Upsert failed');
    });
  });

  describe('removeRecentSearch', () => {
    it('does nothing when no user is authenticated', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
      });

      await removeRecentSearch('s-123');

      expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    it('deletes with correct filter chain', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const eqMock1 = jest.fn();
      const eqMock2 = jest.fn().mockResolvedValue({ data: null, error: null });
      const eqChain = { eq: eqMock2 };
      eqMock1.mockReturnValue(eqChain);

      const mockChain = {
        delete: jest.fn().mockReturnValue({
          eq: eqMock1,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await removeRecentSearch('s-456');

      expect(mockSupabase.from).toHaveBeenCalledWith('recent_searches');
      expect(mockChain.delete).toHaveBeenCalled();
      expect(eqMock1).toHaveBeenCalledWith('user_id', 'user-123');
      expect(eqMock2).toHaveBeenCalledWith('sunner_id', 's-456');
    });

    it('throws on delete error', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-123' } },
      });

      const eqMock1 = jest.fn();
      const eqMock2 = jest.fn().mockResolvedValue({
        data: null,
        error: new Error('Delete failed'),
      });
      const eqChain = { eq: eqMock2 };
      eqMock1.mockReturnValue(eqChain);

      const mockChain = {
        delete: jest.fn().mockReturnValue({
          eq: eqMock1,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await expect(removeRecentSearch('s-123')).rejects.toThrow('Delete failed');
    });

    it('deletes correct record by user_id and sunner_id', async () => {
      const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
      (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user-abc' } },
      });

      const eqMock1 = jest.fn();
      const eqMock2 = jest.fn().mockResolvedValue({ data: null, error: null });
      const eqChain = {
        eq: eqMock2,
      };
      eqMock1.mockReturnValue(eqChain);

      const mockChain = {
        delete: jest.fn().mockReturnValue({
          eq: eqMock1,
        }),
      };

      (mockSupabase.from as jest.Mock).mockReturnValue(mockChain);

      await removeRecentSearch('s-xyz');

      expect(eqMock1).toHaveBeenCalledWith('user_id', 'user-abc');
      expect(eqMock2).toHaveBeenCalledWith('sunner_id', 's-xyz');
    });
  });
});
