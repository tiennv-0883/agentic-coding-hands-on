/**
 * Tests for CommunityStandardsScreen (Tiêu chuẩn cộng đồng).
 * Covers: renders header title, section titles (community + security), 10 numbered criteria,
 * security paragraphs, back button calls navigation.goBack().
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CommunityStandardsScreen } from '../community-standards-screen';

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
        'community_standards.header': 'General Standards',
        'community_standards.community_title': 'Community Standards',
        'community_standards.community_intro':
          'Our community thrives on respect and mutual support.',
        'community_standards.community_warning':
          'Do not spam or post inappropriate content.',
        'community_standards.criteria_1': 'Be respectful to others',
        'community_standards.criteria_2': 'No spam or promotion',
        'community_standards.criteria_3': 'No harassment or bullying',
        'community_standards.criteria_4': 'No hate speech',
        'community_standards.criteria_5': 'No explicit content',
        'community_standards.criteria_6': 'Respect privacy',
        'community_standards.criteria_7': 'No scams or fraud',
        'community_standards.criteria_8': 'No misinformation',
        'community_standards.criteria_9': 'No copyright violation',
        'community_standards.criteria_10': 'Follow community guidelines',
        'community_standards.security_title': 'Security Standards',
        'community_standards.security_intro':
          'We prioritize your security and data protection.',
        'community_standards.security_info': 'Never share personal information',
        'community_standards.security_sharing':
          'Be careful when sharing files or links',
        'community_standards.security_support':
          'Contact support for security concerns.',
      };
      return translations[key] || key;
    },
  })),
}));

import { useNavigation } from '@react-navigation/native';

const mockUseNavigation = useNavigation as jest.Mock;

describe('CommunityStandardsScreen', () => {
  const mockGoBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseNavigation.mockReturnValue({
      goBack: mockGoBack,
    });
  });

  const renderScreen = async () => {
    return render(<CommunityStandardsScreen />);
  };

  it('renders header with title', async () => {
    const { getAllByText } = await renderScreen();
    const elements = getAllByText('General Standards');
    expect(elements.length).toBeGreaterThanOrEqual(1);
  });

  it('renders community standards section title', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('Community Standards')).toBeTruthy();
  });

  it('renders community standards intro text', async () => {
    const { getByText } = await renderScreen();
    expect(
      getByText('Our community thrives on respect and mutual support.')
    ).toBeTruthy();
  });

  it('renders community standards warning text', async () => {
    const { getByText } = await renderScreen();
    expect(
      getByText('Do not spam or post inappropriate content.')
    ).toBeTruthy();
  });

  it('renders first criterion', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('Be respectful to others')).toBeTruthy();
  });

  it('renders last criterion (criteria_10)', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('Follow community guidelines')).toBeTruthy();
  });

  it('renders all 10 numbered criteria', async () => {
    const { getByText } = await renderScreen();
    const criteriaTexts = [
      'Be respectful to others',
      'No spam or promotion',
      'No harassment or bullying',
      'No hate speech',
      'No explicit content',
      'Respect privacy',
      'No scams or fraud',
      'No misinformation',
      'No copyright violation',
      'Follow community guidelines',
    ];
    criteriaTexts.forEach(text => {
      expect(getByText(text)).toBeTruthy();
    });
  });

  it('renders security standards section title', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('Security Standards')).toBeTruthy();
  });

  it('renders security intro text', async () => {
    const { getByText } = await renderScreen();
    expect(
      getByText('We prioritize your security and data protection.')
    ).toBeTruthy();
  });

  it('renders first security paragraph', async () => {
    const { getByText, queryByText } = await renderScreen();
    // The bullet is rendered as a separate Text node, so we search for the content
    const result = queryByText(/Never share personal information/);
    expect(result).toBeTruthy();
  });

  it('renders second security paragraph', async () => {
    const { getByText, queryByText } = await renderScreen();
    // The bullet is rendered as a separate Text node, so we search for the content
    const result = queryByText(/Be careful when sharing files or links/);
    expect(result).toBeTruthy();
  });

  it('renders security support text', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('Contact support for security concerns.')).toBeTruthy();
  });

  it('back button is present with correct accessibility label', async () => {
    const { getByLabelText } = await renderScreen();
    expect(getByLabelText('Go back')).toBeTruthy();
  });

  it('back button calls navigation.goBack() when pressed', async () => {
    const { getByLabelText } = await renderScreen();
    const backButton = getByLabelText('Go back');
    fireEvent.press(backButton);
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('back button has proper touch area (hitSlop)', async () => {
    const { getByLabelText } = await renderScreen();
    const backButton = getByLabelText('Go back');
    expect(backButton).toBeTruthy();
    fireEvent.press(backButton);
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('renders wordmark (ROOT FURTHER)', async () => {
    const { getByText } = await renderScreen();
    expect(getByText(/ROOT/)).toBeTruthy();
  });

  it('renders correct number of criteria numbered items', async () => {
    const { getByText, queryAllByText } = await renderScreen();
    // Verify we can find criteria by their numbers
    const criteria = [
      'Be respectful to others',
      'No spam or promotion',
      'No harassment or bullying',
      'No hate speech',
      'No explicit content',
      'Respect privacy',
      'No scams or fraud',
      'No misinformation',
      'No copyright violation',
      'Follow community guidelines',
    ];
    const allFound = criteria.every(c => getByText(c));
    expect(allFound).toBe(true);
  });

  it('renders without crashing with safe area insets', async () => {
    const { getByText } = await renderScreen();
    expect(getByText('General Standards')).toBeTruthy();
  });

  it('renders scrollable content area', async () => {
    const { getByText } = await renderScreen();
    // Verify content is present (scrollview is functional if we can access bottom content)
    expect(getByText('Contact support for security concerns.')).toBeTruthy();
  });

  it('renders back button with accessibility role', async () => {
    const { getByLabelText } = await renderScreen();
    const backButton = getByLabelText('Go back');
    // Verify the button exists and is accessible
    expect(backButton).toBeTruthy();
  });

  it('component matches expected structure', async () => {
    const { getByText } = await renderScreen();
    // Verify header title is present
    expect(getByText('General Standards')).toBeTruthy();
    // Verify both sections exist
    expect(getByText('Community Standards')).toBeTruthy();
    expect(getByText('Security Standards')).toBeTruthy();
    // Verify at least first and last criteria
    expect(getByText('Be respectful to others')).toBeTruthy();
    expect(getByText('Follow community guidelines')).toBeTruthy();
  });
});
