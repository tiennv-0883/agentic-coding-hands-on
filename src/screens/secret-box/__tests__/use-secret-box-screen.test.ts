/**
 * Tests for useSecretBoxScreen hook.
 * Covers: unopened from usePersonalStats().stats.secretBoxUnopened (0 fallback);
 * onOpen does nothing when isOpening or unopened===0; on a successful open with a reward sets opened=true + reward;
 * onOpenAnother resets opened=false/reward=null; onBack → navigation.goBack().
 */
import { renderHook, act, waitFor } from '@testing-library/react-native';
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

const mockShowToast = jest.fn();
jest.mock('../../../features/kudos/toast', () => ({
  useToast: jest.fn(() => ({ showToast: mockShowToast })),
}));

import { useNavigation } from '@react-navigation/native';
import { usePersonalStats } from '../../../data/use-personal-stats';
import { useOpenSecretBox } from '../../../data/use-open-secret-box';

const mockUseNavigation = useNavigation as jest.Mock;
const mockUsePersonalStats = usePersonalStats as jest.Mock;
const mockUseOpenSecretBox = useOpenSecretBox as jest.Mock;

describe('useSecretBoxScreen', () => {
  const mockNavigation = {
    goBack: jest.fn(),
  };

  const mockOpenAsync = jest.fn();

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

    it('exposes opened as false initially', async () => {
      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.opened).toBe(false);
    });

    it('exposes reward as null initially', async () => {
      const { result } = await renderHook(() => useSecretBoxScreen());

      expect(result.current.reward).toBeNull();
    });
  });

  describe('onOpen callback', () => {
    it('calls openAsync and sets opened=true + reward when success', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: 'Golden Badge',
        remaining: 3,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(mockOpenAsync).toHaveBeenCalled();
      expect(result.current.opened).toBe(true);
      expect(result.current.reward).toBe('Golden Badge');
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
      expect(result.current.opened).toBe(false);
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
      expect(result.current.opened).toBe(false);
    });

    it('does not set opened when reward is null', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: null,
        remaining: 0,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(result.current.opened).toBe(false);
      expect(result.current.reward).toBeNull();
    });

    it('updates unopened count reactively when stats change', async () => {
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

    it('shows an error toast when openAsync fails (does not throw)', async () => {
      mockShowToast.mockClear();
      mockOpenAsync.mockRejectedValue(new Error('Network error'));

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(mockShowToast).toHaveBeenCalledWith('secret_box.error');
      expect(result.current.opened).toBe(false);
    });
  });

  describe('onOpenAnother callback', () => {
    it('resets opened to false', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: 'Silver Medal',
        remaining: 2,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      // First, open a box
      await act(async () => {
        await result.current.onOpen();
      });

      expect(result.current.opened).toBe(true);

      // Then open another
      await act(async () => {
        result.current.onOpenAnother();
      });

      expect(result.current.opened).toBe(false);
    });

    it('resets reward to null', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: 'Bronze Trophy',
        remaining: 1,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        await result.current.onOpen();
      });

      expect(result.current.reward).toBe('Bronze Trophy');

      await act(async () => {
        result.current.onOpenAnother();
      });

      expect(result.current.reward).toBeNull();
    });

    it('can be called multiple times in sequence', async () => {
      mockOpenAsync.mockResolvedValue({
        reward: 'Crown',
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
        await result.current.onOpen();
      });

      expect(result.current.opened).toBe(true);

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

      expect(result.current.opened).toBe(true);

      await act(async () => {
        result.current.onBack();
      });

      expect(mockNavigation.goBack).toHaveBeenCalled();
    });
  });

  describe('state transitions', () => {
    it('correct state flow: initial → opening → opened → resetForAnother → opening again', async () => {
      const states: UseSecretBoxScreenResult[] = [];

      mockOpenAsync.mockResolvedValue({
        reward: 'Treasure',
        remaining: 2,
      });

      const { result } = await renderHook(() => useSecretBoxScreen());

      // Initial state
      states.push({ ...result.current });

      // Open first box
      await act(async () => {
        await result.current.onOpen();
      });
      states.push({ ...result.current });

      // Reset for another
      await act(async () => {
        result.current.onOpenAnother();
      });
      states.push({ ...result.current });

      // Open another
      await act(async () => {
        await result.current.onOpen();
      });
      states.push({ ...result.current });

      // Verify state progression
      expect(states[0].opened).toBe(false);
      expect(states[0].reward).toBeNull();

      expect(states[1].opened).toBe(true);
      expect(states[1].reward).toBe('Treasure');

      expect(states[2].opened).toBe(false);
      expect(states[2].reward).toBeNull();

      expect(states[3].opened).toBe(true);
      expect(states[3].reward).toBe('Treasure');
    });

    it('can call onOpenAnother on initial state (no-op)', async () => {
      const { result } = await renderHook(() => useSecretBoxScreen());

      await act(async () => {
        result.current.onOpenAnother();
      });

      expect(result.current.opened).toBe(false);
      expect(result.current.reward).toBeNull();
    });
  });
});
