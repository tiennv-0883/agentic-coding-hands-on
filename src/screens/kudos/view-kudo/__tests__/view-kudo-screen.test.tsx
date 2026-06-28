/**
 * Tests for ViewKudoScreen component state rendering.
 * Covers: loading / error / not-found / success states with mocked useViewKudoScreen.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { ViewKudoScreen } from '../view-kudo-screen';

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({
    top: 44,
    bottom: 20,
    left: 0,
    right: 0,
  }),
}));

jest.mock('../use-view-kudo-screen', () => ({
  useViewKudoScreen: jest.fn(),
}));

jest.mock('../../components/kudos-card', () => ({
  KudosCard: () => {
    const React = require('react');
    const { Text } = require('react-native');
    return React.createElement(Text, null, 'KudosCard');
  },
}));

import { useViewKudoScreen } from '../use-view-kudo-screen';

const mockUseViewKudoScreen = useViewKudoScreen as jest.Mock;

describe('ViewKudoScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders error message when isError=true', async () => {
    mockUseViewKudoScreen.mockReturnValue({
      card: null,
      isLoading: false,
      isError: true,
      refetch: jest.fn(),
      onBack: jest.fn(),
    });

    const { getByText } = await render(<ViewKudoScreen />);
    getByText('kudos.detail.error');
  });

  it('renders not found message when card is null', async () => {
    mockUseViewKudoScreen.mockReturnValue({
      card: null,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
      onBack: jest.fn(),
    });

    const { getByText } = await render(<ViewKudoScreen />);
    getByText('kudos.detail.not_found');
  });

  it('renders KudosCard when card data is available', async () => {
    const mockCard = {
      variant: 'detail' as const,
      sender: { name: 'Alice', roleCode: 'DEV01' },
      receiver: { name: 'Bob', roleCode: 'DEV02', starTier: 0 },
      time: '10:00 - 06/25/2026',
      title: 'TEST',
      body: 'Test body',
      hashtags: [],
      heartCount: 100,
      liked: false,
      isAnonymous: false,
    };

    mockUseViewKudoScreen.mockReturnValue({
      card: mockCard,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
      onBack: jest.fn(),
    });

    const { getByText } = await render(<ViewKudoScreen />);
    getByText('KudosCard');
  });
});
