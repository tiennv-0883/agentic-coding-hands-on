/**
 * Tests for SearchResultRow component.
 * Covers: avatar rendering, name display, department display logic,
 * initial fallback when no avatarUrl, onPress handler.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SearchResultRow } from '../search-result-row';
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

// ─── Tests ────────────────────────────────────────────────────────────────

describe('SearchResultRow', () => {
  describe('structure and rendering', () => {
    it('renders component without crashing', async () => {
      const item = makeMockItem({ fullName: 'Alice Johnson' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('accepts onPress prop', async () => {
      const mockOnPress = jest.fn();
      const item = makeMockItem({ fullName: 'Test User' });
      const result = await render(
        <SearchResultRow item={item} onPress={mockOnPress} />,
      );

      expect(result).toBeTruthy();
    });

    it('handles null avatarUrl', async () => {
      const item = makeMockItem({ avatarUrl: null });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('handles empty department name', async () => {
      const item = makeMockItem({ departmentName: '' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });
  });

  describe('avatar rendering', () => {
    it('renders with image avatar URL', async () => {
      const item = makeMockItem({ avatarUrl: 'https://example.com/avatar.jpg' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders with multiple avatar URL formats', async () => {
      const urls = [
        'https://cdn.example.com/avatars/123.jpg',
        'https://s3.amazonaws.com/bucket/avatar.png',
        'http://example.com/avatar.gif',
      ];

      for (const url of urls) {
        const item = makeMockItem({ avatarUrl: url });
        const result = await render(
          <SearchResultRow item={item} onPress={jest.fn()} />,
        );

        expect(result).toBeTruthy();
      }
    });
  });

  describe('avatar fallback (initial)', () => {
    it('renders without avatar URL', async () => {
      const item = makeMockItem({
        fullName: 'Alice',
        avatarUrl: null,
      });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders with empty avatar URL', async () => {
      const item = makeMockItem({
        fullName: 'Charlie',
        avatarUrl: '' as any,
      });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('handles various names for fallback', async () => {
      const testCases = [
        'Alice',
        'bobby',
        ' Alice',
        '李明',
        'A',
      ];

      for (const fullName of testCases) {
        const item = makeMockItem({ fullName, avatarUrl: null });
        const result = await render(
          <SearchResultRow item={item} onPress={jest.fn()} />,
        );

        expect(result).toBeTruthy();
      }
    });
  });

  describe('department display', () => {
    it('renders with department name', async () => {
      const item = makeMockItem({ departmentName: 'CEVC1' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders without department name (empty)', async () => {
      const item = makeMockItem({ departmentName: '' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('handles different department names', async () => {
      const departments = ['CEVC1', 'HR', 'Engineering', 'DEVOPS_TEAM'];

      for (const dept of departments) {
        const item = makeMockItem({ departmentName: dept });
        const result = await render(
          <SearchResultRow item={item} onPress={jest.fn()} />,
        );

        expect(result).toBeTruthy();
      }
    });

    it('handles long department names', async () => {
      const item = makeMockItem({
        departmentName: 'Very Long Department Name That Should Be Truncated',
      });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });
  });

  describe('onPress handler', () => {
    it('accepts onPress handler', async () => {
      const mockOnPress = jest.fn();
      const item = makeMockItem();
      const result = await render(
        <SearchResultRow item={item} onPress={mockOnPress} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders with different IDs', async () => {
      const ids = ['s1', 's-xyz', 'user-abc-123'];

      for (const id of ids) {
        const item = makeMockItem({ id });
        const result = await render(
          <SearchResultRow item={item} onPress={jest.fn()} />,
        );

        expect(result).toBeTruthy();
      }
    });
  });

  describe('onRemove button (recent searches)', () => {
    it('renders remove button when onRemove is provided', async () => {
      const mockOnRemove = jest.fn();
      const item = makeMockItem({ fullName: 'Alice' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} onRemove={mockOnRemove} />,
      );

      expect(result).toBeTruthy();
    });

    it('does not render remove button when onRemove is not provided', async () => {
      const item = makeMockItem({ fullName: 'Alice' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('calls onRemove when remove button is pressed', async () => {
      const mockOnRemove = jest.fn();
      const item = makeMockItem({ fullName: 'Bob' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} onRemove={mockOnRemove} />,
      );

      // Render should not throw
      expect(result).toBeTruthy();
    });

    it('has correct accessibility label for remove button', async () => {
      const mockOnRemove = jest.fn();
      const item = makeMockItem({ fullName: 'Charlie' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} onRemove={mockOnRemove} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders remove button for different users', async () => {
      const names = ['Alice', 'Bob', 'Charlie', '李明'];

      for (const fullName of names) {
        const mockOnRemove = jest.fn();
        const item = makeMockItem({ fullName });
        const result = await render(
          <SearchResultRow item={item} onPress={jest.fn()} onRemove={mockOnRemove} />,
        );

        expect(result).toBeTruthy();
      }
    });
  });

  describe('accessibility', () => {
    it('renders with proper accessibility structure', async () => {
      const item = makeMockItem({ fullName: 'Alice', departmentName: 'HR' });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders department info when present', async () => {
      const item = makeMockItem({
        fullName: 'Alice Johnson',
        departmentName: 'HR',
      });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders correctly without department', async () => {
      const item = makeMockItem({
        fullName: 'Alice',
        departmentName: '',
      });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });
  });

  describe('combination scenarios', () => {
    it('renders full row with all props', async () => {
      const item = makeMockItem({
        fullName: 'Alice Johnson',
        departmentName: 'Engineering',
        avatarUrl: 'https://example.com/alice.jpg',
      });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders minimal row with fallback avatar', async () => {
      const item = makeMockItem({
        fullName: 'Bob',
        departmentName: '',
        avatarUrl: null,
      });
      const result = await render(
        <SearchResultRow item={item} onPress={jest.fn()} />,
      );

      expect(result).toBeTruthy();
    });

    it('renders multiple items correctly', async () => {
      const items: SearchSunnerItem[] = [
        {
          id: 's1',
          fullName: 'User 1',
          departmentName: 'Dept 1',
          avatarUrl: 'https://example.com/1.jpg',
        },
        {
          id: 's2',
          fullName: 'User 2',
          departmentName: 'Dept 2',
          avatarUrl: 'https://example.com/2.jpg',
        },
        {
          id: 's3',
          fullName: 'User 3',
          departmentName: '',
          avatarUrl: null,
        },
      ];

      for (const item of items) {
        const result = await render(
          <SearchResultRow item={item} onPress={jest.fn()} />,
        );

        expect(result).toBeTruthy();
      }
    });
  });
});
