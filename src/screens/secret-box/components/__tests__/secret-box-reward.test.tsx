/**
 * Tests for SecretBoxReward component.
 * Covers: congrats text; wait-status video + prize image; onReady wiring; the
 * prize NAME in the footer (no button); the reveal box is NOT interactive
 * (opening another box is only via Back); stable prize across re-renders.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { SecretBoxReward } from '../secret-box-reward';

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'secret_box.reward_congrats': 'Congratulations!',
      };
      return translations[key] || key;
    },
  })),
}));

const opts = { includeHiddenElements: true } as const;

describe('SecretBoxReward', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders congratulations text', async () => {
      const { getByText } = await render(
        <SecretBoxReward reward="Golden Badge" />,
      );
      expect(getByText('Congratulations!')).toBeTruthy();
    });

    it('renders the wait-status video + a prize image on top', async () => {
      const { getByTestId } = await render(<SecretBoxReward reward="Stay Gold" />);
      expect(getByTestId('reward-video', opts)).toBeTruthy();
      expect(getByTestId('reward-prize', opts)).toBeTruthy();
    });

    it('wires onReady to the wait video first-frame callbacks', async () => {
      const onReady = jest.fn();
      const { getByTestId } = await render(
        <SecretBoxReward reward="Stay Gold" onReady={onReady} />,
      );
      const video = getByTestId('reward-video', opts);
      expect(video.props.onReadyForDisplay).toBe(onReady);
      expect(video.props.onLoad).toBe(onReady);
    });

    it('has testID secret-box-reward', async () => {
      const { getByTestId } = await render(<SecretBoxReward reward="Test Reward" />);
      expect(getByTestId('secret-box-reward')).toBeTruthy();
    });
  });

  describe('prize name (no button)', () => {
    it('renders the prize name in the footer (not an "open another" button)', async () => {
      const { getByTestId, queryByText } = await render(
        <SecretBoxReward reward="Stay Gold" />,
      );
      const name = getByTestId('reward-name');
      expect(typeof name.props.children).toBe('string');
      expect((name.props.children as string).length).toBeGreaterThan(0);
      expect(queryByText(/Open Another/)).toBeFalsy();
    });
  });

  describe('non-interactive reveal', () => {
    it('does not expose a button (open another is only via Back)', async () => {
      const { queryByRole } = await render(<SecretBoxReward reward="Stay Gold" />);
      expect(queryByRole('button')).toBeFalsy();
    });
  });

  describe('prize kind', () => {
    it('shows the awarded badge icon when prizeKind = badge', async () => {
      const STAY_GOLD = require('../../../../assets/profile/ic-STAY-GOLD.png');
      const { getByTestId } = await render(
        <SecretBoxReward prizeKind="badge" reward="Stay Gold" />,
      );
      expect(getByTestId('reward-prize', opts).props.source).toBe(STAY_GOLD);
    });
  });

  describe('prop changes', () => {
    it('keeps a stable prize image across re-renders (no re-roll)', async () => {
      const { rerender, getByTestId } = await render(
        <SecretBoxReward prizeKind="gift" reward={null} />,
      );
      const before = getByTestId('reward-prize', opts).props.source;

      await rerender(<SecretBoxReward prizeKind="gift" reward={null} />);

      expect(getByTestId('reward-prize', opts).props.source).toBe(before);
    });
  });
});
