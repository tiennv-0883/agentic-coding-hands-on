/**
 * Tests for HeroTierRow component.
 * Covers: renders label pill, threshold text, and description text correctly.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { HeroTierRow } from '../../components/hero-tier-row';

describe('HeroTierRow', () => {
  it('renders label pill with label text', async () => {
    const { getByText } = await render(
      <HeroTierRow
        label="Rising Hero"
        threshold="Có 5-9 người gửi Kudos"
        description="Nhận được Kudos từ 5-9 người khác nhau"
      />,
    );
    expect(getByText('Rising Hero')).toBeTruthy();
  });

  it('renders threshold text', async () => {
    const thresholdText = 'Có 5-9 người gửi Kudos cho bạn';
    const { getByText } = await render(
      <HeroTierRow
        label="Rising Hero"
        threshold={thresholdText}
        description="Mô tả"
      />,
    );
    expect(getByText(thresholdText)).toBeTruthy();
  });

  it('renders description text', async () => {
    const descText = 'Bạn là một Rising Hero!';
    const { getByText } = await render(
      <HeroTierRow
        label="Super Hero"
        threshold="Có 10–20 người gửi Kudos"
        description={descText}
      />,
    );
    expect(getByText(descText)).toBeTruthy();
  });

  it('renders New Hero tier correctly', async () => {
    const { getByText } = await render(
      <HeroTierRow
        label="New Hero"
        threshold="Có 1-4 người gửi Kudos cho bạn"
        description="Bạn vừa bắt đầu hành trình"
      />,
    );
    expect(getByText('New Hero')).toBeTruthy();
    expect(getByText('Có 1-4 người gửi Kudos cho bạn')).toBeTruthy();
  });

  it('renders Legend Hero tier correctly', async () => {
    const { getByText } = await render(
      <HeroTierRow
        label="Legend Hero"
        threshold="Có hơn 20 người gửi Kudos cho bạn"
        description="Bạn là một huyền thoại"
      />,
    );
    expect(getByText('Legend Hero')).toBeTruthy();
    expect(getByText('Có hơn 20 người gửi Kudos cho bạn')).toBeTruthy();
  });

  it('renders all tier props without crashing', async () => {
    const { getByText } = await render(
      <HeroTierRow
        label="Super Hero"
        threshold="10–20 people sent you Kudos"
        description="You are amazing!"
      />,
    );
    expect(getByText('Super Hero')).toBeTruthy();
    expect(getByText('10–20 people sent you Kudos')).toBeTruthy();
    expect(getByText('You are amazing!')).toBeTruthy();
  });
});
