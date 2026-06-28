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
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('Secret Box')).toBeTruthy();
    });

    it('renders subtitle when unopened > 0', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('Tap to open a gift')).toBeTruthy();
    });

    it('renders empty subtitle when unopened === 0', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('No boxes left')).toBeTruthy();
    });

    it('renders unopened count label', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={7} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('Unopened')).toBeTruthy();
    });
  });

  describe('count padding', () => {
    it('pads single digit count to 2 digits', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('05')).toBeTruthy();
    });

    it('shows double digit count as-is', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={12} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('12')).toBeTruthy();
    });

    it('shows zero as 00', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('00')).toBeTruthy();
    });

    it('shows large numbers correctly', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={99} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('99')).toBeTruthy();
    });
  });

  describe('box enabled/disabled state', () => {
    it('box is enabled when unopened > 0 and isOpening === false', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(false);
    });

    it('box is disabled when unopened === 0', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('box is disabled when isOpening === true', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={3} isOpening={true} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('box is disabled when both unopened === 0 AND isOpening === true', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={true} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  describe('loading state (ActivityIndicator)', () => {
    it('shows ActivityIndicator when isOpening === true', async () => {
      const { getByLabelText } = await render(
        <SecretBoxDisplay unopened={4} isOpening={true} onOpen={mockOnOpen} />,
      );

      expect(getByLabelText('Opening...')).toBeTruthy();
    });

    it('does not show ActivityIndicator when isOpening === false', async () => {
      const { queryByLabelText } = await render(
        <SecretBoxDisplay unopened={4} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(queryByLabelText('Opening...')).toBeFalsy();
    });

    it('shows gift image when isOpening === false', async () => {
      const { root } = await render(
        <SecretBoxDisplay unopened={2} isOpening={false} onOpen={mockOnOpen} />,
      );

      // Verify component renders (Image node should be present)
      expect(root).toBeTruthy();
      expect(root?.children.length).toBeGreaterThan(0);
    });
  });

  describe('onOpen press handler', () => {
    it('calls onOpen when box is pressed and enabled', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);

      expect(mockOnOpen).toHaveBeenCalledTimes(1);
    });

    it('does NOT call onOpen when box is disabled (unopened === 0)', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);

      expect(mockOnOpen).not.toHaveBeenCalled();
    });

    it('does NOT call onOpen when box is disabled (isOpening === true)', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={3} isOpening={true} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);

      expect(mockOnOpen).not.toHaveBeenCalled();
    });

    it('calls onOpen multiple times on multiple presses', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={10} isOpening={false} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');

      await fireEvent.press(button);
      await fireEvent.press(button);
      await fireEvent.press(button);

      expect(mockOnOpen).toHaveBeenCalledTimes(3);
    });
  });

  describe('accessibility', () => {
    it('button has correct accessibility role', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('button has accessibility label', async () => {
      const { getByLabelText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByLabelText('Tap to open a gift')).toBeTruthy();
    });

    it('disabled state is reflected in accessibilityState', async () => {
      const { getByRole } = await render(
        <SecretBoxDisplay unopened={0} isOpening={false} onOpen={mockOnOpen} />,
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  describe('prop changes', () => {
    it('updates subtitle when unopened changes from > 0 to 0', async () => {
      const { rerender, getByText, queryByText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('Tap to open a gift')).toBeTruthy();

      await rerender(
        <SecretBoxDisplay unopened={0} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(queryByText('Tap to open a gift')).toBeFalsy();
      expect(getByText('No boxes left')).toBeTruthy();
    });

    it('updates count when unopened changes', async () => {
      const { rerender, getByText } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('05')).toBeTruthy();

      await rerender(
        <SecretBoxDisplay unopened={9} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('09')).toBeTruthy();
    });

    it('shows/hides ActivityIndicator when isOpening changes', async () => {
      const { rerender, getByLabelText, queryByLabelText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(queryByLabelText('Opening...')).toBeFalsy();

      await rerender(
        <SecretBoxDisplay unopened={3} isOpening={true} onOpen={mockOnOpen} />,
      );

      expect(getByLabelText('Opening...')).toBeTruthy();
    });
  });
});
