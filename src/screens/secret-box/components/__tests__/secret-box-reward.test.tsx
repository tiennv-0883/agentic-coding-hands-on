/**
 * Tests for SecretBoxReward component.
 * Covers: renders congrats + reward name (twice: card + label);
 * "open another" button shown only when remaining>0 and calls onOpenAnother.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SecretBoxReward } from '../secret-box-reward';

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'secret_box.reward_congrats': 'Congratulations!',
        'secret_box.open_another': 'Open Another',
      };
      return translations[key] || key;
    },
  })),
}));

describe('SecretBoxReward', () => {
  const mockOnOpenAnother = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering text content', () => {
    it('renders congratulations text', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Golden Badge"
          remaining={3}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Congratulations!')).toBeTruthy();
    });

    it('renders reward name in card (first occurrence)', async () => {
      const { getAllByText } = await render(
        <SecretBoxReward
          reward="Silver Medal"
          remaining={2}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      const rewardTexts = getAllByText('Silver Medal');
      expect(rewardTexts.length).toBeGreaterThanOrEqual(2);
    });

    it('renders reward name as label (second occurrence)', async () => {
      const { getAllByText } = await render(
        <SecretBoxReward
          reward="Bronze Trophy"
          remaining={1}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      const rewardTexts = getAllByText('Bronze Trophy');
      expect(rewardTexts.length).toBeGreaterThanOrEqual(2);
    });

    it('handles reward names with special characters', async () => {
      const { getAllByText } = await render(
        <SecretBoxReward
          reward="Khăn Root Further"
          remaining={4}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getAllByText('Khăn Root Further').length).toBeGreaterThanOrEqual(2);
    });

    it('handles long reward names', async () => {
      const longRewardName = 'A Very Long Reward Name That Should Still Display Correctly';
      const { getAllByText } = await render(
        <SecretBoxReward
          reward={longRewardName}
          remaining={5}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getAllByText(longRewardName).length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('"open another" button visibility', () => {
    it('shows "open another" button when remaining > 0', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Gold Crown"
          remaining={1}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Open Another (1)')).toBeTruthy();
    });

    it('shows button with remaining count when remaining > 0', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Diamond Ring"
          remaining={5}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Open Another (5)')).toBeTruthy();
    });

    it('does NOT show "open another" button when remaining === 0', async () => {
      const { queryByText } = await render(
        <SecretBoxReward
          reward="Last Treasure"
          remaining={0}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();
    });

    it('does NOT show "open another" button when remaining < 0', async () => {
      const { queryByText } = await render(
        <SecretBoxReward
          reward="Invalid State"
          remaining={-1}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();
    });
  });

  describe('onOpenAnother callback', () => {
    it('calls onOpenAnother when button is pressed', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Test Reward"
          remaining={2}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      const button = getByText('Open Another (2)');
      await fireEvent.press(button);

      expect(mockOnOpenAnother).toHaveBeenCalledTimes(1);
    });

    it('does not call onOpenAnother when remaining === 0', async () => {
      const { queryByRole } = await render(
        <SecretBoxReward
          reward="Solo Reward"
          remaining={0}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      // No button should exist to press
      const buttons = queryByRole('button');
      expect(buttons).toBeFalsy();

      expect(mockOnOpenAnother).not.toHaveBeenCalled();
    });

    it('calls onOpenAnother multiple times on multiple presses', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Multi-Press Reward"
          remaining={10}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      const button = getByText('Open Another (10)');

      await fireEvent.press(button);
      await fireEvent.press(button);
      await fireEvent.press(button);

      expect(mockOnOpenAnother).toHaveBeenCalledTimes(3);
    });
  });

  describe('prop changes', () => {
    it('updates reward display when reward prop changes', async () => {
      const { rerender, getAllByText, queryByText } = await render(
        <SecretBoxReward
          reward="First Reward"
          remaining={3}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getAllByText('First Reward').length).toBeGreaterThanOrEqual(2);

      await rerender(
        <SecretBoxReward
          reward="Second Reward"
          remaining={2}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(queryByText('First Reward')).toBeFalsy();
      expect(getAllByText('Second Reward').length).toBeGreaterThanOrEqual(2);
    });

    it('updates remaining count in button when remaining prop changes', async () => {
      const { rerender, getByText, queryByText } = await render(
        <SecretBoxReward
          reward="Changing Reward"
          remaining={5}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Open Another (5)')).toBeTruthy();

      await rerender(
        <SecretBoxReward
          reward="Changing Reward"
          remaining={3}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(queryByText('Open Another (5)')).toBeFalsy();
      expect(getByText('Open Another (3)')).toBeTruthy();
    });

    it('hides button when remaining changes from > 0 to 0', async () => {
      const { rerender, getByText, queryByText } = await render(
        <SecretBoxReward
          reward="Countdown Reward"
          remaining={1}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Open Another (1)')).toBeTruthy();

      await rerender(
        <SecretBoxReward
          reward="Countdown Reward"
          remaining={0}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();
    });

    it('shows button when remaining changes from 0 to > 0', async () => {
      const { rerender, getByText, queryByText } = await render(
        <SecretBoxReward
          reward="Respawned Reward"
          remaining={0}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();

      await rerender(
        <SecretBoxReward
          reward="Respawned Reward"
          remaining={2}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Open Another (2)')).toBeTruthy();
    });
  });

  describe('accessibility', () => {
    it('button has correct accessibility role when visible', async () => {
      const { getByRole } = await render(
        <SecretBoxReward
          reward="Accessible Reward"
          remaining={1}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('button has accessibility label when visible', async () => {
      const { getByLabelText } = await render(
        <SecretBoxReward
          reward="Labeled Reward"
          remaining={2}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByLabelText('Open Another')).toBeTruthy();
    });
  });

  describe('edge cases', () => {
    it('renders correctly with remaining = 1', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Last One"
          remaining={1}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Open Another (1)')).toBeTruthy();
    });

    it('renders correctly with large remaining count', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Many Boxes"
          remaining={999}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Open Another (999)')).toBeTruthy();
    });

    it('renders with empty string reward (edge case)', async () => {
      const { root } = await render(
        <SecretBoxReward
          reward=""
          remaining={1}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(root).toBeTruthy();
    });

    it('renders congrats text regardless of reward value', async () => {
      const { getByText } = await render(
        <SecretBoxReward
          reward="Anything"
          remaining={5}
          onOpenAnother={mockOnOpenAnother}
        />,
      );

      expect(getByText('Congratulations!')).toBeTruthy();
    });
  });
});
