import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FONT = 'Montserrat';

export type FormatType = 'bold' | 'italic' | 'strike' | 'list' | 'link' | 'quote';

interface ToolbarButtonProps {
  label: string;
  formatType: FormatType;
  onPress: (type: FormatType) => void;
  /** Extra style overrides for the label text */
  textStyle?: object;
}

function ToolbarButton({ label, formatType, onPress, textStyle }: ToolbarButtonProps): React.JSX.Element {
  return (
    <TouchableOpacity
      onPress={() => onPress(formatType)}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={`Format ${formatType}`}
      hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}>
      <Text style={[styles.buttonText, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}

interface EditorToolbarProps {
  onFormat: (type: FormatType) => void;
  onCommunityStandards?: () => void;
}

/**
 * Markdown toolbar for the Write Kudo rich-text editor.
 * Node 6885:9304 toolbar row: B | I | S | 1. | 🔗 | ❝ — right: "Tiêu chuẩn cộng đồng"
 * Purely presentational — each button fires onFormat(type).
 */
export function EditorToolbar({ onFormat, onCommunityStandards }: EditorToolbarProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      {/* Format buttons */}
      <ToolbarButton
        label="B"
        formatType="bold"
        onPress={onFormat}
        textStyle={styles.boldGlyph}
      />
      <ToolbarButton
        label="I"
        formatType="italic"
        onPress={onFormat}
        textStyle={styles.italicGlyph}
      />
      <ToolbarButton
        label="S"
        formatType="strike"
        onPress={onFormat}
        textStyle={styles.strikeGlyph}
      />
      <ToolbarButton
        label="1."
        formatType="list"
        onPress={onFormat}
      />
      <ToolbarButton
        label="🔗"
        formatType="link"
        onPress={onFormat}
      />
      <ToolbarButton
        label="❝"
        formatType="quote"
        onPress={onFormat}
      />

      {/* Right-aligned community standards link */}
      <TouchableOpacity
        onPress={onCommunityStandards}
        style={styles.communityLink}
        accessibilityRole="link"
        accessibilityLabel="Tiêu chuẩn cộng đồng">
        <Text style={styles.communityText}>Tiêu chuẩn cộng đồng</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  // Toolbar row: flex row, align center, gap 2, bordered bottom
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: '#998C5F',
    gap: 2,
  },
  button: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    minWidth: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    color: '#00101A',
  },
  boldGlyph: {
    fontWeight: '700',
  },
  italicGlyph: {
    fontStyle: 'italic',
  },
  // Strikethrough via TextDecorationLine — rendered via Text
  strikeGlyph: {
    textDecorationLine: 'line-through',
  },
  communityLink: {
    marginLeft: 'auto',
    paddingHorizontal: 4,
  },
  communityText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    color: '#998C5F',
    textDecorationLine: 'underline',
  },
});
