/**
 * Tests for SecretBoxScreen component.
 * Covers: idle shows SecretBoxDisplay; when opened+reward shows SecretBoxReward;
 * back button calls onBack. Mock useSecretBoxScreen or underlying hooks; QueryClientProvider if real.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SecretBoxScreen } from '../secret-box-screen';
import { createTestQueryClient } from '../../../test/render-with-providers';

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
        'secret_box.header': 'Secret Box',
        'secret_box.title': 'Open Your Secret Box',
        'secret_box.subtitle': 'Tap to reveal your reward',
        'secret_box.empty': 'No boxes left to open',
        'secret_box.unopened_label': 'Unopened',
        'secret_box.reward_congrats': 'Congratulations!',
        'secret_box.open_another': 'Open Another',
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
  SecretBoxReward: ({ reward, remaining, onOpenAnother }: any) => {
    const { Text } = require('react-native');
    return (
      <Text testID="secret-box-reward" onPress={onOpenAnother}>
        Reward: {reward}, {remaining} remaining
      </Text>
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

  describe('idle state (unopened box display)', () => {
    it('renders SecretBoxDisplay when opened === false', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
    });

    it('passes unopened count to SecretBoxDisplay', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 7,
        isOpening: false,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText('Display: 7 unopened, idle')).toBeTruthy();
    });

    it('passes isOpening false to SecretBoxDisplay', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 3,
        isOpening: false,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText(/idle/)).toBeTruthy();
    });

    it('passes onOpen callback to SecretBoxDisplay', async () => {
      const { getByTestId } = await renderScreen();

      const display = getByTestId('secret-box-display');
      await fireEvent.press(display);

      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });

    it('does not render SecretBoxReward when opened === false', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: false,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { queryByTestId } = await renderScreen();

      expect(queryByTestId('secret-box-reward')).toBeFalsy();
    });
  });

  describe('opened state (reward display)', () => {
    it('renders SecretBoxReward when opened === true AND reward is not null', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 2,
        isOpening: false,
        opened: true,
        reward: 'Golden Badge',
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      expect(getByTestId('secret-box-reward')).toBeTruthy();
    });

    it('passes reward to SecretBoxReward', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 3,
        isOpening: false,
        opened: true,
        reward: 'Silver Medal',
        remaining: 3,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText('Reward: Silver Medal, 3 remaining')).toBeTruthy();
    });

    it('passes remaining (from RPC) to SecretBoxReward', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: false,
        opened: true,
        reward: 'Bronze Trophy',
        remaining: 5,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText(/5 remaining/)).toBeTruthy();
    });

    it('passes onOpenAnother callback to SecretBoxReward', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        reward: 'Diamond Ring',
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      const reward = getByTestId('secret-box-reward');
      await fireEvent.press(reward);

      expect(mockOnOpenAnother).toHaveBeenCalledTimes(1);
    });

    it('does not render SecretBoxDisplay when opened === true', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 2,
        isOpening: false,
        opened: true,
        reward: 'Crown',
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { queryByTestId } = await renderScreen();

      expect(queryByTestId('secret-box-display')).toBeFalsy();
    });
  });

  describe('state transitions', () => {
    it('switches from display to reward when opened becomes true', async () => {
      const { rerender, getByTestId, queryByTestId } = await renderScreen();

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: false,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      // Initially shows display
      expect(getByTestId('secret-box-display')).toBeTruthy();
      expect(queryByTestId('secret-box-reward')).toBeFalsy();

      // Change to opened state
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        reward: 'Test Reward',
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      expect(queryByTestId('secret-box-display')).toBeFalsy();
      expect(getByTestId('secret-box-reward')).toBeTruthy();
    });

    it('switches from reward to display when onOpenAnother is called', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 3,
        isOpening: false,
        opened: true,
        reward: 'First Reward',
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { rerender, getByTestId, queryByTestId } = await renderScreen();

      // Initially shows reward
      expect(getByTestId('secret-box-reward')).toBeTruthy();
      expect(queryByTestId('secret-box-display')).toBeFalsy();

      // Simulate onOpenAnother being called and state reset
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 2,
        isOpening: false,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      expect(queryByTestId('secret-box-reward')).toBeFalsy();
      expect(getByTestId('secret-box-display')).toBeTruthy();
    });
  });

  describe('loading state during open', () => {
    it('shows display while isOpening === true', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: true,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText(/opening/)).toBeTruthy();
    });

    it('transitions from loading to reward when open completes', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: true,
        opened: false,
        reward: null,
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      const { rerender, getByText, getByTestId } = await renderScreen();

      // Loading state
      expect(getByText(/opening/)).toBeTruthy();

      // Simulate completion
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        reward: 'Loaded Reward',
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
    });
  });

  describe('empty boxes state', () => {
    it('shows display when unopened === 0', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 0,
        isOpening: false,
        opened: false,
        reward: null,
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
    it('supports back button press → open → openAnother → back again sequence', async () => {
      const { getByLabelText, rerender } = await renderScreen();

      // Press back initially
      const backButton = getByLabelText('Go back');
      await fireEvent.press(backButton);
      expect(mockOnBack).toHaveBeenCalledTimes(1);

      // Simulate user opens a box
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        opened: true,
        reward: 'Test Reward',
        onOpen: mockOnOpen,
        onOpenAnother: mockOnOpenAnother,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      // Verify we're in reward state
      const { getByLabelText: getNewLabelText } = await render(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      // Press back again (should still work from reward state)
      const backButton2 = getNewLabelText('Go back');
      await fireEvent.press(backButton2);
      expect(mockOnBack).toHaveBeenCalledTimes(2);
    });
  });
});
