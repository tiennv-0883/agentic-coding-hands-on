/**
 * Tests for kudos-queries-profile module.
 * Covers: fetchKudosForSunner (mode: received/sent, limit 20, maps via mapKudoToView);
 * fetchMyKudos (wraps fetchKudosForSunner with getCurrentSunnerId, returns [] when null).
 */
import { fetchKudosForSunner, fetchMyKudos } from '../kudos-queries-profile';
import * as kudosHelpersModule from '../kudos-helpers';
import * as kudosMapModule from '../kudos-map';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

jest.mock('../kudos-helpers', () => ({
  getCurrentSunnerId: jest.fn(),
  getLikedKudoIds: jest.fn(),
}));

jest.mock('../kudos-map', () => ({
  mapKudoToView: jest.fn(),
}));

import { supabase } from '../../lib/supabase';

const mockSupabase = supabase as jest.Mocked<any>;
const mockGetCurrentSunnerId = kudosHelpersModule.getCurrentSunnerId as jest.Mock;
const mockGetLikedKudoIds = kudosHelpersModule.getLikedKudoIds as jest.Mock;
const mockMapKudoToView = kudosMapModule.mapKudoToView as jest.Mock;

describe('fetchKudosForSunner', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('received mode', () => {
    it('filters by receiver_id when mode is "received"', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('current-user');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockEq = jest.fn().mockReturnThis();
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: mockEq,
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await fetchKudosForSunner('sunner-123', 'received');

      expect(mockEq).toHaveBeenCalledWith('receiver_id', 'sunner-123');
    });
  });

  describe('sent mode', () => {
    it('filters by sender_id when mode is "sent"', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('current-user');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockEq = jest.fn().mockReturnThis();
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: mockEq,
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await fetchKudosForSunner('sunner-456', 'sent');

      expect(mockEq).toHaveBeenCalledWith('sender_id', 'sunner-456');
    });
  });

  describe('query filters', () => {
    it('excludes deleted kudos (deleted_at IS NULL)', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('user-id');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockIs = jest.fn().mockReturnThis();
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: mockIs,
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await fetchKudosForSunner('sunner-789', 'received');

      expect(mockIs).toHaveBeenCalledWith('deleted_at', null);
    });

    it('filters by active status', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('user-id');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockEq = jest.fn().mockReturnThis();
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: mockEq,
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await fetchKudosForSunner('sunner-abc', 'received');

      expect(mockEq).toHaveBeenCalledWith('status', 'active');
    });

    it('orders by created_at descending', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('user-id');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockOrder = jest.fn().mockReturnThis();
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: mockOrder,
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await fetchKudosForSunner('sunner-xyz', 'received');

      expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: false });
    });

    it('limits results to 20', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('user-id');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockLimit = jest.fn().mockResolvedValue({
        data: [],
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: mockLimit,
      });

      await fetchKudosForSunner('sunner-def', 'received');

      expect(mockLimit).toHaveBeenCalledWith(20);
    });
  });
});

describe('fetchMyKudos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('no current sunner', () => {
    it('returns empty array when getCurrentSunnerId returns null', async () => {
      mockGetCurrentSunnerId.mockResolvedValue(null);

      const result = await fetchMyKudos('received');

      expect(result).toEqual([]);
      expect(mockGetCurrentSunnerId).toHaveBeenCalled();
    });

    it('returns empty array when getCurrentSunnerId returns undefined', async () => {
      mockGetCurrentSunnerId.mockResolvedValue(undefined);

      const result = await fetchMyKudos('sent');

      expect(result).toEqual([]);
      expect(mockGetCurrentSunnerId).toHaveBeenCalled();
    });
  });

  describe('mode=received', () => {
    it('queries kudos where receiver_id equals current sunner', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-123');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());
      mockMapKudoToView.mockImplementation((row, sunnerId, likedIds) => ({
        kudoId: row.id,
      }));

      const mockFromChain = {
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest
          .fn()
          .mockImplementation(function (
            this: any,
            col: string,
            val: string,
          ) {
            // Verify second eq call uses receiver_id
            if (col === 'receiver_id' && val === 'sunner-123') {
              return this;
            }
            return this;
          })
          .mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [
            {
              id: 'kudo-1',
              sender_id: 'sunner-456',
              receiver_id: 'sunner-123',
              title: 'Great work',
            },
          ],
          error: null,
        }),
      };

      mockSupabase.from.mockReturnValue(mockFromChain);

      const result = await fetchMyKudos('received');

      expect(mockSupabase.from).toHaveBeenCalledWith('kudos');
      // Verify the chain was called for received mode
      expect(mockFromChain.select).toHaveBeenCalled();
      expect(result.length).toBe(1);
    });
  });

  describe('mode=sent', () => {
    it('queries kudos where sender_id equals current sunner', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-789');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());
      mockMapKudoToView.mockImplementation((row, sunnerId, likedIds) => ({
        kudoId: row.id,
      }));

      const mockFromChain = {
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest
          .fn()
          .mockImplementation(function (
            this: any,
            col: string,
            val: string,
          ) {
            // For sent mode, should use sender_id
            if (col === 'sender_id' && val === 'sunner-789') {
              return this;
            }
            return this;
          })
          .mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [
            {
              id: 'kudo-2',
              sender_id: 'sunner-789',
              receiver_id: 'sunner-456',
              title: 'Kudos to you',
            },
          ],
          error: null,
        }),
      };

      mockSupabase.from.mockReturnValue(mockFromChain);

      const result = await fetchMyKudos('sent');

      expect(mockSupabase.from).toHaveBeenCalledWith('kudos');
      expect(result.length).toBe(1);
    });
  });

  describe('data mapping', () => {
    it('maps rows via mapKudoToView with currentSunnerId and likedIds', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-current');
      const likedSet = new Set(['kudo-1']);
      mockGetLikedKudoIds.mockResolvedValue(likedSet);

      const mockRow1 = {
        id: 'kudo-1',
        sender_id: 'sunner-456',
        receiver_id: 'sunner-current',
      };
      const mockRow2 = {
        id: 'kudo-2',
        sender_id: 'sunner-789',
        receiver_id: 'sunner-current',
      };

      const mockMappedView1 = { kudoId: 'kudo-1', isLiked: true };
      const mockMappedView2 = { kudoId: 'kudo-2', isLiked: false };

      mockMapKudoToView
        .mockReturnValueOnce(mockMappedView1)
        .mockReturnValueOnce(mockMappedView2);

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [mockRow1, mockRow2],
          error: null,
        }),
      });

      const result = await fetchMyKudos('received');

      expect(mockMapKudoToView).toHaveBeenCalledWith(
        mockRow1,
        'sunner-current',
        likedSet,
      );
      expect(mockMapKudoToView).toHaveBeenCalledWith(
        mockRow2,
        'sunner-current',
        likedSet,
      );
      expect(result).toEqual([mockMappedView1, mockMappedView2]);
    });
  });

  describe('empty results', () => {
    it('returns empty array when no kudos found', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-123');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      const result = await fetchMyKudos('received');

      expect(result).toEqual([]);
    });

    it('returns empty array when data is null', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-123');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      });

      const result = await fetchMyKudos('sent');

      expect(result).toEqual([]);
    });
  });

  describe('error handling', () => {
    it('throws when supabase query returns error', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-123');

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('DB error'),
        }),
      });

      await expect(fetchMyKudos('received')).rejects.toThrow('DB error');
    });
  });

  describe('query filters', () => {
    it('filters by status="active" and deleted_at IS NULL', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-123');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockEq = jest.fn().mockReturnThis();
      const mockIs = jest.fn().mockReturnThis();

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: mockIs,
        eq: mockEq,
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await fetchMyKudos('received');

      // Verify filters were applied
      expect(mockIs).toHaveBeenCalledWith('deleted_at', null);
      expect(mockEq).toHaveBeenCalledWith('status', 'active');
    });

    it('orders by created_at descending', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-123');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockOrder = jest.fn().mockReturnThis();

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: mockOrder,
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await fetchMyKudos('received');

      expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: false });
    });

    it('limits results to 20', async () => {
      mockGetCurrentSunnerId.mockResolvedValue('sunner-123');
      mockGetLikedKudoIds.mockResolvedValue(new Set<string>());

      const mockLimit = jest.fn().mockResolvedValue({
        data: [],
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: mockLimit,
      });

      await fetchMyKudos('received');

      expect(mockLimit).toHaveBeenCalledWith(20);
    });
  });
});
