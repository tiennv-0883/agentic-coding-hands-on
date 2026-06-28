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

    it('exposes isOpening from useOpenSecretBox', async () => {
      mockUseOpenSecretBox.mockReturnValue({
        openAsync: mockOpenAsync,
        isOpening: true,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.isOpening).toBe(true);
    });

    it('exposes reward as null initially', async () => {
      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.reward).toBeNull();
    });
  });

  describe('onOpen callback', () => {
    it('calls openAsync and sets reward + remaining + opened when success', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: 'Golden Badge',
        remaining: 3,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.reward).toBeNull();
      expect(result.current.opened).toBe(false);
      expect(result.current.remaining).toBe(0);

      await act(async () => {
        await result.current.onOpen();
      });

      expect(mockOpenAsync).toHaveBeenCalled();
      expect(result.current.reward).toBe('Golden Badge');
      expect(result.current.remaining).toBe(3);
      expect(result.current.opened).toBe(true);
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

    it('does NOT call openAsync when isOpening === true', async () => {
      mockUseOpenSecretBox.mockReturnValue({
        openAsync: mockOpenAsync,
        isOpening: true,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(mockOpenAsync).not.toHaveBeenCalled();
      expect(result.current.reward).toBeNull();
    });

    it('does not set reward when result.reward is null', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: null,
        remaining: 2,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(result.current.reward).toBeNull();
      expect(result.current.opened).toBe(false);
    });

    it('shows the all-collected toast when allCollected and no new reward', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: null,
        remaining: 1,
        allCollected: true,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(result.current.opened).toBe(false);
      expect(mockShowToast).toHaveBeenCalledWith('secret_box.all_collected');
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
        reward: 'Silver Medal',
        remaining: 2,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.remaining).toBe(0);

      await act(async () => {
        await result.current.onOpen();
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
        reward: 'Golden Badge',
        remaining: 3,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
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
        reward: 'Shield',
        remaining: 5,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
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
        reward: 'Shield',
        remaining: 3,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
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
