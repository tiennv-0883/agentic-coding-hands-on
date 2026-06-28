/**
 * Tests for useMyKudos and useSunnerKudos hooks.
 * Covers: useMyKudos (calls useQuery with queryKey: myKudos[mode], staleTime: 30s);
 * useSunnerKudos (disabled when sunnerId is empty, exposes kudos/isLoading/isError,
 * defaults mode to 'received').
 */
import { renderHook } from '@testing-library/react-native';
import { useMyKudos, useSunnerKudos } from '../use-my-kudos';

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(),
}));

jest.mock('../kudos-queries-profile', () => ({
  fetchMyKudos: jest.fn(),
  fetchKudosForSunner: jest.fn(),
}));

import { useQuery } from '@tanstack/react-query';

const mockUseQuery = useQuery as jest.Mock;

describe('useMyKudos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('calls useQuery with correct queryKey for "received"', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useMyKudos('received'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['myKudos', 'received'],
        }),
      );
    });

    it('calls useQuery with correct queryKey for "sent"', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useMyKudos('sent'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['myKudos', 'sent'],
        }),
      );
    });

    it('sets staleTime to 30 seconds', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useMyKudos('received'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          staleTime: 30_000,
        }),
      );
    });

    it('returns empty kudos array when data is undefined', async () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useMyKudos('received'));

      expect(result.current.kudos).toEqual([]);
    });

    it('returns kudos array from data', async () => {
      const mockKudos = [
        {
          kudoId: 'k1',
          senderSunnerId: 's1',
          receiverSunnerId: 'r1',
          sender: { name: 'Alice', roleCode: 'SWE' },
          receiver: { name: 'Bob', roleCode: 'PM', starTier: 2 as const },
          time: '10:00 - 06/25/2025',
          title: 'Great',
          body: 'Job',
          hashtags: [],
          heartCount: 5,
          liked: false,
          likeDisabled: false,
          photoUrls: [],
          isAnonymous: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: mockKudos,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useMyKudos('received'));

      expect(result.current.kudos).toEqual(mockKudos);
    });

    it('exposes isLoading flag', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: true,
        isError: false,
      });

      const { result } = await renderHook(() => useMyKudos('received'));

      expect(result.current.isLoading).toBe(true);
    });

    it('exposes isError flag', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: true,
      });

      const { result } = await renderHook(() => useMyKudos('received'));

      expect(result.current.isError).toBe(true);
    });
  });

  describe('mode parameter', () => {
    it('passes received mode to useQuery', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useMyKudos('received'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['myKudos', 'received'],
        }),
      );
    });

    it('passes sent mode to useQuery', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useMyKudos('sent'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['myKudos', 'sent'],
        }),
      );
    });
  });
});

describe('useSunnerKudos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization with valid sunnerId', () => {
    it('calls useQuery with correct queryKey', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerKudos('sunner-123', 'received'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerKudos', 'sunner-123', 'received'],
          enabled: true,
        }),
      );
    });

    it('defaults mode to "received"', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerKudos('sunner-123'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerKudos', 'sunner-123', 'received'],
        }),
      );
    });

    it('supports "sent" mode', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerKudos('sunner-456', 'sent'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerKudos', 'sunner-456', 'sent'],
        }),
      );
    });

    it('sets staleTime to 30 seconds', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerKudos('sunner-123', 'received'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          staleTime: 30_000,
        }),
      );
    });

    it('returns empty array when data is undefined', async () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerKudos('sunner-123'));

      expect(result.current.kudos).toEqual([]);
    });

    it('returns kudos array from data', async () => {
      const mockKudos = [
        {
          kudoId: 'k2',
          senderSunnerId: 's2',
          receiverSunnerId: 'r2',
          sender: { name: 'Carol', roleCode: 'QA' },
          receiver: { name: 'Dave', roleCode: 'BA', starTier: 1 as const },
          time: '11:00 - 06/25/2025',
          title: 'Nice',
          body: 'Work',
          hashtags: [],
          heartCount: 10,
          liked: true,
          likeDisabled: false,
          photoUrls: [],
          isAnonymous: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: mockKudos,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerKudos('sunner-789'));

      expect(result.current.kudos).toEqual(mockKudos);
    });

    it('exposes isLoading flag', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: true,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerKudos('sunner-123'));

      expect(result.current.isLoading).toBe(true);
    });

    it('exposes isError flag', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: true,
      });

      const { result } = await renderHook(() => useSunnerKudos('sunner-123'));

      expect(result.current.isError).toBe(true);
    });
  });

  describe('initialization with empty sunnerId', () => {
    it('disables query when sunnerId is empty string', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerKudos('', 'received'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerKudos', '', 'received'],
          enabled: false,
        }),
      );
    });

    it('returns empty array when disabled', async () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerKudos(''));

      expect(result.current.kudos).toEqual([]);
    });
  });

  describe('params combinations', () => {
    it('handles different sunnerId values', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerKudos('sunner-456', 'received'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerKudos', 'sunner-456', 'received'],
        }),
      );
    });

    it('handles different mode values for same sunnerId', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerKudos('sunner-789', 'sent'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerKudos', 'sunner-789', 'sent'],
        }),
      );
    });
  });

  describe('result shape', () => {
    it('returns object with kudos, isLoading, isError properties', async () => {
      mockUseQuery.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerKudos('sunner-123'));

      expect(result.current).toHaveProperty('kudos');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('isError');
    });
  });
});
