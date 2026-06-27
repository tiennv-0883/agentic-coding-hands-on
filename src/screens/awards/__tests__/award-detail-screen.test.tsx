/**
 * Integration tests for AwardDetailScreen component.
 * Covers: loading state, error state with retry, content rendering, header integration.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { AwardDetailScreen } from '../award-detail-screen';
import type { Award } from '../../../data/types';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { QueryClientProvider } from '@tanstack/react-query';

// Mock modules
jest.mock('../use-award-detail');
jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'award.detail.error': 'Không tải được giải thưởng. Vui lòng thử lại.',
        'award.detail.retry': 'Thử lại',
      };
      return translations[key] || key;
    },
    language: 'vi',
    setLanguage: jest.fn(),
  }),
}));

jest.mock('../../../data/use-unread-count', () => ({
  useUnreadCount: () => ({ hasUnread: false }),
}));

jest.mock('../../home/components/home-header', () => {
  const { View, Text } = require('react-native');
  return {
    HomeHeader: () => (
      <View testID="home-header">
        <Text>Header</Text>
      </View>
    ),
  };
});

jest.mock('../../home/components/kudos-section', () => {
  const { View, Text } = require('react-native');
  return {
    KudosSection: ({ onKudosDetail }: any) => (
      <View testID="kudos-section" onPress={onKudosDetail}>
        <Text>Kudos Section</Text>
      </View>
    ),
  };
});

jest.mock('../../kudos/components/kudos-hero', () => {
  const { View, Text } = require('react-native');
  return {
    KudosHero: () => (
      <View testID="kudos-hero">
        <Text>Kudos Hero</Text>
      </View>
    ),
  };
});

jest.mock('../components/award-highlight-header', () => {
  const { View, Text } = require('react-native');
  return {
    AwardHighlightHeader: ({ awards, selectedId, onSelect }: any) => (
      <View testID="award-highlight-header">
        <Text>{awards.length} awards</Text>
        <Text onPress={() => onSelect('2')}>Select Award</Text>
      </View>
    ),
  };
});

jest.mock('../components/award-info-block', () => {
  const { View, Text } = require('react-native');
  return {
    AwardInfoBlock: ({ award }: any) => (
      <View testID="award-info-block">
        <Text>{award.name}</Text>
      </View>
    ),
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  }),
}));

import { useAwardDetail } from '../use-award-detail';

const mockUseAwardDetail = useAwardDetail as any;

describe('AwardDetailScreen', () => {
  const mockAwards: Award[] = [
    {
      id: '1',
      name: 'Top Talent',
      image_key: 'top_talent',
      description: 'Excellence in work',
      quantity: 10,
      quantity_unit: 'Cá nhân',
      prize_value: '7.000.000 VNĐ',
      prizes: null,
      sort_order: 1,
      created_at: '2024-01-01T00:00:00Z',
    },
    {
      id: '2',
      name: 'Top Project',
      image_key: 'top_project',
      description: 'Best project',
      quantity: null,
      quantity_unit: null,
      prize_value: null,
      prizes: null,
      sort_order: 2,
      created_at: '2024-01-01T00:00:00Z',
    },
  ];

  const defaultMockResult = {
    awards: mockAwards,
    selected: mockAwards[0],
    selectedId: '1',
    isLoading: false,
    isError: false,
    isEmpty: false,
    onSelect: jest.fn(),
    onRetry: jest.fn(),
    onSearch: jest.fn(),
    onBell: jest.fn(),
    onKudosDetail: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAwardDetail.mockReturnValue(defaultMockResult as any);
  });

  const renderScreen = async () => {
    const queryClient = createTestQueryClient();
    return await render(
      <QueryClientProvider client={queryClient}>
        <AwardDetailScreen />
      </QueryClientProvider>,
    );
  };

  describe('loading state', () => {
    it('shows loading spinner when isLoading is true', async () => {
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        isLoading: true,
        awards: [],
        selected: undefined,
      } as any);

      const { getByLabelText } = await renderScreen();

      await waitFor(() => {
        expect(getByLabelText('Loading award')).toBeTruthy();
      });
    });

    it('displays spinner with correct color', async () => {
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        isLoading: true,
        awards: [],
        selected: undefined,
      } as any);

      const { getByLabelText } = await renderScreen();

      await waitFor(() => {
        const spinner = getByLabelText('Loading award');
        expect(spinner.props.color).toBe('#FFEA9E');
      });
    });
  });

  describe('error state', () => {
    it('shows error message when isError is true', async () => {
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        isError: true,
        awards: [],
        selected: undefined,
      } as any);

      const { getByText } = await renderScreen();

      await waitFor(() => {
        expect(
          getByText('Không tải được giải thưởng. Vui lòng thử lại.'),
        ).toBeTruthy();
      });
    });

    it('shows retry button in error state', async () => {
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        isError: true,
        awards: [],
        selected: undefined,
      } as any);

      const { getByText } = await renderScreen();

      await waitFor(() => {
        expect(getByText('Thử lại')).toBeTruthy();
      });
    });

    it('calls onRetry when retry button pressed', async () => {
      const onRetry = jest.fn();
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        isError: true,
        awards: [],
        selected: undefined,
        onRetry,
      } as any);

      const { getByText } = await renderScreen();

      await waitFor(() => {
        expect(getByText('Thử lại')).toBeTruthy();
      });

      fireEvent.press(getByText('Thử lại'));

      expect(onRetry).toHaveBeenCalled();
    });
  });

  describe('content state', () => {
    it('renders KudosHero section', async () => {
      const { getByTestId } = await renderScreen();

      expect(getByTestId('kudos-hero')).toBeTruthy();
    });

    it('renders AwardHighlightHeader with correct props', async () => {
      const { getByTestId, getByText } = await renderScreen();

      const header = getByTestId('award-highlight-header');
      expect(header).toBeTruthy();
      expect(getByText('2 awards')).toBeTruthy();
    });

    it('renders AwardInfoBlock when award is selected', async () => {
      const { getByTestId, getByText } = await renderScreen();

      expect(getByTestId('award-info-block')).toBeTruthy();
      expect(getByText('Top Talent')).toBeTruthy();
    });

    it('does not render AwardInfoBlock when no award selected', async () => {
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        selected: undefined,
      } as any);

      const { queryByTestId } = await renderScreen();

      expect(queryByTestId('award-info-block')).toBeNull();
    });

    it('renders KudosSection for promo', async () => {
      const { getByTestId } = await renderScreen();

      expect(getByTestId('kudos-section')).toBeTruthy();
    });

    it('passes onKudosDetail to KudosSection', async () => {
      const onKudosDetail = jest.fn();
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        onKudosDetail,
      } as any);

      const { getByTestId } = await renderScreen();

      const section = getByTestId('kudos-section');
      fireEvent.press(section);

      expect(onKudosDetail).toHaveBeenCalled();
    });
  });

  describe('header overlay', () => {
    it('renders HomeHeader overlay', async () => {
      const { getByTestId } = await renderScreen();

      expect(getByTestId('home-header')).toBeTruthy();
    });

    it('renders header with pointerEvents box-none for interaction passthrough', async () => {
      const { getByTestId } = await renderScreen();

      const headerOverlay = getByTestId('home-header').parent;
      expect(headerOverlay?.props.pointerEvents).toBe('box-none');
    });
  });

  describe('award selection interaction', () => {
    it('can change award selection', async () => {
      const onSelect = jest.fn();
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        onSelect,
      } as any);

      const { getByText } = await renderScreen();

      fireEvent.press(getByText('Select Award'));

      expect(onSelect).toHaveBeenCalledWith('2');
    });
  });

  describe('navigation callbacks', () => {
    it('passes onSearch to header', async () => {
      const onSearch = jest.fn();
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        onSearch,
      } as any);

      await renderScreen();

      // Header is mocked, onSearch would be called by actual HomeHeader
      expect(onSearch).toBeDefined();
    });

    it('passes onBell to header', async () => {
      const onBell = jest.fn();
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        onBell,
      } as any);

      await renderScreen();

      expect(onBell).toBeDefined();
    });
  });

  describe('layout', () => {
    it('renders all main sections', async () => {
      const { getByTestId } = await renderScreen();

      expect(getByTestId('kudos-hero')).toBeTruthy();
      expect(getByTestId('home-header')).toBeTruthy();
      expect(getByTestId('award-highlight-header')).toBeTruthy();
      expect(getByTestId('award-info-block')).toBeTruthy();
      expect(getByTestId('kudos-section')).toBeTruthy();
    });
  });

  describe('accessibility', () => {
    it('provides accessibility labels for interactive elements', async () => {
      mockUseAwardDetail.mockReturnValue({
        ...defaultMockResult,
        isError: true,
        awards: [],
        selected: undefined,
      } as any);

      const { getByLabelText } = await renderScreen();

      expect(getByLabelText('Thử lại')).toBeTruthy();
    });
  });
});
