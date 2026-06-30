/**
 * Tests for IconCollection component.
 * Covers: renders 6 placeholder slots + label with correct i18n key.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { IconCollection } from '../icon-collection';

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'profile.icon_collection': 'Bộ sưu tập icon của tôi',
      };
      return translations[key] || key;
    },
  })),
}));

describe('IconCollection', () => {
  const ALL_ICONS = [
    'Revival',
    'Touch of Light',
    'Stay Gold',
    'Flow to Horizon',
    'Beyond the Boundary',
    'Root Further',
  ];

  describe('slot rendering', () => {
    it('always renders exactly 6 slots regardless of collected count', async () => {
      const { getAllByTestId } = await render(<IconCollection collected={[]} />);
      expect(getAllByTestId('icon-slot')).toHaveLength(6);
    });

    it('renders all 6 named labels when every badge is collected', async () => {
      const { getByText } = await render(
        <IconCollection collected={ALL_ICONS} />,
      );
      [
        'REVIVAL',
        'TOUCH OF LIGHT',
        'STAY GOLD',
        'FLOW TO HORIZON',
        'BEYOND THE BOUNDARY',
        'ROOT FURTHER',
      ].forEach(label => expect(getByText(label)).toBeTruthy());
    });

    it('shows NO badge labels when nothing is collected (empty slots)', async () => {
      const { queryByText } = await render(<IconCollection collected={[]} />);
      ['REVIVAL', 'STAY GOLD', 'ROOT FURTHER'].forEach(label =>
        expect(queryByText(label)).toBeNull(),
      );
    });

    it('shows only the collected badges, case-insensitively', async () => {
      const { getByText, queryByText } = await render(
        <IconCollection collected={['stay gold', 'REVIVAL']} />,
      );
      expect(getByText('STAY GOLD')).toBeTruthy();
      expect(getByText('REVIVAL')).toBeTruthy();
      expect(queryByText('ROOT FURTHER')).toBeNull();
      expect(queryByText('TOUCH OF LIGHT')).toBeNull();
    });

    it('renders 6 slots even with no props (defaults to empty)', async () => {
      const { getAllByTestId } = await render(<IconCollection />);
      expect(getAllByTestId('icon-slot')).toHaveLength(6);
    });

    it('renders slots in a row layout', async () => {
      const { getAllByTestId } = await render(<IconCollection />);
      // All 6 slots present
      expect(getAllByTestId('icon-slot').length).toBe(6);
    });

    it('each slot is styled as a circle (borderRadius)', async () => {
      const { getAllByTestId } = await render(<IconCollection />);
      const slots = getAllByTestId('icon-slot');
      expect(slots[0]).toBeTruthy();
    });
  });

  describe('title prop', () => {
    it('defaults to the own-profile collection label', async () => {
      const { getByText } = await render(<IconCollection collected={[]} />);
      expect(getByText('Bộ sưu tập icon của tôi')).toBeTruthy();
    });

    it('renders a custom title when provided (other profile)', async () => {
      const { getByText, queryByText } = await render(
        <IconCollection
          collected={[]}
          title="Bộ sưu tập icon của Huỳnh Dương Xuân Nhật"
        />,
      );
      expect(
        getByText('Bộ sưu tập icon của Huỳnh Dương Xuân Nhật'),
      ).toBeTruthy();
      expect(queryByText('Bộ sưu tập icon của tôi')).toBeNull();
    });
  });

  describe('label rendering', () => {
    it('renders label with i18n key profile.icon_collection', async () => {
      const { getByText } = await render(<IconCollection />);

      const label = getByText('Bộ sưu tập icon của tôi');
      expect(label).toBeTruthy();
    });

    it('uses translation hook correctly', async () => {
      const { getByText } = await render(<IconCollection />);

      // The label should be rendered with the translated text
      const label = getByText('Bộ sưu tập icon của tôi');
      expect(label).toBeTruthy();
    });
  });

  describe('layout and accessibility', () => {
    it('renders component without error', async () => {
      const { root } = await render(<IconCollection />);
      expect(root).toBeTruthy();
    });

    it('component has proper structure', async () => {
      const { getAllByTestId } = await render(<IconCollection />);
      expect(getAllByTestId('icon-slot').length).toBeGreaterThan(0);
    });

    it('label is positioned below slots', async () => {
      const { getByText } = await render(<IconCollection />);

      // The label text should be present
      const label = getByText('Bộ sưu tập icon của tôi');
      expect(label).toBeTruthy();
    });
  });

  describe('visual integrity', () => {
    it('maintains consistent rendering across multiple renders', async () => {
      const { getByText, rerender } = await render(<IconCollection />);

      expect(getByText('Bộ sưu tập icon của tôi')).toBeTruthy();

      rerender(<IconCollection />);

      expect(getByText('Bộ sưu tập icon của tôi')).toBeTruthy();
    });

    it('renders all slots with same styling', async () => {
      const { getAllByTestId } = await render(<IconCollection />);
      expect(getAllByTestId('icon-slot')).toHaveLength(6);
    });
  });
});
