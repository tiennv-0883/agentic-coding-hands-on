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

    it('renders subtitle when unopened > 0 (idle state)', async () => {
      const { getByText } = await render(
        <SecretBoxDisplay unopened={3} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(getByText('Tap to open a gift')).toBeTruthy();
    });

    it('renders empty subtitle when unopened === 0 (empty state)', async () => {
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

  describe('idle and opening states', () => {
    it('idle state: shows gift when isOpening false', async () => {
      const { root } = await render(
        <SecretBoxDisplay unopened={4} isOpening={false} onOpen={mockOnOpen} />,
      );

      expect(root).toBeTruthy();
      expect(root?.children.length).toBeGreaterThan(0);
    });

    it('opening state: shows ActivityIndicator when isOpening === true', async () => {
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
  });

  describe('box video', () => {
    // Videos are accessibility-hidden, so queries must opt into hidden elements.
    const opts = { includeHiddenElements: true } as const;

    it('plays the idle loop (not paused) when active and not opening', async () => {
      const { getByTestId } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );
      const idle = getByTestId('box-video-idle', opts);
      expect(idle.props.paused).toBe(false);
      expect(idle.props.repeat).toBe(true); // idle loops
    });

    it('pauses the idle loop when active === false (screen unfocused)', async () => {
      const { getByTestId } = await render(
        <SecretBoxDisplay
          unopened={5}
          isOpening={false}
          onOpen={mockOnOpen}
          active={false}
        />,
      );
      expect(getByTestId('box-video-idle', opts).props.paused).toBe(true);
    });

    it('renders both stacked videos with the same fill style (same size)', async () => {
      const { getByTestId } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );
      expect(getByTestId('box-video-idle', opts)).toBeTruthy();
      expect(getByTestId('box-video-open', opts)).toBeTruthy();
    });

    it('when opening: idle pauses, open plays once with progress/end handlers', async () => {
      const onOpeningEnd = jest.fn();
      const { getByTestId } = await render(
        <SecretBoxDisplay
          unopened={5}
          isOpening={true}
          onOpen={mockOnOpen}
          onOpeningEnd={onOpeningEnd}
        />,
      );
      expect(getByTestId('box-video-idle', opts).props.paused).toBe(true);
      const open = getByTestId('box-video-open', opts);
      expect(open.props.paused).toBe(false); // playing
      expect(open.props.repeat).toBe(false); // plays once
      expect(typeof open.props.onProgress).toBe('function');
      expect(typeof open.props.onEnd).toBe('function');
    });

    it('hands off at ~90% of the open clip (once), via onProgress', async () => {
      const onOpeningEnd = jest.fn();
      const { getByTestId } = await render(
        <SecretBoxDisplay
          unopened={5}
          isOpening={true}
          onOpen={mockOnOpen}
          onOpeningEnd={onOpeningEnd}
        />,
      );
      const open = getByTestId('box-video-open', opts);
      open.props.onLoad({ duration: 2 }); // 90% = 1.8s

      open.props.onProgress({ currentTime: 1.5 }); // < 90% → no handoff
      expect(onOpeningEnd).not.toHaveBeenCalled();

      open.props.onProgress({ currentTime: 1.85 }); // ≥ 90% → handoff
      expect(onOpeningEnd).toHaveBeenCalledTimes(1);

      // De-duped: further progress + onEnd do not fire again.
      open.props.onProgress({ currentTime: 1.95 });
      open.props.onEnd();
      expect(onOpeningEnd).toHaveBeenCalledTimes(1);
    });

    it('keeps the open video paused (preloaded) while idle', async () => {
      const { getByTestId } = await render(
        <SecretBoxDisplay unopened={5} isOpening={false} onOpen={mockOnOpen} />,
      );
      expect(getByTestId('box-video-open', opts).props.paused).toBe(true);
    });

    it('frozen holds the open video (last frame) even when not opening', async () => {
      const { getByTestId } = await render(
        <SecretBoxDisplay
          unopened={5}
          isOpening={false}
          frozen={true}
          onOpen={mockOnOpen}
        />,
      );
      // Open video shown (not paused-as-idle); idle loop paused underneath.
      expect(getByTestId('box-video-open', opts).props.paused).toBe(false);
      expect(getByTestId('box-video-idle', opts).props.paused).toBe(true);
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

    it('calls onOpen multiple times on multiple presses (in idle state)', async () => {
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
    it('updates subtitle when unopened changes from > 0 to 0 (empty state)', async () => {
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
