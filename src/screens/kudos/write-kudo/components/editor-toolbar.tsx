import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FONT = 'Montserrat';

export type FormatType = 'bold' | 'italic' | 'strike' | 'list' | 'link' | 'quote';

// Toolbar icon assets (src/assets/new) — monochrome, tinted dark to match design.
const ICONS: Record<FormatType, ReturnType<typeof require>> = {
  bold: require('../../../../assets/new/b.png'),
  italic: require('../../../../assets/new/i.png'),
  strike: require('../../../../assets/new/s.png'),
  list: require('../../../../assets/new/number.png'),
  link: require('../../../../assets/new/link.png'),
  // strong.png is the quotation-mark glyph (despite the file name).
  quote: require('../../../../assets/new/strong.png'),
};

const FORMAT_ORDER: FormatType[] = ['bold', 'italic', 'strike', 'list', 'link', 'quote'];

interface EditorToolbarProps {
  onFormat: (type: FormatType) => void;
  onCommunityStandards?: () => void;
}

/**
 * Markdown toolbar for the Write Kudo rich-text editor — design node 6885:10040.
 * A bordered button-group of icon cells (bold | italic | strike | number | link
 * | quote) then a flex-grow "Tiêu chuẩn cộng đồng" link (coral #E46060), sitting
 * flush above the text input. Icons from src/assets/new.
 */
export function EditorToolbar({ onFormat, onCommunityStandards }: EditorToolbarProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      {FORMAT_ORDER.map(type => (
        <TouchableOpacity
          key={type}
          onPress={() => onFormat(type)}
          style={styles.cell}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
          accessibilityRole="button"
          accessibilityLabel={`Format ${type}`}>
          <Image
            source={ICONS[type]}
            style={styles.icon}
            resizeMode="contain"
            tintColor="#00101A"
            accessibilityElementsHidden
          />
        </TouchableOpacity>
      ))}

      {/* Flex-grow community-standards link (design Button 6885:10053) */}
      <TouchableOpacity
        onPress={onCommunityStandards}
        style={styles.communityCell}
        accessibilityRole="link"
        accessibilityLabel="Tiêu chuẩn cộng đồng">
        <Text style={styles.communityText}>Tiêu chuẩn cộng đồng</Text>
      </TouchableOpacity>
    </View>
  );
}

const BORDER = '#998C5F';

const styles = StyleSheet.create({
  // Toolbar row — connected cells with hairline dividers between icons + a
  // bottom divider to the input.
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    height: 30,
    borderBottomWidth: 0.447,
    borderBottomColor: BORDER,
  },
  // Each format button — a hairline right divider separates adjacent icons.
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRightWidth: 0.447,
    borderRightColor: BORDER,
  },
  icon: {
    width: 20,
    height: 20,
  },
  // Community link cell — flex-grow, coral text, centered, no underline.
  communityCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },
  communityText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 16,
    color: '#E46060',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
