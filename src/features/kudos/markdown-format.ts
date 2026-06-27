/**
 * Pure functions for applying markdown formatting to a text editor selection.
 * Used by the toolbar in the Write Kudo message editor.
 * No side-effects — each function takes state and returns new state.
 */

export interface EditorSelection {
  /** Full text content of the editor */
  text: string;
  /** Start index of the current selection (inclusive) */
  selectionStart: number;
  /** End index of the current selection (exclusive) */
  selectionEnd: number;
}

export interface FormatResult {
  /** New full text after applying the format */
  text: string;
  /** New cursor/selection range to restore in the TextInput */
  selection: { start: number; end: number };
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function getSelection(state: EditorSelection): string {
  return state.text.slice(state.selectionStart, state.selectionEnd);
}

function hasSelection(state: EditorSelection): boolean {
  return state.selectionStart !== state.selectionEnd;
}

/** Wrap the selection (or a placeholder) with prefix/suffix inline markers. */
function wrapInline(
  state: EditorSelection,
  prefix: string,
  suffix: string,
  placeholder: string,
): FormatResult {
  const { text, selectionStart, selectionEnd } = state;
  const selected = hasSelection(state) ? getSelection(state) : placeholder;
  const before = text.slice(0, selectionStart);
  const after = text.slice(selectionEnd);
  const newText = `${before}${prefix}${selected}${suffix}${after}`;
  const start = selectionStart + prefix.length;
  const end = start + selected.length;
  return { text: newText, selection: { start, end } };
}

/**
 * Prefix every line in the selection with a string.
 * If there is no selection, prefixes the current line.
 */
function prefixLines(
  state: EditorSelection,
  linePrefix: string,
  placeholder: string,
): FormatResult {
  const { text, selectionStart, selectionEnd } = state;

  if (!hasSelection(state)) {
    // Find the start of the current line
    const lineStart = text.lastIndexOf('\n', selectionStart - 1) + 1;
    const lineEnd = text.indexOf('\n', selectionStart);
    const lineEndClamped = lineEnd === -1 ? text.length : lineEnd;
    const line = text.slice(lineStart, lineEndClamped) || placeholder;

    const newText =
      text.slice(0, lineStart) + linePrefix + line + text.slice(lineEndClamped);
    const newCursor = lineStart + linePrefix.length + line.length;
    return { text: newText, selection: { start: newCursor, end: newCursor } };
  }

  const before = text.slice(0, selectionStart);
  const selected = getSelection(state);
  const after = text.slice(selectionEnd);

  const prefixed = selected
    .split('\n')
    .map(line => linePrefix + line)
    .join('\n');

  const newText = `${before}${prefixed}${after}`;
  return {
    text: newText,
    selection: {
      start: selectionStart,
      end: selectionStart + prefixed.length,
    },
  };
}

// ─── Public format functions ──────────────────────────────────────────────────

/** Wrap selection with **bold** markers. */
export function applyBold(state: EditorSelection): FormatResult {
  return wrapInline(state, '**', '**', 'bold text');
}

/** Wrap selection with *italic* markers. */
export function applyItalic(state: EditorSelection): FormatResult {
  return wrapInline(state, '*', '*', 'italic text');
}

/** Wrap selection with ~~strikethrough~~ markers. */
export function applyStrike(state: EditorSelection): FormatResult {
  return wrapInline(state, '~~', '~~', 'strikethrough text');
}

/** Prefix each selected line with `> ` (blockquote). */
export function applyQuote(state: EditorSelection): FormatResult {
  return prefixLines(state, '> ', 'quoted text');
}

/** Prefix each selected line with `1. ` (numbered list). */
export function applyNumberedList(state: EditorSelection): FormatResult {
  return prefixLines(state, '1. ', 'list item');
}

/**
 * Wrap selection as a markdown link `[text](url)`.
 * The url parameter should come from a prompt shown to the user.
 * If no selection, uses "link text" as placeholder.
 */
export function applyLink(state: EditorSelection, url: string): FormatResult {
  const { text, selectionStart, selectionEnd } = state;
  const selected = hasSelection(state) ? getSelection(state) : 'link text';
  const before = text.slice(0, selectionStart);
  const after = text.slice(selectionEnd);
  const inserted = `[${selected}](${url})`;
  const newText = `${before}${inserted}${after}`;
  // Place cursor after the closing paren
  const cursor = selectionStart + inserted.length;
  return { text: newText, selection: { start: cursor, end: cursor } };
}
