import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

const FONT_FAMILY = 'Montserrat';
// "Digital Numbers" (bundled TTF) — the exact 7-segment face from the design.
// iOS resolves by family name; Android by the file name (no extension).
const DIGIT_FONT = Platform.select({
  ios: 'Digital Numbers',
  android: 'DigitalNumbers-Regular',
  default: 'Digital Numbers',
});

interface CountdownBlockProps {
  value: number;
  label: string;
}

/** One frosted digit cell with the exact Figma gradient (node 6885:8992). */
function DigitCell({ char }: { char: string }): React.JSX.Element {
  return (
    <View style={styles.digitCell}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="cellGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.1} />
          </LinearGradient>
        </Defs>
        {/* gradient fill at 0.5 opacity (the border stays full-opacity on the View) */}
        <Rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="url(#cellGrad)"
          opacity={0.5}
        />
      </Svg>
      <Text style={styles.digit}>{char}</Text>
    </View>
  );
}

/**
 * One countdown unit (days / hours / minutes) — node 6885:8989.
 *  - two digit cells (tens + units), gap 8 (node 6885:8990)
 *  - label below, Montserrat 400 18px (node 6885:8997)
 */
export function CountdownBlock({
  value,
  label,
}: CountdownBlockProps): React.JSX.Element {
  const [tens, units] = String(value).padStart(2, '0').split('');

  return (
    <View style={styles.container}>
      <View style={styles.numberRow}>
        <DigitCell char={tens} />
        <DigitCell char={units} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:8989: column, alignItems center, gap 4
  container: {
    alignItems: 'center',
    gap: 4,
  },
  // Node 6885:8990 "number": row, gap 8, height 56
  numberRow: {
    flexDirection: 'row',
    gap: 8,
    height: 56,
  },
  // Node 6885:8992: 32x56, radius 8, 0.5px #FFEA9E border (gradient fill via Svg)
  digitCell: {
    width: 32,
    height: 56,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#FFEA9E',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Node 6885:8993 digit: 32px "Digital Numbers" (digital), white, centered
  digit: {
    fontFamily: DIGIT_FONT,
    fontSize: 32,
    lineHeight: 56,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  // Node 6885:8997 label: Montserrat 400, 18px, lineHeight 24, letterSpacing 0.5
  label: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 18,
    letterSpacing: 0.5,
    lineHeight: 24,
    color: '#FFFFFF',
  },
});
