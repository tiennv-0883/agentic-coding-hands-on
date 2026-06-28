/**
 * Tests for SecretBoxReward component.
 * Covers: renders congrats text + reward name + card; shows open-another button only when remaining > 0;
 * onOpenAnother fires when button pressed; remaining count in button label.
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

  describe('rendering', () => {
    it('renders congratulations text', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Golden Badge" remaining={2} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText('Congratulations!')).toBeTruthy();
    });

    it('renders reward name in card and label (appears twice)', async () => {
      const { getAllByText } = await render(
        <SecretBoxReward reward="Silver Medal" remaining={1} onOpenAnother={mockOnOpenAnother} />,
      );

      const rewardTexts = getAllByText('Silver Medal');
      expect(rewardTexts.length).toBe(2);
    });

    it('has testID secret-box-reward', async () => {
      const { getByTestId } = await render(
        <SecretBoxReward reward="Test Reward" remaining={1} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByTestId('secret-box-reward')).toBeTruthy();
    });
  });

  describe('open-another button visibility', () => {
    it('shows button when remaining > 0', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Golden Badge" remaining={1} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText(/Open Another/)).toBeTruthy();
    });

    it('shows button when remaining > 1', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Silver Medal" remaining={5} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText(/Open Another/)).toBeTruthy();
    });

    it('hides button when remaining === 0', async () => {
      const { queryByText } = await render(
        <SecretBoxReward reward="Bronze Trophy" remaining={0} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();
    });

    it('shows remaining count in button label', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Test Reward" remaining={3} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText(/Open Another \(3\)/)).toBeTruthy();
    });

    it('shows (1) when remaining === 1', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Test Reward" remaining={1} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText(/Open Another \(1\)/)).toBeTruthy();
    });
  });

  describe('onOpenAnother callback', () => {
    it('calls onOpenAnother when button is pressed', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Golden Badge" remaining={2} onOpenAnother={mockOnOpenAnother} />,
      );

      const button = getByText(/Open Another/);
      await fireEvent.press(button);

      expect(mockOnOpenAnother).toHaveBeenCalledTimes(1);
    });

    it('does not call onOpenAnother when remaining === 0 (button not shown)', async () => {
      const { queryByText } = await render(
        <SecretBoxReward reward="Silver Medal" remaining={0} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();
      expect(mockOnOpenAnother).not.toHaveBeenCalled();
    });

    it('calls onOpenAnother multiple times on multiple presses', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Test Reward" remaining={5} onOpenAnother={mockOnOpenAnother} />,
      );

      const button = getByText(/Open Another/);
      await fireEvent.press(button);
      await fireEvent.press(button);

      expect(mockOnOpenAnother).toHaveBeenCalledTimes(2);
    });
  });

  describe('accessibility', () => {
    it('button has accessibility role when shown', async () => {
      const { getByRole } = await render(
        <SecretBoxReward reward="Test Reward" remaining={1} onOpenAnother={mockOnOpenAnother} />,
      );

      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('button has accessibility label', async () => {
      const { getByLabelText } = await render(
        <SecretBoxReward reward="Test Reward" remaining={2} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByLabelText(/Open Another/)).toBeTruthy();
    });
  });

  describe('prop changes', () => {
    it('updates reward name when prop changes', async () => {
      const { rerender, queryAllByText, getAllByText } = await render(
        <SecretBoxReward reward="First Reward" remaining={2} onOpenAnother={mockOnOpenAnother} />,
      );

      const firstRewards = getAllByText('First Reward');
      expect(firstRewards.length).toBe(2);

      await rerender(
        <SecretBoxReward reward="Second Reward" remaining={2} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(queryAllByText('First Reward').length).toBe(0);
      const secondRewards = getAllByText('Second Reward');
      expect(secondRewards.length).toBe(2);
    });

    it('shows button when remaining changes from 0 to > 0', async () => {
      const { rerender, queryByText, getByText } = await render(
        <SecretBoxReward reward="Test Reward" remaining={0} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();

      await rerender(
        <SecretBoxReward reward="Test Reward" remaining={1} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText(/Open Another \(1\)/)).toBeTruthy();
    });

    it('hides button when remaining changes from > 0 to 0', async () => {
      const { rerender, getByText, queryByText } = await render(
        <SecretBoxReward reward="Test Reward" remaining={2} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText(/Open Another \(2\)/)).toBeTruthy();

      await rerender(
        <SecretBoxReward reward="Test Reward" remaining={0} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(queryByText(/Open Another/)).toBeFalsy();
    });

    it('updates button label when remaining count changes', async () => {
      const { rerender, queryByText, getByText } = await render(
        <SecretBoxReward reward="Test Reward" remaining={3} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(getByText(/Open Another \(3\)/)).toBeTruthy();

      await rerender(
        <SecretBoxReward reward="Test Reward" remaining={1} onOpenAnother={mockOnOpenAnother} />,
      );

      expect(queryByText(/Open Another \(3\)/)).toBeFalsy();
      expect(getByText(/Open Another \(1\)/)).toBeTruthy();
    });
  });
});
