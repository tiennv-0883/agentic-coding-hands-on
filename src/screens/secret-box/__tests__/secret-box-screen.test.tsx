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
    reward,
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
        Display: {unopened} unopened, {isOpening ? 'opening' : 'idle'}{reward ? `, reward: ${reward}` : ''}
      </Text>
    );
  },
}));


import { useSecretBoxScreen } from '../use-secret-box-screen';

const mockUseSecretBoxScreen = useSecretBoxScreen as jest.Mock;

describe('SecretBoxScreen', () => {
  const mockOnOpen = jest.fn();
  const mockOnBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseSecretBoxScreen.mockReturnValue({
      unopened: 5,
      isOpening: false,
      reward: null,
      onOpen: mockOnOpen,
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

  describe('idle state (reward null)', () => {
    it('always renders SecretBoxDisplay (regardless of opened state)', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
    });

    it('passes unopened count to SecretBoxDisplay', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 7,
        isOpening: false,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText('Display: 7 unopened, idle')).toBeTruthy();
    });

    it('passes isOpening false to SecretBoxDisplay', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 3,
        isOpening: false,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText(/idle/)).toBeTruthy();
    });

    it('passes reward null to SecretBoxDisplay', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: false,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { queryByText } = await renderScreen();

      expect(queryByText(/reward:/)).toBeFalsy();
    });

    it('passes onOpen callback to SecretBoxDisplay', async () => {
      const { getByTestId } = await renderScreen();

      const display = getByTestId('secret-box-display');
      await fireEvent.press(display);

      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });
  });

  describe('revealed state (reward set)', () => {
    it('still renders SecretBoxDisplay (in-place reveal)', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 2,
        isOpening: false,
        reward: 'Golden Badge',
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
    });

    it('passes reward to SecretBoxDisplay', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 3,
        isOpening: false,
        reward: 'Silver Medal',
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText('Display: 3 unopened, idle, reward: Silver Medal')).toBeTruthy();
    });

    it('box stays tappable in revealed state', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        reward: 'Diamond Ring',
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      const display = getByTestId('secret-box-display');
      await fireEvent.press(display);

      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });
  });

  describe('state transitions', () => {
    it('shows idle display when reward is null', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: false,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByTestId, queryByText } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
      expect(queryByText(/reward:/)).toBeFalsy();
    });

    it('shows revealed display when reward becomes set', async () => {
      const { rerender, getByTestId, getByText } = await renderScreen();

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        reward: 'Test Reward',
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      expect(getByTestId('secret-box-display')).toBeTruthy();
      expect(getByText(/reward: Test Reward/)).toBeTruthy();
    });

    it('unopened count decreases after each open', async () => {
      const { rerender, getByText } = await renderScreen();

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        reward: 'Badge 1',
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      expect(getByText('Display: 4 unopened, idle, reward: Badge 1')).toBeTruthy();
    });
  });

  describe('loading state during open', () => {
    it('shows display with isOpening true while opening', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: true,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByText } = await renderScreen();

      expect(getByText(/opening/)).toBeTruthy();
    });

    it('transitions from opening to revealed when open completes', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 5,
        isOpening: true,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { rerender, getByText, getByTestId } = await renderScreen();

      expect(getByText(/opening/)).toBeTruthy();

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        reward: 'Loaded Reward',
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      expect(getByTestId('secret-box-display')).toBeTruthy();
      expect(getByText(/reward: Loaded Reward/)).toBeTruthy();
    });
  });

  describe('empty boxes state', () => {
    it('shows display when unopened === 0', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 0,
        isOpening: false,
        reward: null,
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      const { getByTestId } = await renderScreen();

      expect(getByTestId('secret-box-display')).toBeTruthy();
    });

    it('displays correct count when unopened === 0', async () => {
      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 0,
        isOpening: false,
        reward: null,
        onOpen: mockOnOpen,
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
    it('back button always works, in both idle and revealed states', async () => {
      const { getByLabelText, rerender } = await renderScreen();

      const backButton = getByLabelText('Go back');
      await fireEvent.press(backButton);
      expect(mockOnBack).toHaveBeenCalledTimes(1);

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        reward: 'Test Reward',
        onOpen: mockOnOpen,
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

    it('open button always works while unopened > 0, in idle or revealed states', async () => {
      const { getByTestId, rerender } = await renderScreen();

      const display1 = getByTestId('secret-box-display');
      await fireEvent.press(display1);
      expect(mockOnOpen).toHaveBeenCalledTimes(1);

      mockUseSecretBoxScreen.mockReturnValue({
        unopened: 4,
        isOpening: false,
        reward: 'Badge 1',
        onOpen: mockOnOpen,
        onBack: mockOnBack,
      });

      await rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <SecretBoxScreen />
        </QueryClientProvider>,
      );

      const display2 = getByTestId('secret-box-display');
      await fireEvent.press(display2);
      expect(mockOnOpen).toHaveBeenCalledTimes(2);
    });
  });
});
