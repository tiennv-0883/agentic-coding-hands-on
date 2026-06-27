import React, { useRef } from 'react';
import {
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TextInput,
  TextInputSelectionChangeEventData,
  View,
} from 'react-native';
import { EditorToolbar, FormatType } from './editor-toolbar';

const FONT = 'Montserrat';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface RichTextEditorProps {
  value: string;
  onChangeText: (t: string) => void;
  selection?: { start: number; end: number };
  onSelectionChange?: (sel: { start: number; end: number }) => void;
  onFormat: (type: FormatType) => void;
  onCommunityStandards?: () => void;
}

// Re-export FormatType so callers can import it from this module
export type { FormatType };

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Rich-text message editor for the Write Kudo screen.
 * Node 6885:9304 — bordered card-cream container with markdown toolbar
 * (Bold/Italic/Strikethrough/Numbered-list/Link/Quote) and a controlled
 * multiline TextInput.
 *
 * Purely presentational — markdown application is delegated to the parent
 * via `onFormat(type)`. No data/backend imports.
 *
 * Hint node 6885:9323: "@mention" hint text below input.
 */
export function RichTextEditor({
  value,
  onChangeText,
  selection,
  onSelectionChange,
  onFormat,
  onCommunityStandards,
}: RichTextEditorProps): React.JSX.Element {
  const inputRef = useRef<TextInput>(null);

  function handleSelectionChange(
    e: NativeSyntheticEvent<TextInputSelectionChangeEventData>,
  ): void {
    onSelectionChange?.(e.nativeEvent.selection);
  }

  return (
    <View style={styles.wrapper}>
      {/* Bordered editor container — bg #FFF8E1, border #998C5F, radius ~4 */}
      <View style={styles.container}>
        {/* Toolbar row */}
        <EditorToolbar
          onFormat={onFormat}
          onCommunityStandards={onCommunityStandards}
        />

        {/* Multiline TextInput */}
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          selection={selection}
          onSelectionChange={handleSelectionChange}
          placeholder="Hãy gửi gắm lời cám ơn và ghi nhận đến đồng đội tại đây nhé!"
          placeholderTextColor="#999999"
          multiline
          maxLength={1000}
          textAlignVertical="top"
          accessibilityLabel="Message editor"
          accessibilityHint="Enter your kudo message here"
        />
      </View>

      {/* Hint text — node 6885:9323 */}
      <Text style={styles.hint}>
        {'Bạn có thể "@ + tên" để nhắc tới đồng nghiệp khác'}
      </Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    gap: 4,
  },
  // Node 6885:9304 container: border 0.447 #998C5F, bg #FFF8E1, radius ~3.574
  container: {
    borderWidth: 0.5,
    borderColor: '#998C5F',
    borderRadius: 4,
    backgroundColor: '#FFF8E1',
    overflow: 'hidden',
  },
  // TextInput: min 113px height, dark text, Montserrat 400/13, padding 8/10
  input: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    color: '#00101A',
    minHeight: 113,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  // Hint — node 6885:9323: Montserrat 400/10, #999, center
  hint: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 14,
    color: '#999999',
    textAlign: 'center',
  },
});
