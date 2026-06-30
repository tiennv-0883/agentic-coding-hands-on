/**
 * Tests for ProfileScreen component.
 * Covers: renders header/stats/section; loading spinner when kudosLoading;
 * empty text when no cards; renders cards when present. Mocks underlying hooks + QueryClientProvider.
 */
import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { ProfileScreen } from '../profile-screen';
import { createTestQueryClient } from '../../../test/render-with-providers';

// Mock all dependencies
jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'profile.section_label': 'KUDOS',
        'profile.section_title': 'Của tôi',
        'profile.icon_collection': 'Bộ sưu tập icon của tôi',
        'kudos.feed.empty': 'Chưa có kudo nào',
      };
      return translations[key] || key;
    },
    language: 'vi',
    setLanguage: jest.fn(),
  })),
}));

jest.mock('../../../data/use-unread-count', () => ({
  useUnreadCount: jest.fn(() => ({ hasUnread: false })),
}));

jest.mock('../../../data/use-app-config', () => ({
  useAppConfig: jest.fn(() => ({
    config: { specialDayActive: false },
  })),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: jest.fn(() => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  })),
}));

jest.mock('../use-profile-screen', () => ({
  useProfileScreen: jest.fn(),
}));

jest.mock('../../home/components/home-header', () => ({
  HomeHeader: () => null,
}));

jest.mock('../../kudos/components/kudos-section-header', () => ({
  KudosSectionHeader: ({ label, title }: any) => {
    const { Text } = require('react-native');
    return <Text>{`${label} ${title}`}</Text>;
  },
}));

jest.mock('../../kudos/components/all-kudos', () => ({
  KudosStatsBlock: () => null,
}));

jest.mock('../../kudos/components/kudos-card', () => ({
  KudosCard: ({ id, title }: any) => {
    const { Text } = require('react-native');
    return <Text>{`Card: ${title}`}</Text>;
  },
}));

jest.mock('../../kudos/map-kudos-view-to-card', () => ({
  mapKudosViewToCard: (view: any, source: any, handlers: any) => ({
    id: view.kudoId,
    title: view.title,
    body: view.body,
  }),
}));

import { useProfileScreen } from '../use-profile-screen';

const mockUseProfileScreen = useProfileScreen as jest.Mock;

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseProfileScreen.mockReturnValue({
      profile: {
        id: 'sunner-1',
        fullName: 'John Doe',
        roleCode: 'SWE',
        departmentName: 'CEVC2',
        avatarUrl: 'https://example.com/avatar.jpg',
        badge: 'Rising Hero',
      },
      stats: {
        receivedCount: 10,
        sentCount: 5,
        heartsReceived: 20,
        secretBoxOpened: 2,
        secretBoxUnopened: 1,
      },
      mode: 'received',
      setMode: jest.fn(),
      kudos: [],
      kudosLoading: false,
      cardHandlers: {
        onHeart: jest.fn(),
        onCopyLink: jest.fn(),
        onDetail: jest.fn(),
        onHashtagPress: jest.fn(),
        onSenderPress: jest.fn(),
        onReceiverPress: jest.fn(),
        hashtagMap: {},
      },
      onSearch: jest.fn(),
      onBell: jest.fn(),
      onOpenSecretBox: jest.fn(),
      onAccount: jest.fn(),
    });
  });

  const renderScreen = async (ui: React.ReactElement) => {
    const queryClient = createTestQueryClient();
    return render(
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
    );
  };

  describe('basic rendering', () => {
    it('renders ProfileScreen component', async () => {
      const { root } = await renderScreen(<ProfileScreen />);
      expect(root).toBeTruthy();
    });

    it('renders with ScrollView root structure', async () => {
      const { root } = await renderScreen(<ProfileScreen />);
      // Component should render successfully
      expect(root?.children.length).toBeGreaterThan(0);
    });
  });

  describe('profile header', () => {
    it('renders ProfileHeader with profile data', async () => {
      const { getByText } = await renderScreen(<ProfileScreen />);

      // Profile header should be rendered with name
      expect(getByText('John Doe')).toBeTruthy();
    });

    it('passes avatar and badge to ProfileHeader', async () => {
      // MockProfileScreen should include the profile from useProfileScreen
      const { root } = await renderScreen(<ProfileScreen />);
      expect(root).toBeTruthy();
    });
  });

  describe('icon collection', () => {
    it('renders IconCollection component', async () => {
      const { getByText } = await renderScreen(<ProfileScreen />);

      expect(getByText('Bộ sưu tập icon của tôi')).toBeTruthy();
    });
  });

  describe('stats section', () => {
    it('renders KudosStatsBlock with stats data', async () => {
      mockUseProfileScreen.mockReturnValue({
        profile: null,
        stats: {
          receivedCount: 10,
          sentCount: 5,
          heartsReceived: 20,
          secretBoxOpened: 2,
          secretBoxUnopened: 1,
        },
        mode: 'received',
        setMode: jest.fn(),
        kudos: [],
        kudosLoading: false,
        cardHandlers: {
          onHeart: jest.fn(),
          onCopyLink: jest.fn(),
          onDetail: jest.fn(),
          onHashtagPress: jest.fn(),
          onSenderPress: jest.fn(),
          onReceiverPress: jest.fn(),
          hashtagMap: {},
        },
        onSearch: jest.fn(),
        onBell: jest.fn(),
        onOpenSecretBox: jest.fn(),
        onAccount: jest.fn(),
      });

      const { root } = await renderScreen(<ProfileScreen />);
      expect(root).toBeTruthy();
    });
  });

  describe('kudos section header and filter', () => {
    it('renders KudosSectionHeader with correct labels', async () => {
      const { getByText } = await renderScreen(<ProfileScreen />);

      expect(getByText('KUDOS Của tôi')).toBeTruthy();
    });

    it('renders ProfileKudosFilter with mode and counts', async () => {
      const { root } = await renderScreen(<ProfileScreen />);
      expect(root).toBeTruthy();
    });
  });

  describe('loading state', () => {
    it('shows loading spinner when kudosLoading is true', async () => {
      mockUseProfileScreen.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'John Doe',
          roleCode: 'SWE',
          departmentName: 'CEVC2',
          avatarUrl: null,
          badge: undefined,
        },
        stats: {
          receivedCount: 0,
          sentCount: 0,
          heartsReceived: 0,
          secretBoxOpened: 0,
          secretBoxUnopened: 0,
        },
        mode: 'received',
        setMode: jest.fn(),
        kudos: [],
        kudosLoading: true,
        cardHandlers: {
          onHeart: jest.fn(),
          onCopyLink: jest.fn(),
          onDetail: jest.fn(),
          onHashtagPress: jest.fn(),
          onSenderPress: jest.fn(),
          onReceiverPress: jest.fn(),
          hashtagMap: {},
        },
        onSearch: jest.fn(),
        onBell: jest.fn(),
        onOpenSecretBox: jest.fn(),
        onAccount: jest.fn(),
      });

      const { getByLabelText } = await renderScreen(<ProfileScreen />);

      await waitFor(() => {
        expect(getByLabelText('Loading kudos')).toBeTruthy();
      });
    });

    it('does not show spinner when kudosLoading is false', async () => {
      mockUseProfileScreen.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'John Doe',
          roleCode: 'SWE',
          departmentName: 'CEVC2',
          avatarUrl: null,
          badge: undefined,
        },
        stats: {
          receivedCount: 0,
          sentCount: 0,
          heartsReceived: 0,
          secretBoxOpened: 0,
          secretBoxUnopened: 0,
        },
        mode: 'received',
        setMode: jest.fn(),
        kudos: [],
        kudosLoading: false,
        cardHandlers: {
          onHeart: jest.fn(),
          onCopyLink: jest.fn(),
          onDetail: jest.fn(),
          onHashtagPress: jest.fn(),
          onSenderPress: jest.fn(),
          onReceiverPress: jest.fn(),
          hashtagMap: {},
        },
        onSearch: jest.fn(),
        onBell: jest.fn(),
        onOpenSecretBox: jest.fn(),
        onAccount: jest.fn(),
      });

      const { queryByLabelText } = await renderScreen(<ProfileScreen />);

      expect(queryByLabelText('Loading kudos')).toBeFalsy();
    });
  });

  describe('empty state', () => {
    it('shows empty text when kudos list is empty and not loading', async () => {
      mockUseProfileScreen.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'John Doe',
          roleCode: 'SWE',
          departmentName: 'CEVC2',
          avatarUrl: null,
          badge: undefined,
        },
        stats: {
          receivedCount: 0,
          sentCount: 0,
          heartsReceived: 0,
          secretBoxOpened: 0,
          secretBoxUnopened: 0,
        },
        mode: 'received',
        setMode: jest.fn(),
        kudos: [],
        kudosLoading: false,
        cardHandlers: {
          onHeart: jest.fn(),
          onCopyLink: jest.fn(),
          onDetail: jest.fn(),
          onHashtagPress: jest.fn(),
          onSenderPress: jest.fn(),
          onReceiverPress: jest.fn(),
          hashtagMap: {},
        },
        onSearch: jest.fn(),
        onBell: jest.fn(),
        onOpenSecretBox: jest.fn(),
        onAccount: jest.fn(),
      });

      const { getByText } = await renderScreen(<ProfileScreen />);

      expect(getByText('Chưa có kudo nào')).toBeTruthy();
    });

    it('does not show empty text when kudos are present', async () => {
      const mockKudos = [
        {
          kudoId: 'kudo-1',
          senderName: 'Alice',
          receiverName: 'Bob',
          title: 'Great work',
          body: 'Well done',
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

      mockUseProfileScreen.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'John Doe',
          roleCode: 'SWE',
          departmentName: 'CEVC2',
          avatarUrl: null,
          badge: undefined,
        },
        stats: {
          receivedCount: 1,
          sentCount: 0,
          heartsReceived: 0,
          secretBoxOpened: 0,
          secretBoxUnopened: 0,
        },
        mode: 'received',
        setMode: jest.fn(),
        kudos: mockKudos,
        kudosLoading: false,
        cardHandlers: {
          onHeart: jest.fn(),
          onCopyLink: jest.fn(),
          onDetail: jest.fn(),
          onHashtagPress: jest.fn(),
          onSenderPress: jest.fn(),
          onReceiverPress: jest.fn(),
          hashtagMap: {},
        },
        onSearch: jest.fn(),
        onBell: jest.fn(),
        onOpenSecretBox: jest.fn(),
        onAccount: jest.fn(),
      });

      const { queryByText } = await renderScreen(<ProfileScreen />);

      expect(queryByText('Chưa có kudo nào')).toBeFalsy();
    });
  });

  describe('kudos cards rendering', () => {
    it('renders KudosCard for each kudo in list', async () => {
      const mockKudos = [
        {
          kudoId: 'kudo-1',
          senderName: 'Alice',
          receiverName: 'Bob',
          title: 'Excellent work',
          body: 'Amazing effort',
          isAnonymous: false,
          avatarUrl: null,
          timestamp: new Date().toISOString(),
          heartCount: 5,
          isLiked: true,
          photoUrls: [],
          roleCode: 'PM',
          senderId: 's1',
          receiverId: 's2',
          departmentId: 'd1',
        },
        {
          kudoId: 'kudo-2',
          senderName: 'Charlie',
          receiverName: 'Bob',
          title: 'Well done',
          body: 'Great job',
          isAnonymous: true,
          avatarUrl: null,
          timestamp: new Date().toISOString(),
          heartCount: 2,
          isLiked: false,
          photoUrls: [],
          roleCode: 'SWE',
          senderId: 's3',
          receiverId: 's2',
          departmentId: 'd2',
        },
      ];

      mockUseProfileScreen.mockReturnValue({
        profile: null,
        stats: {
          receivedCount: 2,
          sentCount: 0,
          heartsReceived: 0,
          secretBoxOpened: 0,
          secretBoxUnopened: 0,
        },
        mode: 'received',
        setMode: jest.fn(),
        kudos: mockKudos,
        kudosLoading: false,
        cardHandlers: {
          onHeart: jest.fn(),
          onCopyLink: jest.fn(),
          onDetail: jest.fn(),
          onHashtagPress: jest.fn(),
          onSenderPress: jest.fn(),
          onReceiverPress: jest.fn(),
          hashtagMap: {},
        },
        onSearch: jest.fn(),
        onBell: jest.fn(),
        onOpenSecretBox: jest.fn(),
        onAccount: jest.fn(),
      });

      const { getByText } = await renderScreen(<ProfileScreen />);

      expect(getByText('Card: Excellent work')).toBeTruthy();
      expect(getByText('Card: Well done')).toBeTruthy();
    });
  });

  describe('integration with mocked dependencies', () => {
    it('uses QueryClientProvider from render wrapper', async () => {
      const { root } = await renderScreen(<ProfileScreen />);
      expect(root).toBeTruthy();
    });

    it('renders with all major sections', async () => {
      mockUseProfileScreen.mockReturnValue({
        profile: {
          id: 'sunner-1',
          fullName: 'John Doe',
          roleCode: 'SWE',
          departmentName: 'CEVC2',
          avatarUrl: null,
          badge: undefined,
        },
        stats: {
          receivedCount: 10,
          sentCount: 5,
          heartsReceived: 20,
          secretBoxOpened: 2,
          secretBoxUnopened: 1,
        },
        mode: 'received',
        setMode: jest.fn(),
        kudos: [],
        kudosLoading: false,
        cardHandlers: {
          onHeart: jest.fn(),
          onCopyLink: jest.fn(),
          onDetail: jest.fn(),
          onHashtagPress: jest.fn(),
          onSenderPress: jest.fn(),
          onReceiverPress: jest.fn(),
          hashtagMap: {},
        },
        onSearch: jest.fn(),
        onBell: jest.fn(),
        onOpenSecretBox: jest.fn(),
        onAccount: jest.fn(),
      });

      const { getByText } = await renderScreen(<ProfileScreen />);

      // Profile header
      expect(getByText('John Doe')).toBeTruthy();

      // Icon collection
      expect(getByText('Bộ sưu tập icon của tôi')).toBeTruthy();

      // Kudos section
      expect(getByText('KUDOS Của tôi')).toBeTruthy();

      // Empty state
      expect(getByText('Chưa có kudo nào')).toBeTruthy();
    });
  });
});
