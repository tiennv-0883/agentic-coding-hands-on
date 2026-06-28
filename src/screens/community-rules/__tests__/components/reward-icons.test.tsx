/**
 * Tests for RewardIcons component.
 * Covers: renders grid with 6 reward icons, all icon names displayed,
 * REWARD_ICONS constant exports correct icon names.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { RewardIcons, REWARD_ICONS } from '../../components/reward-icons';

describe('RewardIcons', () => {
  it('exports REWARD_ICONS with 6 icon names', () => {
    expect(REWARD_ICONS).toHaveLength(6);
  });

  it('REWARD_ICONS contains expected icon names', () => {
    const expectedNames = [
      'Revival',
      'Touch of Light',
      'Stay Gold',
      'Flow to Horizon',
      'Beyond the Boundary',
      'Root Further',
    ];
    expect(REWARD_ICONS).toEqual(expectedNames);
  });

  it('renders reward icons grid with testID', async () => {
    const { getByTestId } = await render(<RewardIcons />);
    expect(getByTestId('reward-icons')).toBeTruthy();
  });

  it('renders all 6 icon names', async () => {
    const { getByText } = await render(<RewardIcons />);
    REWARD_ICONS.forEach(iconName => {
      expect(getByText(iconName)).toBeTruthy();
    });
  });

  it('renders Revival icon', async () => {
    const { getByText } = await render(<RewardIcons />);
    expect(getByText('Revival')).toBeTruthy();
  });

  it('renders Touch of Light icon', async () => {
    const { getByText } = await render(<RewardIcons />);
    expect(getByText('Touch of Light')).toBeTruthy();
  });

  it('renders Stay Gold icon', async () => {
    const { getByText } = await render(<RewardIcons />);
    expect(getByText('Stay Gold')).toBeTruthy();
  });

  it('renders Flow to Horizon icon', async () => {
    const { getByText } = await render(<RewardIcons />);
    expect(getByText('Flow to Horizon')).toBeTruthy();
  });

  it('renders Beyond the Boundary icon', async () => {
    const { getByText } = await render(<RewardIcons />);
    expect(getByText('Beyond the Boundary')).toBeTruthy();
  });

  it('renders Root Further icon', async () => {
    const { getByText } = await render(<RewardIcons />);
    expect(getByText('Root Further')).toBeTruthy();
  });

  it('renders grid with all icons without crashing', async () => {
    const { getByTestId } = await render(<RewardIcons />);
    const grid = getByTestId('reward-icons');
    expect(grid).toBeTruthy();
    // Verify grid is rendered with children
    expect(grid.children).toBeTruthy();
  });
});
