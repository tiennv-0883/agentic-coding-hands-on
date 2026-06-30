/**
 * Tests for useOtherProfile hook.
 * Covers: reads route param sunnerId; exposes profile/kudos/kudosLoading/cardHandlers;
 * onSendKudo navigates with recipientId + recipientName; onSearch/onBell/cardHandlers
 * (onHeart, onCopyLink, onDetail, onSenderPress, onReceiverPress).
 */
import { renderHook, act } from '@testing-library/react-native';
import { useOtherProfile } from '../use-other-profile';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
  useRoute: jest.fn(),
}));

jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(),
}));

jest.mock('../../../data/use-sunner-profile', () => ({
  useSunnerProfile: jest.fn(),
}));

jest.mock('../../../data/use-my-kudos', () => ({
  useSunnerKudos: jest.fn(),
  useSunnerKudosCount: jest.fn(() => 0),
}));

jest.mock('../../../data/use-toggle-heart', () => ({
  useToggleHeart: jest.fn(),
}));

jest.mock('../../../features/kudos/copy-link', () => ({
  copyKudoLink: jest.fn(),
}));

jest.mock('../../../features/kudos/toast', () => ({
  useToast: jest.fn(),
}));

import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from '../../../i18n/i18n-context';
import { useSunnerProfile } from '../../../data/use-sunner-profile';
import { useSunnerKudos, useSunnerKudosCount } from '../../../data/use-my-kudos';
import { useToggleHeart } from '../../../data/use-toggle-heart';
import { copyKudoLink } from '../../../features/kudos/copy-link';
import { useToast } from '../../../features/kudos/toast';

const mockUseNavigation = useNavigation as jest.Mock;
const mockUseRoute = useRoute as jest.Mock;
const mockUseTranslation = useTranslation as jest.Mock;
const mockUseSunnerProfile = useSunnerProfile as jest.Mock;
const mockUseSunnerKudos = useSunnerKudos as jest.Mock;
const mockUseSunnerKudosCount = useSunnerKudosCount as jest.Mock;
const mockUseToggleHeart = useToggleHeart as jest.Mock;
const mockCopyKudoLink = copyKudoLink as jest.Mock;
const mockUseToast = useToast as jest.Mock;

describe('useOtherProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const mockNavigation = {
      navigate: jest.fn(),
    };
    mockUseNavigation.mockReturnValue(mockNavigation);

    mockUseRoute.mockReturnValue({
      params: { sunnerId: 'sunner-123' },
    });

    mockUseTranslation.mockReturnValue({
      t: (key: string) => key,
    });

    mockUseSunnerProfile.mockReturnValue({
      profile: {
        id: 'sunner-123',
        fullName: 'Alice',
        roleCode: 'SWE',
        avatarUrl: 'https://example.com/alice.jpg',
        badge: 'Rising Hero',
      },
      isLoading: false,
      isError: false,
    });

    mockUseSunnerKudos.mockReturnValue({
      kudos: [],
      isLoading: false,
      isError: false,
    });

    mockUseToggleHeart.mockReturnValue({
      toggle: jest.fn(),
    });

    mockCopyKudoLink.mockResolvedValue(undefined);

    mockUseToast.mockReturnValue({
      showToast: jest.fn(),
    });
  });

  describe('route params', () => {
    it('extracts sunnerId from route params', async () => {
      mockUseRoute.mockReturnValue({
        params: { sunnerId: 'sunner-456' },
      });

      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.sunnerId).toBe('sunner-456');
    });

    it('defaults to empty string when route params missing', async () => {
      mockUseRoute.mockReturnValue({
        params: undefined,
      });

      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.sunnerId).toBe('');
    });

    it('defaults to empty string when sunnerId param missing', async () => {
      mockUseRoute.mockReturnValue({
        params: { someOtherParam: 'value' },
      });

      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.sunnerId).toBe('');
    });
  });

  describe('profile exposure', () => {
    it('exposes profile from useSunnerProfile', async () => {
      const mockProfile = {
        id: 'sunner-abc',
        fullName: 'Bob',
        roleCode: 'PM',
        avatarUrl: null,
      };

      mockUseSunnerProfile.mockReturnValue({
        profile: mockProfile,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.profile).toEqual(mockProfile);
    });

    it('returns null profile when not loaded', async () => {
      mockUseSunnerProfile.mockReturnValue({
        profile: null,
        isLoading: true,
        isError: false,
      });

      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.profile).toBeNull();
    });
  });

  describe('kudos exposure', () => {
    it('exposes kudos list from useSunnerKudos', async () => {
      const mockKudos = [
        {
          kudoId: 'k1',
          senderSunnerId: 's1',
          receiverSunnerId: 'r1',
          sender: { name: 'Carol', roleCode: 'QA' },
          receiver: { name: 'Dave', roleCode: 'BA', starTier: 1 as const },
          time: '10:00 - 06/25/2025',
          title: 'Great',
          body: 'Work',
          hashtags: [],
          heartCount: 5,
          liked: false,
          likeDisabled: false,
          photoUrls: [],
          isAnonymous: false,
        },
      ];

      mockUseSunnerKudos.mockReturnValue({
        kudos: mockKudos,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.kudos).toEqual(mockKudos);
    });

    it('exposes kudosLoading flag', async () => {
      mockUseSunnerKudos.mockReturnValue({
        kudos: [],
        isLoading: true,
        isError: false,
      });

      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.kudosLoading).toBe(true);
    });

    it('calls useSunnerKudos with received mode', async () => {
      await renderHook(() => useOtherProfile());

      expect(mockUseSunnerKudos).toHaveBeenCalledWith('sunner-123', 'received');
    });

    it('exposes the live receivedCount from useSunnerKudosCount (not the score)', async () => {
      mockUseSunnerKudosCount.mockReturnValue(3);

      const { result } = await renderHook(() => useOtherProfile());

      expect(mockUseSunnerKudosCount).toHaveBeenCalledWith(
        'sunner-123',
        'received',
      );
      expect(result.current.receivedCount).toBe(3);
    });
  });

  describe('onSendKudo handler', () => {
    it('navigates to WriteKudo with recipientId and recipientName', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      mockUseSunnerProfile.mockReturnValue({
        profile: {
          id: 'sunner-xyz',
          fullName: 'Eve',
          roleCode: 'BA',
          avatarUrl: null,
        },
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.onSendKudo();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('WriteKudo', {
        recipientId: 'sunner-123',
        recipientName: 'Eve',
      });
    });

    it('uses profile fullName when available', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      mockUseSunnerProfile.mockReturnValue({
        profile: {
          id: 'sunner-id',
          fullName: 'Frank Lee',
          roleCode: 'DEV',
          avatarUrl: null,
        },
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.onSendKudo();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('WriteKudo', {
        recipientId: 'sunner-123',
        recipientName: 'Frank Lee',
      });
    });

    it('handles null profile gracefully', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      mockUseSunnerProfile.mockReturnValue({
        profile: null,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.onSendKudo();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('WriteKudo', {
        recipientId: 'sunner-123',
        recipientName: undefined,
      });
    });
  });

  describe('onSearch handler', () => {
    it('navigates to Search', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.onSearch();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('Search');
    });
  });

  describe('onBell handler', () => {
    it('navigates to Notifications', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.onBell();
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('Notifications');
    });
  });

  describe('cardHandlers.onHeart', () => {
    it('calls toggleHeart with kudoId', async () => {
      const mockToggle = jest.fn();
      mockUseToggleHeart.mockReturnValue({
        toggle: mockToggle,
      });

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.cardHandlers.onHeart('kudo-111');
      });

      expect(mockToggle).toHaveBeenCalledWith('kudo-111');
    });
  });

  describe('cardHandlers.onCopyLink', () => {
    it('copies link and shows toast', async () => {
      const mockShowToast = jest.fn();
      mockUseToast.mockReturnValue({
        showToast: mockShowToast,
      });

      mockCopyKudoLink.mockResolvedValue(undefined);

      mockUseTranslation.mockReturnValue({
        t: (key: string) => {
          if (key === 'kudos.toast.link_copied') return 'Link copied!';
          return key;
        },
      });

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        await result.current.cardHandlers.onCopyLink('kudo-222');
      });

      expect(mockCopyKudoLink).toHaveBeenCalledWith('kudo-222');
      expect(mockShowToast).toHaveBeenCalledWith('Link copied!');
    });
  });

  describe('cardHandlers.onDetail', () => {
    it('navigates to KudosDetail with kudosId', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.cardHandlers.onDetail?.('kudo-333');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosDetail', {
        kudosId: 'kudo-333',
      });
    });
  });

  describe('cardHandlers.onSenderPress', () => {
    it('navigates to KudosProfile with sunnerId', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.cardHandlers.onSenderPress('sunner-444');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 'sunner-444',
      });
    });
  });

  describe('cardHandlers.onReceiverPress', () => {
    it('navigates to KudosProfile with sunnerId', async () => {
      const mockNavigation = {
        navigate: jest.fn(),
      };
      mockUseNavigation.mockReturnValue(mockNavigation);

      const { result } = await renderHook(() => useOtherProfile());

      await act(async () => {
        result.current.cardHandlers.onReceiverPress('sunner-555');
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 'sunner-555',
      });
    });
  });

  describe('cardHandlers.onHashtagPress', () => {
    it('is a no-op function', async () => {
      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.cardHandlers.onHashtagPress).toBeDefined();
      // Should not throw
      await act(async () => {
        // @ts-expect-error testing no-op handler signature
        result.current.cardHandlers.onHashtagPress();
      });
    });
  });

  describe('cardHandlers.hashtagMap', () => {
    it('exposes empty hashtagMap', async () => {
      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.cardHandlers.hashtagMap).toEqual({});
    });
  });

  describe('result interface', () => {
    it('returns all expected properties', async () => {
      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current).toHaveProperty('sunnerId');
      expect(result.current).toHaveProperty('profile');
      expect(result.current).toHaveProperty('kudos');
      expect(result.current).toHaveProperty('kudosLoading');
      expect(result.current).toHaveProperty('cardHandlers');
      expect(result.current).toHaveProperty('onSendKudo');
      expect(result.current).toHaveProperty('onSearch');
      expect(result.current).toHaveProperty('onBell');
    });

    it('cardHandlers has all required handlers', async () => {
      const { result } = await renderHook(() => useOtherProfile());

      expect(result.current.cardHandlers).toHaveProperty('onHeart');
      expect(result.current.cardHandlers).toHaveProperty('onCopyLink');
      expect(result.current.cardHandlers).toHaveProperty('onDetail');
      expect(result.current.cardHandlers).toHaveProperty('onSenderPress');
      expect(result.current.cardHandlers).toHaveProperty('onReceiverPress');
      expect(result.current.cardHandlers).toHaveProperty('onHashtagPress');
      expect(result.current.cardHandlers).toHaveProperty('hashtagMap');
    });
  });
});
