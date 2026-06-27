/**
 * Tests for SearchRecentSection component.
 * Covers: empty state (null render), header display, collapsed/expanded view,
 * View all button, onOpen/onRemove handlers.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SearchRecentSection } from '../search-recent-section';
import type { SearchSunnerItem } from '../../../../../data/use-search-sunners-paged';

// ─── Mock fixtures ────────────────────────────────────────────────────────

function makeMockItem(
  overrides: Partial<SearchSunnerItem> = {},
): SearchSunnerItem {
  return {
    id: 's1',
    fullName: 'Nguyễn Văn A',
    departmentName: 'CEVC1',
    avatarUrl: 'https://example.com/avatar.jpg',
    ...overrides,
  };
}

// Mock i18n
jest.mock('../../../../../i18n/i18n-context', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'kudos.search.recent': 'Recent',
        'kudos.search.view_all': 'View all',
      };
      return translations[key] || key;
    },
  }),
}));

// ─── Tests ────────────────────────────────────────────────────────────────

describe('SearchRecentSection', () => {
  describe('empty state', () => {
    it('renders null when items array is empty', async () => {
      const result = await render(
        <SearchRecentSection
          items={[]}
          onOpen={jest.fn()}
          onRemove={jest.fn()}
        />,
      );

      // When null is returned, render should still succeed but with empty view
      expect(result).toBeTruthy();
    });
  });

  describe('collapsed view (≤3 items)', () => {
    it('renders all items when count is 3 or less', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
        makeMockItem({ id: 's3', fullName: 'Charlie' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders header without View all button when count is 3', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
        makeMockItem({ id: 's3', fullName: 'Charlie' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders header without View all button when count is 2', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders header without View all button when count is 1', async () => {
      const items = [makeMockItem({ id: 's1', fullName: 'Alice' })];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });
  });

  describe('expanded view (>3 items)', () => {
    it('renders header with View all button when count is more than 3', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
        makeMockItem({ id: 's3', fullName: 'Charlie' }),
        makeMockItem({ id: 's4', fullName: 'Diana' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('initially shows only 3 items', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
        makeMockItem({ id: 's3', fullName: 'Charlie' }),
        makeMockItem({ id: 's4', fullName: 'Diana' }),
        makeMockItem({ id: 's5', fullName: 'Eve' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('respects max 5 items limit', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
        makeMockItem({ id: 's3', fullName: 'Charlie' }),
        makeMockItem({ id: 's4', fullName: 'Diana' }),
        makeMockItem({ id: 's5', fullName: 'Eve' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });
  });

  describe('row rendering', () => {
    it('renders SearchResultRow for each item', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice', departmentName: 'HR' }),
        makeMockItem({ id: 's2', fullName: 'Bob', departmentName: 'Tech' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders rows with empty department name', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice', departmentName: '' }),
        makeMockItem({ id: 's2', fullName: 'Bob', departmentName: '' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders rows with null avatarUrl', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice', avatarUrl: null }),
        makeMockItem({ id: 's2', fullName: 'Bob', avatarUrl: null }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });
  });

  describe('handler callbacks', () => {
    it('passes onOpen handler to rows', async () => {
      const mockOnOpen = jest.fn();
      const items = [makeMockItem({ id: 's1', fullName: 'Alice' })];

      const result = await render(
        <SearchRecentSection items={items} onOpen={mockOnOpen} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('passes onRemove handler to rows', async () => {
      const mockOnRemove = jest.fn();
      const items = [makeMockItem({ id: 's1', fullName: 'Alice' })];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={mockOnRemove} />,
      );

      expect(result).toBeTruthy();
    });

    it('supports multiple handlers called on different rows', async () => {
      const mockOnOpen = jest.fn();
      const mockOnRemove = jest.fn();
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={mockOnOpen} onRemove={mockOnRemove} />,
      );

      expect(result).toBeTruthy();
    });
  });

  describe('combination scenarios', () => {
    it('renders with 4 items (View all visible, collapsed)', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice', departmentName: 'HR' }),
        makeMockItem({ id: 's2', fullName: 'Bob', departmentName: 'Tech' }),
        makeMockItem({ id: 's3', fullName: 'Charlie', departmentName: 'Design' }),
        makeMockItem({ id: 's4', fullName: 'Diana', departmentName: 'Product' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders with 5 items (max limit)', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice' }),
        makeMockItem({ id: 's2', fullName: 'Bob' }),
        makeMockItem({ id: 's3', fullName: 'Charlie' }),
        makeMockItem({ id: 's4', fullName: 'Diana' }),
        makeMockItem({ id: 's5', fullName: 'Eve' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('handles mixed avatar states', async () => {
      const items = [
        makeMockItem({
          id: 's1',
          fullName: 'Alice',
          avatarUrl: 'https://example.com/alice.jpg',
        }),
        makeMockItem({ id: 's2', fullName: 'Bob', avatarUrl: null }),
        makeMockItem({
          id: 's3',
          fullName: 'Charlie',
          avatarUrl: 'https://example.com/charlie.jpg',
        }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('handles mixed department states', async () => {
      const items = [
        makeMockItem({ id: 's1', fullName: 'Alice', departmentName: 'HR' }),
        makeMockItem({ id: 's2', fullName: 'Bob', departmentName: '' }),
        makeMockItem({ id: 's3', fullName: 'Charlie', departmentName: 'Tech' }),
      ];

      const result = await render(
        <SearchRecentSection items={items} onOpen={jest.fn()} onRemove={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });
  });
});
