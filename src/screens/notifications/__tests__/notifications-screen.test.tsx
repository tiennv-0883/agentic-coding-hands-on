/**
 * Tests for NotificationsScreen.
 * Covers: loading/error/empty/list states; "mark all" button calls markAll;
 * tapping an item marks read + navigates (mock useNavigation, assert navigate target per type);
 * back button → goBack.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TouchableOpacity, Text } from 'react-native';
import { NotificationsScreen } from '../notifications-screen';
import type { NotificationView } from '../../../data/notification-types';

// Mock modules
jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: jest.fn(() => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  })),
}));

jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'notifications.header': 'Notifications',
        'notifications.mark_all_read': 'Mark all as read',
        'notifications.error': 'Failed to load notifications',
        'notifications.empty': 'No notifications yet',
      };
      return translations[key] ?? key;
    },
  }),
}));

jest.mock('../../../data/use-notifications', () => ({
  useNotifications: jest.fn(),
}));

jest.mock('../../../data/use-mark-notifications-read', () => ({
  useMarkNotificationsRead: jest.fn(),
}));

jest.mock('../render-notification-message', () => ({
  renderNotificationMessage: jest.fn((type, params, t) => {
    const messages: Record<string, string> = {
      kudos_received: `Kudos from ${params.name || 'someone'}`,
      heart_received: `${params.name || 'Someone'} liked you`,
      secret_box: 'Secret box opened',
      level_up: `Leveled up to ${params.level || 'next'}`,
      content_hidden: 'Content was hidden',
      badge_collected: `Badge: ${params.gift || 'unknown'}`,
      review_request: 'Review requested',
    };
    return messages[type] || 'Notification';
  }),
}));

jest.mock('../relative-time', () => ({
  formatRelativeTime: jest.fn((iso) => {
    return '5 minutes ago';
  }),
}));

import { useNavigation } from '@react-navigation/native';
import { useNotifications } from '../../../data/use-notifications';
import { useMarkNotificationsRead } from '../../../data/use-mark-notifications-read';

jest.mock('../components/notification-item', () => {
  const { TouchableOpacity: RNTouchableOpacity, Text: RNText } = require('react-native');
  return {
    NotificationItem: ({ item, onPress, onPressStandards }: any) =>
      require('react').createElement(RNTouchableOpacity, {
        onPress,
        testID: `notification-${item.id}`,
        children: require('react').createElement(RNText, {}, item.type),
      }),
  };
});

const mockUseNavigation = useNavigation as jest.Mock;
const mockUseNotifications = useNotifications as jest.Mock;
const mockUseMarkNotificationsRead = useMarkNotificationsRead as jest.Mock;

describe('NotificationsScreen', () => {
  const mockNavigate = jest.fn();
  const mockGoBack = jest.fn();
  const mockMarkAll = jest.fn();
  const mockMarkOne = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseNavigation.mockReturnValue({
      navigate: mockNavigate,
      goBack: mockGoBack,
    });
    mockUseMarkNotificationsRead.mockReturnValue({
      markAll: mockMarkAll,
      markOne: mockMarkOne,
      isMarking: false,
    });
  });

  describe('loading state', () => {
    it('displays loading indicator when isLoading=true', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: true,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByLabelText } = await render(<NotificationsScreen />);

      expect(getByLabelText('Notifications')).toBeTruthy();
    });

    it('hides list when loading', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: true,
        isError: false,
        refetch: jest.fn(),
      });

      const { queryByTestId } = await render(<NotificationsScreen />);

      expect(queryByTestId(/notification-/)).toBeNull();
    });
  });

  describe('error state', () => {
    it('displays error message when isError=true', async () => {
      const mockRefetch = jest.fn();
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: true,
        refetch: mockRefetch,
      });

      const { getByText } = await render(<NotificationsScreen />);

      expect(getByText('Failed to load notifications')).toBeTruthy();
    });

    it('error message is pressable to refetch', async () => {
      const mockRefetch = jest.fn();
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: true,
        refetch: mockRefetch,
      });

      const { getByText } = await render(<NotificationsScreen />);

      const errorText = getByText('Failed to load notifications');
      fireEvent.press(errorText);

      expect(mockRefetch).toHaveBeenCalled();
    });
  });

  describe('empty state', () => {
    it('displays empty message when notifications.length=0', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByText } = await render(<NotificationsScreen />);

      expect(getByText('No notifications yet')).toBeTruthy();
    });

    it('hides list when empty', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { queryByTestId } = await render(<NotificationsScreen />);

      expect(queryByTestId(/notification-/)).toBeNull();
    });
  });

  describe('list state', () => {
    it('renders notifications when data is present', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-1',
          type: 'kudos_received',
          targetId: 'kudo-123',
          params: { name: 'Alice' },
          isUnread: true,
          createdAt: '2026-06-25T10:00:00Z',
        },
        {
          id: 'n-2',
          type: 'secret_box',
          targetId: null,
          params: {},
          isUnread: false,
          createdAt: '2026-06-25T09:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByTestId } = await render(<NotificationsScreen />);

      expect(getByTestId('notification-n-1')).toBeTruthy();
      expect(getByTestId('notification-n-2')).toBeTruthy();
    });

    it('renders all notifications in list', async () => {
      const notifications: NotificationView[] = Array.from(
        { length: 5 },
        (_, i) => ({
          id: `n-${i}`,
          type: 'kudos_received' as const,
          targetId: `kudo-${i}`,
          params: {},
          isUnread: i % 2 === 0,
          createdAt: '2026-06-25T10:00:00Z',
        }),
      );

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByTestId } = await render(<NotificationsScreen />);

      notifications.forEach(n => {
        expect(getByTestId(`notification-${n.id}`)).toBeTruthy();
      });
    });
  });

  describe('mark all button', () => {
    it('renders "mark all" button', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByText } = await render(<NotificationsScreen />);

      expect(getByText(/Mark all as read/)).toBeTruthy();
    });

    it('calls markAll() when mark all button is pressed', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkAll.mockResolvedValue(undefined);

      const { getByText } = await render(<NotificationsScreen />);

      const button = getByText(/Mark all as read/);
      fireEvent.press(button);

      expect(mockMarkAll).toHaveBeenCalled();
    });

    it('handles markAll error gracefully', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkAll.mockRejectedValue(new Error('Mark all failed'));

      const { getByText } = await render(<NotificationsScreen />);

      const button = getByText(/Mark all as read/);
      fireEvent.press(button);

      expect(mockMarkAll).toHaveBeenCalled();
    });
  });

  describe('navigation on tap', () => {
    it('navigates to KudosDetail for kudos_received with targetId', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-1',
          type: 'kudos_received',
          targetId: 'kudo-123',
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T10:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-1');
      fireEvent.press(item);

      expect(mockNavigate).toHaveBeenCalledWith('KudosDetail', {
        kudosId: 'kudo-123',
      });
    });

    it('navigates to SecretBox for secret_box type', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-2',
          type: 'secret_box',
          targetId: null,
          params: {},
          isUnread: false,
          createdAt: '2026-06-25T09:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-2');
      fireEvent.press(item);

      expect(mockNavigate).toHaveBeenCalledWith('SecretBox');
    });

    it('navigates to Profile for level_up type', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-3',
          type: 'level_up',
          targetId: null,
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T08:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-3');
      fireEvent.press(item);

      expect(mockNavigate).toHaveBeenCalledWith('MainTabs', {
        screen: 'Profile',
      });
    });

    it('navigates to KudosDetail for heart_received with targetId', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-4',
          type: 'heart_received',
          targetId: 'kudo-456',
          params: {},
          isUnread: false,
          createdAt: '2026-06-25T07:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-4');
      fireEvent.press(item);

      expect(mockNavigate).toHaveBeenCalledWith('KudosDetail', {
        kudosId: 'kudo-456',
      });
    });

    it('navigates to KudosDetail for content_hidden with targetId', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-5',
          type: 'content_hidden',
          targetId: 'kudo-789',
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T06:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-5');
      fireEvent.press(item);

      expect(mockNavigate).toHaveBeenCalledWith('KudosDetail', {
        kudosId: 'kudo-789',
      });
    });

    it('navigates to Profile for badge_collected type', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-6',
          type: 'badge_collected',
          targetId: null,
          params: {},
          isUnread: false,
          createdAt: '2026-06-25T05:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-6');
      fireEvent.press(item);

      expect(mockNavigate).toHaveBeenCalledWith('MainTabs', {
        screen: 'Profile',
      });
    });

    it('does not navigate for review_request (out of scope)', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-7',
          type: 'review_request',
          targetId: null,
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T04:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-7');
      fireEvent.press(item);

      expect(mockNavigate).not.toHaveBeenCalled();
      expect(mockMarkOne).toHaveBeenCalledWith('n-7');
    });

    it('does not navigate if targetId is null for kudos_received', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-8',
          type: 'kudos_received',
          targetId: null,
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T03:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-8');
      fireEvent.press(item);

      expect(mockNavigate).not.toHaveBeenCalledWith('KudosDetail', expect.anything());
    });
  });

  describe('mark read on tap', () => {
    it('marks notification read when tapped and isUnread=true', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-1',
          type: 'secret_box',
          targetId: null,
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T10:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-1');
      fireEvent.press(item);

      expect(mockMarkOne).toHaveBeenCalledWith('n-1');
    });

    it('does not mark notification read when tapped and isUnread=false', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-2',
          type: 'secret_box',
          targetId: null,
          params: {},
          isUnread: false,
          createdAt: '2026-06-25T09:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-2');
      fireEvent.press(item);

      expect(mockMarkOne).not.toHaveBeenCalled();
    });

    it('handles markOne error gracefully', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-3',
          type: 'secret_box',
          targetId: null,
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T08:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockRejectedValue(new Error('Mark failed'));

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-3');
      fireEvent.press(item);

      expect(mockMarkOne).toHaveBeenCalledWith('n-3');
    });
  });

  describe('back button', () => {
    it('calls goBack when back button is pressed', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByLabelText } = await render(<NotificationsScreen />);

      const backButton = getByLabelText('Go back');
      fireEvent.press(backButton);

      expect(mockGoBack).toHaveBeenCalled();
    });

    it('back button is always rendered', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: true,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByLabelText } = await render(<NotificationsScreen />);

      expect(getByLabelText('Go back')).toBeTruthy();
    });
  });

  describe('header rendering', () => {
    it('renders notifications header title', async () => {
      mockUseNotifications.mockReturnValue({
        notifications: [],
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      const { getByText } = await render(<NotificationsScreen />);

      expect(getByText('Notifications')).toBeTruthy();
    });
  });

  describe('combination scenarios', () => {
    it('renders unread notification, marks it read, and navigates on tap', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-combo',
          type: 'kudos_received',
          targetId: 'kudo-combo',
          params: { name: 'Alice' },
          isUnread: true,
          createdAt: '2026-06-25T10:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      const item = getByTestId('notification-n-combo');
      fireEvent.press(item);

      expect(mockMarkOne).toHaveBeenCalledWith('n-combo');
      expect(mockNavigate).toHaveBeenCalledWith('KudosDetail', {
        kudosId: 'kudo-combo',
      });
    });

    it('renders mix of read and unread notifications', async () => {
      const notifications: NotificationView[] = [
        {
          id: 'n-u1',
          type: 'kudos_received',
          targetId: 'kudo-1',
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T10:00:00Z',
        },
        {
          id: 'n-r1',
          type: 'secret_box',
          targetId: null,
          params: {},
          isUnread: false,
          createdAt: '2026-06-25T09:00:00Z',
        },
        {
          id: 'n-u2',
          type: 'level_up',
          targetId: null,
          params: {},
          isUnread: true,
          createdAt: '2026-06-25T08:00:00Z',
        },
      ];

      mockUseNotifications.mockReturnValue({
        notifications,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      });

      mockMarkOne.mockResolvedValue(undefined);

      const { getByTestId } = await render(<NotificationsScreen />);

      expect(getByTestId('notification-n-u1')).toBeTruthy();
      expect(getByTestId('notification-n-r1')).toBeTruthy();
      expect(getByTestId('notification-n-u2')).toBeTruthy();
    });
  });
});
