/**
 * Tests for SecretBoxScreen component.
 * Covers: always renders SecretBoxDisplay (idle + in-place revealed states);
 * back button calls onBack. Mocks useSecretBoxScreen + SecretBoxDisplay.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SecretBoxScreen } from '../secret-box-screen';
import { createTestQueryClient } from '../../../test/render-with-providers';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
  useIsFocused: jest.fn(() => true),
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
        'secret_box.header': 'Secret Box',
        'secret_box.title': 'Open Your Secret Box',
        'secret_box.subtitle': 'Tap to reveal your reward',
        'secret_box.empty': 'No boxes left to open',
        'secret_box.unopened_label': 'Unopened',
        'secret_box.opening': 'Opening...',
      };
      return translations[key] || key;
    },
  })),
}));

jest.mock('../use-secret-box-screen', () => ({
  useSecretBoxScreen: jest.fn(),
}));

jest.mock('../components/secret-box-display', () => ({
  SecretBoxDisplay: ({
    unopened,
    isOpening,
    onOpen,
  }: any) => {
    const { Text } = require('react-native');
    return (
      <Text
        testID="secret-box-display"
        onPress={onOpen}
        accessible={true}
        accessibilityRole="button"
        accessibilityState={{ disabled: unopened === 0 || isOpening }}>
        Display: {unopened} unopened, {isOpening ? 'opening' : 'idle'}
      </Text>
    );
  },
}));

jest.mock('../components/secret-box-reward', () => ({
  SecretBoxReward: ({ prizeKind, reward }: any) => {
    const { Text, View } = require('react-native');
    return (
      <View testID="secret-box-reward">
        <Text>
          Prize: {prizeKind ?? 'gift'}, Reward: {reward ?? 'none'}
        </Text>
      </View>
    );
  },
}));


import { useSecretBoxScreen } from '../use-secret-box-screen';

const mockUseSecretBoxScreen = useSecretBoxScreen as jest.Mock;

describe('SecretBoxScreen', () => {
  const mockOnOpen = jest.fn();
  const mockOnOpenAnother = jest.fn();
  const mockOnBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseSecretBoxScreen.mockReturnValue({
      unopened: 5,
      isOpening: false,
      opened: false,
      reward: null,
      remaining: 0,
      onOpen: mockOnOpen,
      onOpenAnother: mockOnOpenAnother,
      onBack: mockOnBack,
    });
  });

  const renderScreen = async () => {
    const queryClient = createTestQueryClient();
    return render(
      <QueryClientProvider client={queryClient}>
        <SecretBoxScreen />
      </QueryClientProvider>,
    );
  };

  describe('header rendering', () => {
    it('renders header with "Secret Box" title', async () => {
      const { getByText } = await renderScreen();

      expect(getByText('Secret Box')).toBeTruthy();
    });

    it('renders back button', async () => {
      const { getByLabelText } = await renderScreen();

      expect(getByLabelText('Go back')).toBeTruthy();
    });

    it('back button has correct accessibility properties', async () => {
      const { getByLabelText } = await renderScreen();

      const backButton = getByLabelText('Go back');
      expect(backButton.props.accessibilityRole).toBe('button');
    });
  });

  describe('back button interaction', () => {
    it('calls onBack when back button is pressed', async () => {
      const { getByLabelText } = await renderScreen();

      const backButton = getByLabelText('Go back');
      await fireEvent.press(backButton);

      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('calls onBack with correct navigation context', async () => {
      const { getByLabelText } = await renderScreen();

      const backButton = getByLabelText('Go back');
      await fireEvent.press(backButton);

      // Verify the hook was called which triggers navigation.goBack()
      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('idle state (opened false, reward null)', () => {
    it('renders SecretBoxDisplay when opened === false', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: false,
        reward: null,
        remaining: 0,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId, queryByTestId } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
      expect(queryByTestId('secret-box-reward')).toBeFalsy();
    });

    it('passes unopened count to SecretBoxDisplay', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 7,
        isOpening: false,
        opened: false,
        reward: null,
        remaining: 0,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText('Display: 7 unopened, idle')).toBeTruthy();
    });

    it('passes onOpen callback to SecretBoxDisplay', async () => {
      const { getByTestId } = await renderScreen();

      const display = getByTestId('secret-box-display');
      await fireEvent.press(display);

      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });
  });

  describe('reward revealed state (opened true, reward set)', () => {
    it('renders SecretBoxReward when opened && reward', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 2,
        isOpening: false,
        opened: true,
        reward: 'Golden Badge',
        remaining: 3,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      expect(getByTestId('secret-box-reward')).toBeTruthy();
      // Display stays mounted underneath for the crossfade (faded out), not swapped.
      expect(getByTestId('secret-box-display')).toBeTruthy();
    });

    it('passes prizeKind + reward to SecretBoxReward', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 3,
        isOpening: false,
        opened: true,
        prizeKind: 'badge',
        reward: 'Silver Medal',
        remaining: 5,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText('Prize: badge, Reward: Silver Medal')).toBeTruthy();
    });

    it('reveals a gift (null reward) without a tappable box', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        prizeKind: 'gift',
        reward: null,
        remaining: 2,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId, getByText } = await renderScreen();

      expect(getByTestId('secret-box-reward')).toBeTruthy();
      expect(getByText('Prize: gift, Reward: none')).toBeTruthy();
    });
  });

  describe('state transitions', () => {
    it('shows display when opened === false', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: false,
        opened: false,
        reward: null,
        remaining: 0,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId, queryByTestId } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
      expect(queryByTestId('secret-box-reward')).toBeFalsy();
    });

    it('shows reward screen when opened && reward', async () => {
      const { rerender, getByTestId, queryByTestId } = await renderScreen();

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        reward: 'Test Reward',
        remaining: 3,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      expect(getByTestId('secret-box-reward')).toBeTruthy();
      // Crossfade keeps the display mounted underneath (faded out).
      expect(getByTestId('secret-box-display')).toBeTruthy();
    });
  });

  describe('loading state during open', () => {
    it('shows display with isOpening true while opening', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: true,
        opened: false,
        reward: null,
        remaining: 0,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText(/opening/)).toBeTruthy();
    });

    it('transitions from opening to reward screen when open completes', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: true,
        opened: false,
        reward: null,
        remaining: 0,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { rerender, getByTestId, queryByTestId } = await renderScreen();

      expect(queryByTestId('secret-box-reward')).toBeFalsy();

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        reward: 'Loaded Reward',
        remaining: 3,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      expect(getByTestId('secret-box-reward')).toBeTruthy();
      // Crossfade keeps the display mounted underneath (faded out).
      expect(getByTestId('secret-box-display')).toBeTruthy();
    });
  });

  describe('empty boxes state', () => {
    it('shows display when unopened === 0', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 0,
        isOpening: false,
        opened: false,
        reward: null,
        remaining: 0,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
    });

    it('displays correct count when unopened === 0', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 0,
        isOpening: false,
        opened: false,
        reward: null,
        remaining: 0,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText('Display: 0 unopened, idle')).toBeTruthy();
    });
  });

  describe('integration with QueryClientProvider', () => {
    it('renders within QueryClientProvider successfully', async () => {
      const { root } = await renderScreen();

      expect(root).toBeTruthy();
      expect(root?.children.length).toBeGreaterThan(0);
    });

    it('renders all major structural elements', async () => {
      const { getByText, getByLabelText, getByTestId } = await renderScreen();

      // Header
      expect(getByText('Secret Box')).toBeTruthy();

      // Back button
      expect(getByLabelText('Go back')).toBeTruthy();

      // Content (display shown in idle state)
      expect(getByTestId('secret-box-display')).toBeTruthy();
    });
  });

  describe('multiple interactions', () => {
    it('back button works in both display and reward states', async () => {
      const { getByLabelText, rerender } = await renderScreen();

      const backButton = getByLabelText('Go back');
      await fireEvent.press(backButton);
      expect(mockOnBack).toHaveBeenCalledTimes(1);

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        reward: 'Test Reward',
        remaining: 2,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      const backButton2 = getByLabelText('Go back');
      await fireEvent.press(backButton2);
      expect(mockOnBack).toHaveBeenCalledTimes(2);
    });

    it('open button works while unopened > 0 in display state', async () => {
      const { getByTestId } = await renderScreen();

      const display = getByTestId('secret-box-display');
      await fireEvent.press(display);
      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });

    it('shows the reward reveal (non-interactive) in the revealed state', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        prizeKind: 'badge',
        reward: 'Badge 1',
        remaining: 3,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      // Reveal is shown; opening another is only via Back (no tap-to-open).
      expect(getByTestId('secret-box-reward')).toBeTruthy();
    });
  });
});
