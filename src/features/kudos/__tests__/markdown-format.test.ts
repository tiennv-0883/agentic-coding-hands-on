/**
 * Unit tests for markdown-format.ts functions.
 * Tests all format apply* functions with selection wrapping and placeholder insertion.
 */

import {
  applyBold,
  applyItalic,
  applyStrike,
  applyQuote,
  applyNumberedList,
  applyLink,
  EditorSelection,
} from '../markdown-format';

describe('markdown-format', () => {
  describe('applyBold', () => {
    it('should wrap selected text with ** markers', () => {
      const state: EditorSelection = {
        text: 'hello world',
        selectionStart: 0,
        selectionEnd: 5, // "hello"
      };
      const result = applyBold(state);
      expect(result.text).toBe('**hello** world');
      expect(result.selection.start).toBe(2); // After **
      expect(result.selection.end).toBe(7); // After hello (2 + 5)
    });

    it('should insert placeholder when no selection', () => {
      const state: EditorSelection = {
        text: '',
        selectionStart: 0,
        selectionEnd: 0,
      };
      const result = applyBold(state);
      expect(result.text).toBe('**bold text**');
      expect(result.selection.start).toBe(2);
      expect(result.selection.end).toBe(11); // 2 + "bold text".length
    });

    it('should wrap partial selection in middle of text', () => {
      const state: EditorSelection = {
        text: 'hello world test',
        selectionStart: 6,
        selectionEnd: 11, // "world"
      };
      const result = applyBold(state);
      expect(result.text).toBe('hello **world** test');
      expect(result.selection.start).toBe(8); // 6 + 2 ("**".length)
      expect(result.selection.end).toBe(13); // 8 + 5 ("world".length)
    });

    it('should wrap at end of text', () => {
      const state: EditorSelection = {
        text: 'hello world',
        selectionStart: 6,
        selectionEnd: 11, // "world"
      };
      const result = applyBold(state);
      expect(result.text).toBe('hello **world**');
      expect(result.selection.start).toBe(8);
      expect(result.selection.end).toBe(13);
    });
  });

  describe('applyItalic', () => {
    it('should wrap selected text with *italic* markers', () => {
      const state: EditorSelection = {
        text: 'hello world',
        selectionStart: 0,
        selectionEnd: 5,
      };
      const result = applyItalic(state);
      expect(result.text).toBe('*hello* world');
      expect(result.selection.start).toBe(1);
      expect(result.selection.end).toBe(6);
    });

    it('should insert italic placeholder when no selection', () => {
      const state: EditorSelection = {
        text: 'some text',
        selectionStart: 5,
        selectionEnd: 5,
      };
      const result = applyItalic(state);
      expect(result.text).toBe('some *italic text*text');
      expect(result.selection.start).toBe(6);
      expect(result.selection.end).toBe(17);
    });
  });

  describe('applyStrike', () => {
    it('should wrap selected text with ~~strikethrough~~ markers', () => {
      const state: EditorSelection = {
        text: 'old content',
        selectionStart: 0,
        selectionEnd: 3, // "old"
      };
      const result = applyStrike(state);
      expect(result.text).toBe('~~old~~ content');
      expect(result.selection.start).toBe(2);
      expect(result.selection.end).toBe(5);
    });

    it('should insert strikethrough placeholder when no selection', () => {
      const state: EditorSelection = {
        text: '',
        selectionStart: 0,
        selectionEnd: 0,
      };
      const result = applyStrike(state);
      expect(result.text).toBe('~~strikethrough text~~');
      expect(result.selection.start).toBe(2);
      expect(result.selection.end).toBe(20);
    });
  });

  describe('applyQuote', () => {
    it('should prefix selected line(s) with > ', () => {
      const state: EditorSelection = {
        text: 'first line\nsecond line\nthird line',
        selectionStart: 0,
        selectionEnd: 22, // "first line\nsecond line"
      };
      const result = applyQuote(state);
      expect(result.text).toBe('> first line\n> second line\nthird line');
      expect(result.selection.start).toBe(0);
      // Selected text "first line\nsecond line" becomes "> first line\n> second line" (26 chars)
      expect(result.selection.end).toBe(26);
    });

    it('should quote current line when no selection', () => {
      const state: EditorSelection = {
        text: 'first line\nsome content',
        selectionStart: 15, // inside "some content"
        selectionEnd: 15,
      };
      const result = applyQuote(state);
      expect(result.text).toBe('first line\n> some content');
      // lineStart=11, linePrefix="2", line="some content" (12 chars)
      expect(result.selection.start).toBe(25); // 11 + 2 + 12
      expect(result.selection.end).toBe(25);
    });

    it('should use placeholder when no selection and at start of empty text', () => {
      const state: EditorSelection = {
        text: '',
        selectionStart: 0,
        selectionEnd: 0,
      };
      const result = applyQuote(state);
      expect(result.text).toBe('> quoted text');
      // lineStart=0, linePrefix.length=2, line.length=11
      expect(result.selection.start).toBe(13); // 0 + 2 + 11
      expect(result.selection.end).toBe(13);
    });

    it('should quote multiline selection preserving line structure', () => {
      const state: EditorSelection = {
        text: 'line 1\nline 2\nline 3',
        selectionStart: 0,
        selectionEnd: 13, // "line 1\nline 2"
      };
      const result = applyQuote(state);
      expect(result.text).toBe('> line 1\n> line 2\nline 3');
      // Selection spans from start to end of quoted part
      expect(result.selection.start).toBe(0);
      expect(result.selection.end).toBe(17); // "> line 1\n> line 2".length
    });
  });

  describe('applyNumberedList', () => {
    it('should prefix selected line(s) with 1. ', () => {
      const state: EditorSelection = {
        text: 'first item\nsecond item',
        selectionStart: 0,
        selectionEnd: 10, // "first item"
      };
      const result = applyNumberedList(state);
      expect(result.text).toBe('1. first item\nsecond item');
      expect(result.selection.start).toBe(0);
      expect(result.selection.end).toBe(13); // "1. first item".length
    });

    it('should use placeholder when no selection (quotes current line)', () => {
      const state: EditorSelection = {
        text: 'existing text',
        selectionStart: 7,
        selectionEnd: 7,
      };
      const result = applyNumberedList(state);
      // lineStart=0, linePrefix="1. ", line="existing text"
      expect(result.text).toBe('1. existing text');
      expect(result.selection.start).toBe(16); // 0 + 3 + 13
      expect(result.selection.end).toBe(16);
    });

    it('should prefix multiple lines', () => {
      const state: EditorSelection = {
        text: 'item a\nitem b\nitem c',
        selectionStart: 0,
        selectionEnd: 13, // "item a\nitem b"
      };
      const result = applyNumberedList(state);
      expect(result.text).toBe('1. item a\n1. item b\nitem c');
      expect(result.selection.start).toBe(0);
      expect(result.selection.end).toBe(19); // "1. item a\n1. item b".length
    });
  });

  describe('applyLink', () => {
    it('should wrap selected text as [text](url)', () => {
      const state: EditorSelection = {
        text: 'click here for more',
        selectionStart: 6,
        selectionEnd: 10, // "here"
      };
      const result = applyLink(state, 'https://example.com');
      expect(result.text).toBe('click [here](https://example.com) for more');
      // selectionStart + "[here](https://example.com)".length
      expect(result.selection.start).toBe(33);
      expect(result.selection.end).toBe(33);
    });

    it('should insert link placeholder when no selection', () => {
      const state: EditorSelection = {
        text: 'some content',
        selectionStart: 5,
        selectionEnd: 5,
      };
      const result = applyLink(state, 'https://example.com');
      expect(result.text).toBe('some [link text](https://example.com)content');
      // selectionStart + "[link text](https://example.com)".length
      expect(result.selection.start).toBe(37);
      expect(result.selection.end).toBe(37);
    });

    it('should handle URLs with special characters', () => {
      const state: EditorSelection = {
        text: 'link',
        selectionStart: 0,
        selectionEnd: 4,
      };
      const result = applyLink(state, 'https://example.com?foo=bar&baz=qux#anchor');
      expect(result.text).toBe('[link](https://example.com?foo=bar&baz=qux#anchor)');
      // 0 + "[link](https://example.com?foo=bar&baz=qux#anchor)".length
      expect(result.selection.start).toBe(50);
    });

    it('should work at start of text', () => {
      const state: EditorSelection = {
        text: 'content here',
        selectionStart: 0,
        selectionEnd: 7, // "content"
      };
      const result = applyLink(state, 'https://test.com');
      expect(result.text).toBe('[content](https://test.com) here');
      // 0 + "[content](https://test.com)".length
      expect(result.selection.start).toBe(27);
    });

    it('should work at end of text', () => {
      const state: EditorSelection = {
        text: 'read more',
        selectionStart: 5,
        selectionEnd: 9, // "more"
      };
      const result = applyLink(state, 'https://example.com');
      expect(result.text).toBe('read [more](https://example.com)');
      // 5 + "[more](https://example.com)".length
      expect(result.selection.start).toBe(32);
    });
  });

  describe('integration: formatting combinations', () => {
    it('should allow bold then italic on nested content', () => {
      const state: EditorSelection = {
        text: 'hello world',
        selectionStart: 0,
        selectionEnd: 5,
      };
      const step1 = applyBold(state);
      expect(step1.text).toBe('**hello** world');

      // Apply italic to the result (selecting "**hello**")
      const step2State: EditorSelection = {
        text: step1.text,
        selectionStart: 0,
        selectionEnd: 9,
      };
      const step2 = applyItalic(step2State);
      expect(step2.text).toContain('***hello***'); // Bold + italic
    });

    it('should handle link with markdown content', () => {
      const state: EditorSelection = {
        text: 'Visit our **site**',
        selectionStart: 10,
        selectionEnd: 18, // "**site**" (inclusive)
      };
      const result = applyLink(state, 'https://example.com');
      // Wrapping "**site**" as [**site**]
      expect(result.text).toBe('Visit our [**site**](https://example.com)');
    });
  });

  describe('edge cases and boundary conditions', () => {
    it('should handle zero-length text', () => {
      const state: EditorSelection = {
        text: '',
        selectionStart: 0,
        selectionEnd: 0,
      };
      const result = applyBold(state);
      expect(result.text).toBe('**bold text**');
      expect(result.selection.start).toBe(2);
    });

    it('should handle very long selection', () => {
      const longText = 'word '.repeat(100);
      const state: EditorSelection = {
        text: longText,
        selectionStart: 0,
        selectionEnd: longText.length,
      };
      const result = applyBold(state);
      expect(result.text).toBe(`**${longText}**`);
      expect(result.selection.end - result.selection.start).toBe(longText.length);
    });

    it('should handle single character selection', () => {
      const state: EditorSelection = {
        text: 'abc',
        selectionStart: 1,
        selectionEnd: 2, // "b"
      };
      const result = applyBold(state);
      expect(result.text).toBe('a**b**c');
      expect(result.selection.start).toBe(3);
      expect(result.selection.end).toBe(4);
    });

    it('should preserve text before and after selection in quote', () => {
      const state: EditorSelection = {
        text: 'prefix\nmiddle\nsuffix',
        selectionStart: 7,
        selectionEnd: 13, // "middle"
      };
      const result = applyQuote(state);
      expect(result.text).toBe('prefix\n> middle\nsuffix');
    });

    it('should handle consecutive newlines', () => {
      const state: EditorSelection = {
        text: 'line1\n\n\nline2',
        selectionStart: 0,
        selectionEnd: 5, // "line1"
      };
      const result = applyQuote(state);
      expect(result.text).toBe('> line1\n\n\nline2');
    });

    it('should handle text with only whitespace in selection', () => {
      const state: EditorSelection = {
        text: 'before   after',
        selectionStart: 6,
        selectionEnd: 9, // "   " (spaces)
      };
      const result = applyBold(state);
      expect(result.text).toBe('before**   **after');
    });
  });
});
