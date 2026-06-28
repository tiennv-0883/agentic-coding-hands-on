/**
 * Tests for SecretBoxDisplay component.
 * Covers: renders title/subtitle; shows "empty" subtitle + disabled box when unopened===0;
 * shows ActivityIndicator when isOpening; count padded to 2 digits; onOpen fires on press when enabled, not when disabled.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SecretBoxDisplay } from '../secret-box-display';

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'secret_box.title': 'Secret Box',
        'secret_box.subtitle': 'Tap to open a gift',
        'secret_box.empty': 'No boxes left',
        'secret_box.unopened_label': 'Unopened',
        'secret_box.opening': 'Opening...',
      };
      return translations[key] || key;
    },
  })),
}));

describe('SecretBoxDisplay', () => {
  const mockOnOpen = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders title correctly', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('Secret Box')).toBeTruthy();
    });

    it('renders subtitle when unopened > 0 and reward is null (idle state)', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('Tap to open a gift')).toBeTruthy();
    });

    it('renders empty subtitle when unopened === 0 and reward is null (empty state)', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('No boxes left')).toBeTruthy();
    });

    it('last box revealed (unopened===0 + reward): shows subtitle (not empty) + reward', async () => {
      const { getByText, queryByText } = await render(
        <SecretBoxDisplay
          unopened={0}
          isOpening={false}
          reward="Touch of Light"
          onOpen={mockOnOpen}
        />,
      );

      // reward is set → subtitle stays the normal prompt, NOT the empty message
      expect(getByText('Tap to open a gift')).toBeTruthy();
      expect(queryByText('No boxes left')).toBeNull();
      // reward badge still shown
      expect(getByText('Touch of Light')).toBeTruthy();
      expect(getByText('00')).toBeTruthy();
    });

    it('renders subtitle when unopened > 0 and reward is set (revealed state)', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={2} isOpening={false} reward="Golden Badge" onOpen={mockOnOpen} />,
      );

      expect(getByText('Tap to open a gift')).toBeTruthy();
    });

    it('renders unopened count label', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={7} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('Unopened')).toBeTruthy();
    });
  });

  describe('count padding', () => {
    it('pads single digit count to 2 digits', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('05')).toBeTruthy();
    });

    it('shows double digit count as-is', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={12} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('12')).toBeTruthy();
    });

    it('shows zero as 00', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('00')).toBeTruthy();
    });

    it('shows large numbers correctly', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={99} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('99')).toBeTruthy();
    });
  });

  describe('box enabled/disabled state', () => {
    it('box is enabled when unopened > 0 and isOpening === false', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(false);
    });

    it('box is disabled when unopened === 0', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('box is disabled when isOpening === true', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={3} isOpening={true} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('box is disabled when both unopened === 0 AND isOpening === true', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={true} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('box is still tappable when reward is set (unopened > 0)', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} reward="Silver Medal" onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(false);
    });
  });

  describe('3 in-place states: idle, opening, revealed', () => {
    it('idle state: shows gift when reward is null and isOpening false', async () => {
      const { root } = await render(
        <SecretBoxDisplay unopened={4} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(root).toBeTruthy();
      expect(root?.children.length).toBeGreaterThan(0);
    });

    it('opening state: shows ActivityIndicator when isOpening === true', async () => {
      const { getByLabelText } = await render(
        <SecretBoxDisplay unopened={4} isOpening={true} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByLabelText('Opening...')).toBeTruthy();
    });

    it('opening state: hides reward badge while isOpening', async () => {
      const { queryByText } = await render(
        <SecretBoxDisplay unopened={4} isOpening={true} reward="Bronze Trophy" onOpen={mockOnOpen} />,
      );

      expect(queryByText('Bronze Trophy')).toBeFalsy();
    });

    it('revealed state: shows reward badge text when reward is set', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} reward="Golden Badge" onOpen={mockOnOpen} />,
      );

      expect(getByText('Golden Badge')).toBeTruthy();
    });

    it('revealed state: dimmed gift visible when reward is set', async () => {
      const { root } = await render(
        <SecretBoxDisplay unopened={2} isOpening={false} reward="Silver Medal" onOpen={mockOnOpen} />,
      );

      expect(root).toBeTruthy();
      expect(root?.children.length).toBeGreaterThan(0);
    });

    it('does not show ActivityIndicator when isOpening === false', async () => {
      const { queryByLabelText } = await render(
        <SecretBoxDisplay unopened={4} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(queryByLabelText('Opening...')).toBeFalsy();
    });
  });

  describe('onOpen press handler', () => {
    it('calls onOpen when box is pressed and enabled', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);

      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });

    it('does NOT call onOpen when box is disabled (unopened === 0)', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);

      expect(mockOnOpen).not.toHaveBeenCalled();
    });

    it('does NOT call onOpen when box is disabled (isOpening === true)', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={3} isOpening={true} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);

      expect(mockOnOpen).not.toHaveBeenCalled();
    });

    it('calls onOpen multiple times on multiple presses (in idle state)', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={10} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);
      await fireEvent.press(button);
      await fireEvent.press(button);

      expect(mockOnOpen).toHaveBeenCalledTimes(3);
    });

    it('calls onOpen when pressing box in revealed state (unopened > 0)', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward="Test Reward" onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);

      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });
  });

  describe('accessibility', () => {
    it('button has correct accessibility role', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('button has accessibility label', async () => {
      const { getByLabelText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByLabelText('Tap to open a gift')).toBeTruthy();
    });

    it('disabled state is reflected in accessibilityState', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  describe('prop changes', () => {
    it('updates subtitle when unopened changes from > 0 to 0 (empty state)', async () => {
      const { rerender, getByText, queryByText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('Tap to open a gift')).toBeTruthy();

      await rerender(
        <SecretBoxDisplay unopened={0} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(queryByText('Tap to open a gift')).toBeFalsy();
      expect(getByText('No boxes left')).toBeTruthy();
    });

    it('updates count when unopened changes', async () => {
      const { rerender, getByText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('05')).toBeTruthy();

      await rerender(
        <SecretBoxDisplay unopened={9} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByText('09')).toBeTruthy();
    });

    it('shows/hides ActivityIndicator when isOpening changes', async () => {
      const { rerender, getByLabelText, queryByLabelText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(queryByLabelText('Opening...')).toBeFalsy();

      await rerender(
        <SecretBoxDisplay unopened={3} isOpening={true} reward={null} onOpen={mockOnOpen} />,
      );

      expect(getByLabelText('Opening...')).toBeTruthy();
    });

    it('shows reward badge when reward changes from null to a value', async () => {
      const { rerender, queryByText, getByText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(queryByText('Test Badge')).toBeFalsy();

      await rerender(
        <SecretBoxDisplay unopened={3} isOpening={false} reward="Test Badge" onOpen={mockOnOpen} />,
      );

      expect(getByText('Test Badge')).toBeTruthy();
    });

    it('hides reward badge when reward changes from a value to null', async () => {
      const { rerender, getByText, queryByText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} reward="My Badge" onOpen={mockOnOpen} />,
      );

      expect(getByText('My Badge')).toBeTruthy();

      await rerender(
        <SecretBoxDisplay unopened={3} isOpening={false} reward={null} onOpen={mockOnOpen} />,
      );

      expect(queryByText('My Badge')).toBeFalsy();
    });
  });
});
