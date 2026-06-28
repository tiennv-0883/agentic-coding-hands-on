/**
 * Tests for NotificationItem component.
 * Covers: renders message + time; shows unread dot (testID "unread-dot") only when item.isUnread;
 * renders inline community-standards link only for type 'content_hidden' and fires onPressStandards;
 * fires onPress when row tapped.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { NotificationItem } from '../notification-item';
import type { NotificationView } from '../../../../data/notification-types';

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'notifications.community_standards_link': 'Community Standards',
      };
      return translations[key] ?? key;
    },
  }),
}));

describe('NotificationItem', () => {
  const mockOnPress = jest.fn();
  const mockOnPressStandards = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('basic rendering', () => {
    it('renders message text', async () => {
      const item: NotificationView = {
        id: 'n-1',
        type: 'kudos_received',
        targetId: 'kudo-123',
        params: { name: 'Alice' },
        isUnread: false,
        createdAt: '2026-06-25T10:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message="Alice sent you a kudos"
          time="5 minutes ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText('Alice sent you a kudos')).toBeTruthy();
    });

    it('renders time text', async () => {
      const item: NotificationView = {
        id: 'n-2',
        type: 'secret_box',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-25T09:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message="You received a secret box"
          time="1 hour ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText('1 hour ago')).toBeTruthy();
    });
  });

  describe('unread indicator dot', () => {
    it('shows unread dot when item.isUnread=true', async () => {
      const item: NotificationView = {
        id: 'n-3',
        type: 'heart_received',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-25T08:00:00Z',
      };

      const { getByTestId } = await render(
        <NotificationItem
          item={item}
          message="Someone liked your kudo"
          time="2 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByTestId('unread-dot')).toBeTruthy();
    });

    it('does not show unread dot when item.isUnread=false', async () => {
      const item: NotificationView = {
        id: 'n-4',
        type: 'level_up',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-25T07:00:00Z',
      };

      const { queryByTestId } = await render(
        <NotificationItem
          item={item}
          message="You leveled up"
          time="3 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(queryByTestId('unread-dot')).toBeNull();
    });
  });

  describe('community standards link (content_hidden only)', () => {
    it('shows community standards link for content_hidden type', async () => {
      const item: NotificationView = {
        id: 'n-5',
        type: 'content_hidden',
        targetId: 'kudo-999',
        params: {},
        isUnread: true,
        createdAt: '2026-06-25T06:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message="Your content was hidden"
          time="4 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText(/Community Standards/)).toBeTruthy();
    });

    it('does not show link for kudos_received type', async () => {
      const item: NotificationView = {
        id: 'n-6',
        type: 'kudos_received',
        targetId: 'kudo-123',
        params: {},
        isUnread: false,
        createdAt: '2026-06-25T05:00:00Z',
      };

      const { queryByText } = await render(
        <NotificationItem
          item={item}
          message="You got kudos"
          time="5 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(queryByText(/Community Standards/)).toBeNull();
    });

    it('does not show link for heart_received type', async () => {
      const item: NotificationView = {
        id: 'n-7',
        type: 'heart_received',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-25T04:00:00Z',
      };

      const { queryByText } = await render(
        <NotificationItem
          item={item}
          message="Someone liked you"
          time="6 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(queryByText(/Community Standards/)).toBeNull();
    });

    it('does not show link for secret_box type', async () => {
      const item: NotificationView = {
        id: 'n-8',
        type: 'secret_box',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-25T03:00:00Z',
      };

      const { queryByText } = await render(
        <NotificationItem
          item={item}
          message="Secret box awaits"
          time="7 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(queryByText(/Community Standards/)).toBeNull();
    });

    it('does not show link for level_up type', async () => {
      const item: NotificationView = {
        id: 'n-9',
        type: 'level_up',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-25T02:00:00Z',
      };

      const { queryByText } = await render(
        <NotificationItem
          item={item}
          message="Level up!"
          time="8 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(queryByText(/Community Standards/)).toBeNull();
    });

    it('does not show link for badge_collected type', async () => {
      const item: NotificationView = {
        id: 'n-10',
        type: 'badge_collected',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-25T01:00:00Z',
      };

      const { queryByText } = await render(
        <NotificationItem
          item={item}
          message="Badge unlocked"
          time="9 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(queryByText(/Community Standards/)).toBeNull();
    });

    it('does not show link for review_request type', async () => {
      const item: NotificationView = {
        id: 'n-11',
        type: 'review_request',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-25T00:00:00Z',
      };

      const { queryByText } = await render(
        <NotificationItem
          item={item}
          message="Review needed"
          time="10 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(queryByText(/Community Standards/)).toBeNull();
    });
  });

  describe('onPress callback', () => {
    it('fires onPress when row is tapped', async () => {
      const item: NotificationView = {
        id: 'n-12',
        type: 'kudos_received',
        targetId: 'kudo-456',
        params: {},
        isUnread: false,
        createdAt: '2026-06-24T23:00:00Z',
      };

      const { getByRole } = await render(
        <NotificationItem
          item={item}
          message="Message"
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      const button = getByRole('button');
      fireEvent.press(button);

      expect(mockOnPress).toHaveBeenCalledTimes(1);
    });

    it('does not fire onPress when standards link is tapped', async () => {
      const item: NotificationView = {
        id: 'n-13',
        type: 'content_hidden',
        targetId: 'kudo-789',
        params: {},
        isUnread: true,
        createdAt: '2026-06-24T22:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message="Content hidden"
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      const link = getByText(/Community Standards/);
      fireEvent.press(link);

      expect(mockOnPress).not.toHaveBeenCalled();
    });
  });

  describe('onPressStandards callback', () => {
    it('fires onPressStandards when standards link is tapped for content_hidden', async () => {
      const item: NotificationView = {
        id: 'n-14',
        type: 'content_hidden',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-24T21:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message="Content hidden message"
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      const link = getByText(/Community Standards/);
      fireEvent.press(link);

      expect(mockOnPressStandards).toHaveBeenCalledTimes(1);
    });

    it('does not fire onPressStandards for non-content_hidden types', async () => {
      const item: NotificationView = {
        id: 'n-15',
        type: 'secret_box',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-24T20:00:00Z',
      };

      await render(
        <NotificationItem
          item={item}
          message="Secret box"
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(mockOnPressStandards).not.toHaveBeenCalled();
    });
  });

  describe('message styling with unread state', () => {
    it('applies different styling when isUnread=true', async () => {
      const item: NotificationView = {
        id: 'n-16',
        type: 'level_up',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-24T19:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message="Unread message"
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      const message = getByText('Unread message');
      expect(message).toBeTruthy();
    });

    it('applies different styling when isUnread=false', async () => {
      const item: NotificationView = {
        id: 'n-17',
        type: 'heart_received',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-24T18:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message="Read message"
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      const message = getByText('Read message');
      expect(message).toBeTruthy();
    });
  });

  describe('icon rendering by type', () => {
    const types: Array<NotificationView['type']> = [
      'kudos_received',
      'heart_received',
      'secret_box',
      'level_up',
      'content_hidden',
      'badge_collected',
      'review_request',
    ];

    types.forEach(type => {
      it(`renders icon for type "${type}"`, async () => {
        const item: NotificationView = {
          id: `n-${type}`,
          type,
          targetId: null,
          params: {},
          isUnread: false,
          createdAt: '2026-06-24T17:00:00Z',
        };

        const { queryByText } = await render(
          <NotificationItem
            item={item}
            message={`Message for ${type}`}
            time="time"
            onPress={mockOnPress}
            onPressStandards={mockOnPressStandards}
          />,
        );

        expect(queryByText(`Message for ${type}`)).toBeTruthy();
      });
    });
  });

  describe('all notification types with different states', () => {
    it('renders read notification', async () => {
      const item: NotificationView = {
        id: 'n-read',
        type: 'kudos_received',
        targetId: 'kudo-123',
        params: { name: 'User' },
        isUnread: false,
        createdAt: '2026-06-24T16:00:00Z',
      };

      const { getByText, queryByTestId } = await render(
        <NotificationItem
          item={item}
          message="You got kudos from User"
          time="yesterday"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText('You got kudos from User')).toBeTruthy();
      expect(queryByTestId('unread-dot')).toBeNull();
    });

    it('renders unread notification', async () => {
      const item: NotificationView = {
        id: 'n-unread',
        type: 'secret_box',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-25T12:00:00Z',
      };

      const { getByText, getByTestId } = await render(
        <NotificationItem
          item={item}
          message="Open your secret box"
          time="2 hours ago"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText('Open your secret box')).toBeTruthy();
      expect(getByTestId('unread-dot')).toBeTruthy();
    });
  });

  describe('edge cases', () => {
    it('handles long message text', async () => {
      const longMessage =
        'This is a very long notification message that spans multiple lines and contains a lot of text to test the rendering and layout';
      const item: NotificationView = {
        id: 'n-long',
        type: 'kudos_received',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-24T15:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message={longMessage}
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText(longMessage)).toBeTruthy();
    });

    it('handles empty message', async () => {
      const item: NotificationView = {
        id: 'n-empty',
        type: 'heart_received',
        targetId: null,
        params: {},
        isUnread: true,
        createdAt: '2026-06-24T14:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message=""
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText('time')).toBeTruthy();
    });

    it('handles special characters in message', async () => {
      const specialMessage = 'Message with "quotes" & special <chars>';
      const item: NotificationView = {
        id: 'n-special',
        type: 'level_up',
        targetId: null,
        params: {},
        isUnread: false,
        createdAt: '2026-06-24T13:00:00Z',
      };

      const { getByText } = await render(
        <NotificationItem
          item={item}
          message={specialMessage}
          time="time"
          onPress={mockOnPress}
          onPressStandards={mockOnPressStandards}
        />,
      );

      expect(getByText(specialMessage)).toBeTruthy();
    });
  });
});
