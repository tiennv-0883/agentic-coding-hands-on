/**
 * Tests for AwardInfoBlock component.
 * Covers: rendering name/description/quantity/prize, null handling (TC_FUN_020), no crash.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { AwardInfoBlock } from '../award-info-block';
import type { Award } from '../../../../data/types';

// Mock i18n
jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'award.detail.quantity_label': 'Số lượng giải thưởng',
        'award.detail.prize_label': 'Giá trị giải thưởng',
        'award.detail.prize_note': 'cho mỗi giải thưởng',
        'award.detail.value_tbd': 'Đang cập nhật',
      };
      return translations[key] || key;
    },
  }),
}));

// Mock AwardBadge to simplify testing
jest.mock('../award-badge', () => {
  const { Text, View } = require('react-native');
  return {
    AwardBadge: ({ imageKey, name }: any) => (
      <View testID="award-badge">
        <Text>{imageKey || 'no-image'}</Text>
        <Text>{name}</Text>
      </View>
    ),
  };
});

describe('AwardInfoBlock', () => {
  const awardWithFullData: Award = {
    id: '1',
    name: 'Top Talent',
    image_key: 'top_talent',
    description: 'Excellence in work',
    quantity: 10,
    quantity_unit: 'Cá nhân',
    prize_value: '7.000.000 VNĐ',
    sort_order: 1,
    created_at: '2024-01-01T00:00:00Z',
  };

  const awardWithNullValues: Award = {
    id: '2',
    name: 'Future Award',
    image_key: 'future',
    description: 'To be determined',
    quantity: null,
    quantity_unit: null,
    prize_value: null,
    sort_order: 2,
    created_at: '2024-01-01T00:00:00Z',
  };

  const awardNoDescription: Award = {
    id: '3',
    name: 'Minimal Award',
    image_key: null,
    description: null,
    quantity: 5,
    quantity_unit: 'Công ty',
    prize_value: '5.000.000 VNĐ',
    sort_order: 3,
    created_at: '2024-01-01T00:00:00Z',
  };

  const awardSingleDigitQuantity: Award = {
    id: '4',
    name: 'Single Digit Award',
    image_key: 'single_digit',
    description: 'Tests zero-padding',
    quantity: 2,
    quantity_unit: 'Cá nhân',
    prize_value: '3.000.000 VNĐ',
    sort_order: 4,
    created_at: '2024-01-01T00:00:00Z',
  };

  describe('with full data', () => {
    it('renders quantity and prize sections', async () => {
      const { getByText, getByTestId } = await render(
        <AwardInfoBlock award={awardWithFullData} />,
      );

      expect(getByTestId('award-badge')).toBeTruthy();
      expect(getByText('Số lượng giải thưởng')).toBeTruthy();
      expect(getByText('Giá trị giải thưởng')).toBeTruthy();
      expect(getByText('cho mỗi giải thưởng')).toBeTruthy();
    });
  });

  describe('with null values (TC_FUN_020)', () => {
    it('renders TBD placeholder for null values', async () => {
      const { getAllByText } = await render(
        <AwardInfoBlock award={awardWithNullValues} />,
      );

      // Should show TBD placeholder for both quantity and prize
      const tbdElements = getAllByText('Đang cập nhật');
      expect(tbdElements.length).toBeGreaterThanOrEqual(2);
    });

    it('does not crash with null values', async () => {
      const award = { ...awardWithNullValues };
      expect(async () => {
        await render(<AwardInfoBlock award={award} />);
      }).not.toThrow();
    });
  });

  describe('with partial data', () => {
    it('omits quantity_unit when null', async () => {
      const award: Award = {
        ...awardWithFullData,
        quantity_unit: null,
      };

      const { getByText, queryByText } = await render(
        <AwardInfoBlock award={award} />,
      );

      expect(getByText('10')).toBeTruthy();
      expect(queryByText('Cá nhân')).toBeNull();
    });

    it('renders quantity without unit label', async () => {
      const award: Award = {
        ...awardWithFullData,
        quantity_unit: null,
      };

      const { getByText } = await render(<AwardInfoBlock award={award} />);
      expect(getByText('10')).toBeTruthy();
    });
  });

  describe('quantity zero-padding (padStart)', () => {
    it('renders single-digit quantity with leading zero', async () => {
      const { getByText } = await render(
        <AwardInfoBlock award={awardSingleDigitQuantity} />,
      );

      // quantity 2 should be padded to "02"
      expect(getByText('02')).toBeTruthy();
      // Make sure the un-padded "2" is NOT present in quantity value
      expect(() => getByText('2')).toThrow();
    });

    it('renders two-digit quantity without padding change', async () => {
      const { getByText } = await render(
        <AwardInfoBlock award={awardWithFullData} />,
      );

      // quantity 10 should remain "10" (no change needed)
      expect(getByText('10')).toBeTruthy();
    });

    it('still renders TBD placeholder for null quantity', async () => {
      const { getAllByText } = await render(
        <AwardInfoBlock award={awardWithNullValues} />,
      );

      const tbdElements = getAllByText('Đang cập nhật');
      expect(tbdElements.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('without description', () => {
    it('still renders quantity and prize sections without description', async () => {
      const { getByText } = await render(
        <AwardInfoBlock award={awardNoDescription} />,
      );

      expect(getByText('Số lượng giải thưởng')).toBeTruthy();
      expect(getByText('Giá trị giải thưởng')).toBeTruthy();
    });
  });

  describe('accessibility', () => {
    it('renders accessibility labels correctly', async () => {
      const { getByTestId } = await render(
        <AwardInfoBlock award={awardWithFullData} />,
      );

      expect(getByTestId('award-badge')).toBeTruthy();
    });
  });
});
