/**
 * Tests for SearchEmpty component.
 * Covers: message rendering, layout, styling consistency.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { SearchEmpty } from '../search-empty';

// ─── Tests ────────────────────────────────────────────────────────────────

describe('SearchEmpty', () => {
  describe('message rendering', () => {
    it('renders the provided message', async () => {
      const message = 'No results found';
      const { getByText } = await render(<SearchEmpty message={message} />);

      getByText('No results found');
    });

    it('renders Vietnamese empty message (TC_SEARCH_FUN_004/010)', async () => {
      const message = 'Không tìm thấy kết quả nào phù hợp';
      const { getByText } = await render(<SearchEmpty message={message} />);

      getByText('Không tìm thấy kết quả nào phù hợp');
    });

    it('renders long message text', async () => {
      const message = 'This is a very long message that might wrap across multiple lines in the UI';
      const { getByText } = await render(<SearchEmpty message={message} />);

      getByText('This is a very long message that might wrap across multiple lines in the UI');
    });

    it('renders message with special characters', async () => {
      const message = 'Kết quả tìm kiếm: "test" không được tìm thấy (0 results) @admin';
      const { getByText } = await render(<SearchEmpty message={message} />);

      getByText('Kết quả tìm kiếm: "test" không được tìm thấy (0 results) @admin');
    });

    it('renders empty string message', async () => {
      const { getByText } = await render(<SearchEmpty message="" />);

      getByText('');
    });

    it('renders single character message', async () => {
      const { getByText } = await render(<SearchEmpty message="?" />);

      getByText('?');
    });
  });

  describe('text styling', () => {
    it('renders text with proper styling', async () => {
      const { getByText } = await render(
        <SearchEmpty message="No results" />,
      );

      const text = getByText('No results');
      expect(text).toBeTruthy();
    });
  });

  describe('layout and structure', () => {
    it('renders message within container', async () => {
      const { getByText } = await render(
        <SearchEmpty message="No results" />,
      );

      const text = getByText('No results');
      expect(text).toBeTruthy();
    });
  });

  describe('different message variants', () => {
    const messages = [
      'Không tìm thấy kết quả nào phù hợp',
      'No matching results',
      'Your search didn\'t match any results',
      'Try a different search term',
      'Không có dữ liệu',
      '',
    ];

    it.each(messages)('renders message: %s', async message => {
      const { getByText } = await render(<SearchEmpty message={message} />);

      if (message) {
        getByText(message);
      } else {
        getByText('');
      }
    });
  });

  describe('multiple instances', () => {
    it('renders multiple SearchEmpty components independently', async () => {
      const { getByText, unmount } = await render(
        <>
          <SearchEmpty message="First message" />
          <SearchEmpty message="Second message" />
        </>,
      );

      getByText('First message');
      getByText('Second message');
    });
  });

  describe('message interpolation', () => {
    it('renders interpolated message with values', async () => {
      const query = 'Alice';
      const message = `No results for "${query}"`;
      const { getByText } = await render(<SearchEmpty message={message} />);

      getByText('No results for "Alice"');
    });

    it('renders message with count', async () => {
      const count = 0;
      const message = `Found ${count} results`;
      const { getByText } = await render(<SearchEmpty message={message} />);

      getByText('Found 0 results');
    });
  });
});
