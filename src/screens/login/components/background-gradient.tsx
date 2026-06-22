import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/**
 * Dark left-to-right overlay sitting on top of the key-visual background,
 * matching the design's:
 *   linear-gradient(90deg, #00101A 0%, rgba(0,16,26,0.9) 28.97%,
 *                          rgba(0,16,26,0.6) 54.82%, rgba(0,16,26,0) 93.61%)
 * 90deg = left→right, so the SVG gradient runs x1=0 → x2=1 (horizontal).
 * Improves legibility of the left-aligned text over the artwork.
 */
export function BackgroundGradient(): React.JSX.Element {
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="bgGradient" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#00101A" stopOpacity={1} />
          <Stop offset="0.2897" stopColor="#00101A" stopOpacity={0.9} />
          <Stop offset="0.5482" stopColor="#00101A" stopOpacity={0.6} />
          <Stop offset="0.9361" stopColor="#00101A" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#bgGradient)" />
    </Svg>
  );
}
