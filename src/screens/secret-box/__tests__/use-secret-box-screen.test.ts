/**
 * Tests for useSecretBoxScreen hook.
 * Covers: unopened from usePersonalStats().stats.secretBoxUnopened (0 fallback)
 * or from RPC remaining after open; onOpen guards (unopened===0 or isOpening);
 * onOpen success sets reward + updates unopened via remaining; onOpen failure
 * shows toast; onBack → navigation.goBack().
 */
import { renderHook, act } from '@testing-library/react-native';
import { useSecretBoxScreen, type UseSecretBoxScreenResult } from '../use-secret-box-screen';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../../../data/use-personal-stats', () => ({
  usePersonalStats: jest.fn(),
}));

jest.mock('../../../data/use-open-secret-box', () => ({
  useOpenSecretBox: jest.fn(),
}));

jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({ t: (key: string) => key })),
}));

jest.mock('../../../features/kudos/toast', () => ({
  useToast: jest.fn(() => ({ showToast: jest.fn() })),
}));

import { useNavigation } from '@react-navigation/native';
import { usePersonalStats } from '../../../data/use-personal-stats';
import { useOpenSecretBox } from '../../../data/use-open-secret-box';
import { useToast } from '../../../features/kudos/toast';

const mockUseNavigation = useNavigation as jest.Mock;
const mockUsePersonalStats = usePersonalStats as jest.Mock;
const mockUseOpenSecretBox = useOpenSecretBox as jest.Mock;
const mockUseToast = useToast as jest.Mock;

describe('useSecretBoxScreen', () => {
  const mockNavigation = {
    goBack: jest.fn(),
  };

  const mockOpenAsync = jest.fn();
  const mockShowToast = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseNavigation.mockReturnValue(mockNavigation);

    mockUsePersonalStats.mockReturnValue({
      stats: {
        receivedCount: 5,
        sentCount: 3,
        heartsReceived: 10,
        secretBoxOpened: 2,
        secretBoxUnopened: 4,
      },
      isLoading: false,
      isError: false,
    });

    mockUseOpenSecretBox.mockReturnValue({
      openAsync: mockOpenAsync,
      isOpening: false,
    });

    mockUseToast.mockReturnValue({
      showToast: mockShowToast,
    });
  });

  describe('initialization', () => {
    it('exposes unopened count from personalStats', async () => {
      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.unopened).toBe(4);
    });

    it('fallback: unopened to 0 when stats is undefined', async () => {
      mockUsePersonalStats.mockReturnValue({
        stats: undefined,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.unopened).toBe(0);
    });

    it('fallback: unopened to 0 when secretBoxUnopened is undefined', async () => {
      mockUsePersonalStats.mockReturnValue({
        stats: {
          receivedCount: 5,
          sentCount: 3,
          heartsReceived: 10,
          secretBoxOpened: 2,
          secretBoxUnopened: undefined,
        },
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.unopened).toBe(0);
    });

    it('isOpening is false initially (driven by the open-animation phase, not the RPC flag)', async () => {
      mockUseOpenSecretBox.mockReturnValue({
        openAsync: mockOpenAsync,
        isOpening: true, // RPC mutation flag — no longer drives the UI phase
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.isOpening).toBe(false);
    });

    it('exposes reward as null initially', async () => {
      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.reward).toBeNull();
    });
  });

  describe('onOpen callback', () => {
    it('does NOT reveal until the open animation ends, even after the RPC resolves', async () => {
      mockOpenAsync.mockResolvedValue({ kind: 'badge', reward: 'Golden Badge', remaining: 3 });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      // RPC done, but the box-click-open video has not finished → still opening,
      // reward NOT yet revealed.
      expect(mockOpenAsync).toHaveBeenCalled();
      expect(result.current.isOpening).toBe(true);
      expect(result.current.opened).toBe(false);
      expect(result.current.reward).toBeNull();
    });

    it('reveals reward + remaining + opened only after onOpeningEnd', async () => {
      mockOpenAsync.mockResolvedValue({ kind: 'badge', reward: 'Golden Badge', remaining: 3 });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      expect(result.current.reward).toBe('Golden Badge');
      expect(result.current.remaining).toBe(3);
      expect(result.current.opened).toBe(true);
      expect(result.current.isOpening).toBe(false);
    });

    it('reveals when the video ends BEFORE the RPC resolves (order-independent)', async () => {
      let resolveOpen: (v: any) => void = () => {};
      mockOpenAsync.mockReturnValue(
        new Promise(res => {
          resolveOpen = res;
        }),
      );

      const { result } = await renderHook(() => useSecretBoxScreen());

      // Kick off open (RPC pending — phase set to 'opening' synchronously), then
      // the video ends first.
      await act(async () => {
        result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });
      expect(result.current.opened).toBe(false); // RPC not resolved yet

      await act(async () => {
        resolveOpen({ kind: 'badge', reward: 'Treasure', remaining: 1 });
        await Promise.resolve(); // flush the awaited continuation in onOpen
      });

      expect(result.current.opened).toBe(true);
      expect(result.current.reward).toBe('Treasure');
    });

    it('does not re-open while already opening', async () => {
      mockOpenAsync.mockResolvedValue({ kind: 'badge', reward: 'Golden Badge', remaining: 3 });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });
      // Already in the opening phase (video not ended) → second tap is a no-op.
      await act(async () => {
        await result.current.onOpen();
      });

      expect(mockOpenAsync).toHaveBeenCalledTimes(1);
    });

    it('does NOT call openAsync when unopened === 0', async () => {
      mockUsePersonalStats.mockReturnValue({
        stats: {
          receivedCount: 5,
          sentCount: 3,
          heartsReceived: 10,
          secretBoxOpened: 2,
          secretBoxUnopened: 0,
        },
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(mockOpenAsync).not.toHaveBeenCalled();
      expect(result.current.reward).toBeNull();
    });

    it('reveals a gift (kind=gift, no badge reward) after the animation ends', async () => {
      mockOpenAsync.mockResolvedValue({ kind: 'gift', reward: null, remaining: 2 });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      // Gift still reveals; just no badge added to the collection.
      expect(result.current.opened).toBe(true);
      expect(result.current.prizeKind).toBe('gift');
      expect(result.current.reward).toBeNull();
      expect(result.current.remaining).toBe(2);
    });

    it('reveals a badge (kind=badge) with the awarded name', async () => {
      mockOpenAsync.mockResolvedValue({ kind: 'badge', reward: 'Stay Gold', remaining: 1 });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      expect(result.current.opened).toBe(true);
      expect(result.current.prizeKind).toBe('badge');
      expect(result.current.reward).toBe('Stay Gold');
    });

    it('updates unopened count reactively when stats change (before any open)', async () => {
      const { result, rerender } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.unopened).toBe(4);

      mockUsePersonalStats.mockReturnValue({
        stats: {
          receivedCount: 5,
          sentCount: 3,
          heartsReceived: 10,
          secretBoxOpened: 3,
          secretBoxUnopened: 2,
        },
        isLoading: false,
        isError: false,
      });

      await act(async () => {
        rerender(undefined);
      });

      expect(result.current.unopened).toBe(2);
    });

    it('updates remaining from RPC (separate from unopened)', async () => {
      mockOpenAsync.mockResolvedValue({
        kind: 'badge',
        reward: 'Silver Medal',
        remaining: 2,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.remaining).toBe(0);

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      expect(result.current.remaining).toBe(2);
    });

    it('shows an error toast when openAsync fails (does not throw)', async () => {
      mockOpenAsync.mockRejectedValue(new Error('Network error'));

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(mockShowToast).toHaveBeenCalledWith('secret_box.error');
      expect(result.current.reward).toBeNull();
    });
  });

  describe('onOpenAnother callback', () => {
    it('resets opened, reward, and remaining state', async () => {
      mockOpenAsync.mockResolvedValue({
        kind: 'badge',
        reward: 'Golden Badge',
        remaining: 3,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      expect(result.current.opened).toBe(true);
      expect(result.current.reward).toBe('Golden Badge');
      expect(result.current.remaining).toBe(3);

      await act(async () => {
        result.current.onOpenAnother();
      });

      expect(result.current.opened).toBe(false);
      expect(result.current.reward).toBeNull();
      expect(result.current.remaining).toBe(0);
    });

    it('can be called multiple times to reset state', async () => {
      mockOpenAsync.mockResolvedValue({
        kind: 'badge',
        reward: 'Shield',
        remaining: 5,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      expect(result.current.opened).toBe(true);

      await act(async () => {
        result.current.onOpenAnother();
      });

      expect(result.current.opened).toBe(false);

      await act(async () => {
        result.current.onOpenAnother();
      });

      expect(result.current.opened).toBe(false);
    });
  });


  describe('onBack callback', () => {
    it('calls navigation.goBack()', async () => {
      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        result.current.onBack();
      });

      expect(mockNavigation.goBack).toHaveBeenCalled();
    });

    it('can be called after opening a box', async () => {
      mockOpenAsync.mockResolvedValue({
        kind: 'badge',
        reward: 'Shield',
        remaining: 3,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      expect(result.current.reward).toBe('Shield');

      await act(async () => {
        result.current.onBack();
      });

      expect(mockNavigation.goBack).toHaveBeenCalled();
    });
  });

  describe('state transitions', () => {
    it('correct state flow: initial → unopened=4 + reward=null → open → remaining=2 + reward set + opened=true', async () => {
      mockOpenAsync.mockResolvedValue({
        kind: 'badge',
        reward: 'Treasure',
        remaining: 2,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.unopened).toBe(4);
      expect(result.current.reward).toBeNull();
      expect(result.current.opened).toBe(false);

      await act(async () => {
        await result.current.onOpen();
      });
      await act(async () => {
        result.current.onOpeningEnd();
      });

      expect(result.current.remaining).toBe(2);
      expect(result.current.reward).toBe('Treasure');
      expect(result.current.opened).toBe(true);
    });

    it('isOpening flag tracks RPC state', async () => {
      mockUseOpenSecretBox.mockReturnValue({
        openAsync: mockOpenAsync,
        isOpening: false,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.isOpening).toBe(false);
    });
  });
});
