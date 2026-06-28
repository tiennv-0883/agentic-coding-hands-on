/**
 * Tests for CommunityRulesScreen (Thể lệ).
 * Covers: renders hero tier rows (4 tiers), reward icons, action buttons;
 * "Đóng" button calls navigation.goBack(), "Viết Kudos" calls navigation.navigate('WriteKudo').
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CommunityRulesScreen } from '../community-rules-screen';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: jest.fn(() => ({
    top: 20,
    bottom: 0,
    left: 0,
    right: 0,
  })),
}));

jest.mock('../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'community_rules.header': 'Thể lệ',
        'community_rules.intro_subtitle': 'Giới thiệu',
        'community_rules.intro_desc': 'Mô tả giới thiệu',
        'community_rules.tier_new_threshold': 'Có 1-4 người gửi Kudos cho bạn',
        'community_rules.tier_new_desc': 'New Hero mô tả',
        'community_rules.tier_rising_threshold': 'Có 5-9 người gửi Kudos cho bạn',
        'community_rules.tier_rising_desc': 'Rising Hero mô tả',
        'community_rules.tier_super_threshold': 'Có 10–20 người gửi Kudos cho bạn',
        'community_rules.tier_super_desc': 'Super Hero mô tả',
        'community_rules.tier_legend_threshold': 'Có hơn 20 người gửi Kudos cho bạn',
        'community_rules.tier_legend_desc': 'Legend Hero mô tả',
        'community_rules.reward_title': 'Phần thưởng',
        'community_rules.reward_desc': 'Mô tả phần thưởng',
        'community_rules.reward_footer': 'Chân trang phần thưởng',
        'community_rules.national_title': 'KUDOS QUỐC DÂN',
        'community_rules.national_desc': 'Mô tả Kudos Quốc Dân',
        'community_rules.close': 'Đóng',
        'community_rules.write_kudo': 'Viết Kudos',
      };
      return translations[key] || key;
    },
  })),
}));

jest.mock('../components/hero-tier-row', () => ({
  HeroTierRow: ({ label, threshold, description }: any) => {
    const { Text, View } = require('react-native');
    return (
      <View testID={`hero-tier-row-${label}`}>
        <Text>{label}</Text>
        <Text>{threshold}</Text>
        <Text>{description}</Text>
      </View>
    );
  },
}));

jest.mock('../components/reward-icons', () => ({
  RewardIcons: () => {
    const { View, Text } = require('react-native');
    return (
      <View testID="reward-icons">
        <Text>Reward Icons</Text>
      </View>
    );
  },
}));

import { useNavigation } from '@react-navigation/native';

const mockUseNavigation = useNavigation as jest.Mock;

describe('CommunityRulesScreen', () => {
  const mockGoBack = jest.fn();
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseNavigation.mockReturnValue({
      goBack: mockGoBack,
      navigate: mockNavigate,
    });
  });

  const renderScreen = async () => {
    return render(<CommunityRulesScreen />);
  };

  it('renders header with title', async () => {
    const { getAllByText } = await renderScreen();
    const elements = getAllByText('Thể lệ');
    expect(elements.length).toBeGreaterThanOrEqual(1);
  });

  it('renders all 4 hero tier rows', async () => {
    const { getByTestId } = await renderScreen();
    expect(getByTestId('hero-tier-row-New Hero')).toBeTruthy();
    expect(getByTestId('hero-tier-row-Rising Hero')).toBeTruthy();
    expect(getByTestId('hero-tier-row-Super Hero')).toBeTruthy();
    expect(getByTestId('hero-tier-row-Legend Hero')).toBeTruthy();
  });

  it('renders reward icons section', async () => {
    const { getByTestId } = await renderScreen();
    expect(getByTestId('reward-icons')).toBeTruthy();
  });

  it('close button calls navigation.goBack()', async () => {
    const { getByText } = await renderScreen();
    const closeButton = getByText('Đóng');
    fireEvent.press(closeButton);
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('write kudos button calls navigation.navigate("WriteKudo")', async () => {
    const { getByText } = await renderScreen();
    const writeButton = getByText('Viết Kudos');
    fireEvent.press(writeButton);
    expect(mockNavigate).toHaveBeenCalledWith('WriteKudo');
  });

  it('back button in header calls navigation.goBack()', async () => {
    const { getByLabelText } = await renderScreen();
    const backButton = getByLabelText('Go back');
    fireEvent.press(backButton);
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('renders page title and intro section', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('Giới thiệu')).toBeTruthy();
    expect(getByText('Mô tả giới thiệu')).toBeTruthy();
  });

  it('renders national kudos section', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('KUDOS QUỐC DÂN')).toBeTruthy();
    expect(getByText('Mô tả Kudos Quốc Dân')).toBeTruthy();
  });
});
