/**
 * Tests for useProfileScreen hook.
 * Covers: default mode 'received'; setMode switches; profile/stats/kudos exposure;
 * cardHandlers (onHeart, onCopyLink, onDetail, onSenderPress, onReceiverPress);
 * navigation (onSearch→Search, onBell→Notifications, onOpenSecretBox→toast).
 */
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useProfileScreen } from '../use-profile-screen';
import React from 'react';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => key,
  })),
}));

jest.mock('../../../data/use-current-sunner', () => ({
  useCurrentSunner: jest.fn(),
}));

jest.mock('../../../data/use-personal-stats', () => ({
  usePersonalStats: jest.fn(),
}));

jest.mock('../../../data/use-my-kudos', () => ({
  useMyKudos: jest.fn(),
}));

jest.mock('../../../data/use-toggle-heart', () => ({
  useToggleHeart: jest.fn(),
}));

jest.mock('../../../features/kudos/toast', () => ({
  useToast: jest.fn(),
}));

jest.mock('../../../features/kudos/copy-link', () => ({
  copyKudoLink: jest.fn(),
}));

import { useNavigation } from '@react-navigation/native';
import { useCurrentSunner } from '../../../data/use-current-sunner';
import { usePersonalStats } from '../../../data/use-personal-stats';
import { useMyKudos } from '../../../data/use-my-kudos';
import { useToggleHeart } from '../../../data/use-toggle-heart';
import { useToast } from '../../../features/kudos/toast';
import { copyKudoLink } from '../../../features/kudos/copy-link';
import type { PersonalStats } from '../../../data/kudos-types';

const mockUseNavigation = useNavigation as jest.Mock;
const mockUseCurrentSunner = useCurrentSunner as jest.Mock;
const mockUsePersonalStats = usePersonalStats as jest.Mock;
const mockUseMyKudos = useMyKudos as jest.Mock;
const mockUseToggleHeart = useToggleHeart as jest.Mock;
const mockUseToast = useToast as jest.Mock;
const mockCopyKudoLink = copyKudoLink as jest.Mock;

describe('useProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const mockNavigation = {
      navigate: jest.fn(),
    };
    mockUseNavigation.mockReturnValue(mockNavigation);

    mockUseCurrentSunner.mockReturnValue({
      profile: {
        id: 'sunner-1',
        fullName: 'John Doe',
        roleCode: 'SWE',
        departmentName: 'CEVC2',
        avatarUrl: 'https://example.com/avatar.jpg',
        badge: 'Rising Hero',
      },
      isLoading: false,
      isError: false,
    });

    const stats: PersonalStats = {
      receivedCount: 10,
      sentCount: 5,
      heartsReceived: 20,
      secretBoxOpened: 2,
      secretBoxUnopened: 1,
    };

    mockUsePersonalStats.mockReturnValue({
      stats,
      isLoading: false,
      isError: false,
    });

    mockUseMyKudos.mockReturnValue({
      kudos: [],
      isLoading: false,
      isError: false,
    });

    mockUseToggleHeart.mockReturnValue({
      toggle: jest.fn(),
    });

    mockUseToast.mockReturnValue({
      showToast: jest.fn(),
    });
  });

  describe('initialization', () => {
    it('returns default mode as "received"', async () => {
      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.mode).toBe('received');
    });

    it('exposes current sunner profile', async () => {
      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.profile).toEqual({
        id: 'sunner-1',
        fullName: 'John Doe',
        roleCode: 'SWE',
        departmentName: 'CEVC2',
        avatarUrl: 'https://example.com/avatar.jpg',
        badge: 'Rising Hero',
      });
    });

    it('exposes personal stats', async () => {
      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.stats).toEqual({
        receivedCount: 10,
        sentCount: 5,
        heartsReceived: 20,
        secretBoxOpened: 2,
        secretBoxUnopened: 1,
      });
    });

    it('falls back to ZERO_STATS when stats is undefined', async () => {
      mockUsePersonalStats.mockReturnValue({
        stats: undefined,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.stats).toEqual({
        receivedCount: 0,
        sentCount: 0,
        heartsReceived: 0,
        secretBoxOpened: 0,
        secretBoxUnopened: 0,
      });
    });

    it('exposes kudos list', async () => {
      const mockKudos = [
        {
          kudoId: 'k1',
          senderName: 'Alice',
          receiverName: 'Bob',
          title: 'Great',
          body: 'Good job',
          isAnonymous: false,
          avatarUrl: null,
          timestamp: new Date().toISOString(),
          heartCount: 1,
          isLiked: false,
          photoUrls: [],
          roleCode: 'PM',
          senderId: 's1',
          receiverId: 's2',
          departmentId: 'd1',
        },
      ];

      mockUseMyKudos.mockReturnValue({
        kudos: mockKudos,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.kudos).toEqual(mockKudos);
    });

    it('exposes kudosLoading flag', async () => {
      mockUseMyKudos.mockReturnValue({
        kudos: [],
        isLoading: true,
        isError: false,
      });

      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.kudosLoading).toBe(true);
    });
  });

  describe('mode switching', () => {
    it('can switch mode to "sent"', async () => {
      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.setMode('sent');
      });

      expect(result.current.mode).toBe('sent');
    });

    it('can switch mode back to "received"', async () => {
      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.setMode('sent');
      });

      await act(async () => {
        result.current.setMode('received');
      });

      expect(result.current.mode).toBe('received');
    });

    it('fetches kudos with new mode after switching', async () => {
      mockUseMyKudos.mockReturnValue({
        kudos: [],
        isLoading: false,
        isError: false,
      });

      const { result, rerender } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.setMode('sent');
      });

      rerender(undefined);

      expect(mockUseMyKudos).toHaveBeenCalledWith('sent');
    });
  });

  describe('card handlers', () => {
    it('provides onHeart handler that calls toggleHeart', async () => {
      const mockToggle = jest.fn();
      mockUseToggleHeart.mockReturnValue({
        toggle: mockToggle,
      });

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.cardHandlers.onHeart('kudo-123');
      });

      expect(mockToggle).toHaveBeenCalledWith('kudo-123');
    });

    it('provides onCopyLink handler that copies and shows toast', async () => {
      const mockShowToast = jest.fn();
      mockUseToast.mockReturnValue({
        showToast: mockShowToast,
      });

      mockCopyKudoLink.mockResolvedValue(undefined);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        await result.current.cardHandlers.onCopyLink('kudo-456');
      });

      expect(mockCopyKudoLink).toHaveBeenCalledWith('kudo-456');
      expect(mockShowToast).toHaveBeenCalledWith('kudos.toast.link_copied');
    });

    it('provides onDetail handler that navigates to KudosDetail', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.cardHandlers.onDetail?.('kudo-789');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosDetail', {
        kudosId: 'kudo-789',
      });
    });

    it('provides onSenderPress handler that navigates to KudosProfile', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.cardHandlers.onSenderPress('sunner-999');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 'sunner-999',
      });
    });

    it('provides onReceiverPress handler that navigates to KudosProfile', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.cardHandlers.onReceiverPress('sunner-888');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 'sunner-888',
      });
    });
  });

  describe('navigation handlers', () => {
    it('onSearch navigates to Search', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.onSearch();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('Search');
    });

    it('onBell navigates to Notifications', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.onBell();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('Notifications');
    });

    it('onOpenSecretBox navigates to SecretBox', async () => {
      const mockNavigation = { navigate: jest.fn() };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.onOpenSecretBox();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('SecretBox');
    });
  });

  describe('null profile handling', () => {
    it('handles null profile gracefully', async () => {
      mockUseCurrentSunner.mockReturnValue({
        profile: null,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.profile).toBeNull();
    });
  });

  describe('account navigation', () => {
    it('provides onAccount handler', async () => {
      const { result } = await renderHook(() => useProfileScreen());

      expect(result.current.onAccount).toBeTruthy();
      expect(typeof result.current.onAccount).toBe('function');
    });

    it('onAccount navigates to Account screen', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useProfileScreen());

      await act(async () => {
        result.current.onAccount();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('Account');
    });

    it('onAccount handler is memoized with navigation dependency', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result, rerender } = await renderHook(() => useProfileScreen());

      const firstOnAccount = result.current.onAccount;

      rerender(undefined);

      const secondOnAccount = result.current.onAccount;

      // Handler should be the same instance (memoized)
      expect(firstOnAccount).toBe(secondOnAccount);
    });

    it('onAccount is included in the returned result shape', async () => {
      const { result } = await renderHook(() => useProfileScreen());

      const resultKeys = Object.keys(result.current);

      expect(resultKeys).toContain('onAccount');
      expect(resultKeys).toContain('profile');
      expect(resultKeys).toContain('stats');
      expect(resultKeys).toContain('mode');
      expect(resultKeys).toContain('setMode');
      expect(resultKeys).toContain('kudos');
      expect(resultKeys).toContain('kudosLoading');
      expect(resultKeys).toContain('cardHandlers');
      expect(resultKeys).toContain('onSearch');
      expect(resultKeys).toContain('onBell');
      expect(resultKeys).toContain('onOpenSecretBox');
    });
  });
});
