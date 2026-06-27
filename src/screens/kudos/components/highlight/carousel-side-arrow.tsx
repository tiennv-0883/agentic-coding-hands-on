import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

interface CarouselSideArrowProps {
  side: 'left' | 'right';
  onPress: () => void;
  disabled?: boolean;
}

/**
 * Side navigation arrow overlay for the Highlight carousel.
 * Design nodes 6885:9096 (left) / 6885:9094 (right): 79×260 overlay with a
 * dark→transparent horizontal gradient (#00101A) fading the peeking side card,
 * plus a centered chevron. Tap advances the carousel.
 */
export function CarouselSideArrow({
  side,
  onPress,
  disabled = false,
}: CarouselSideArrowProps): React.JSX.Element {
  const isLeft = side === 'left';
  const gid = `carousel-fade-${side}`;

  return (
    <TouchableOpacity
      style={[styles.overlay, isLeft ? styles.left : styles.right]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={isLeft ? 'Previous kudos' : 'Next kudos'}>
      {/* Dark→transparent fade (node gradient #00101A → rgba .5 → transparent) */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
            {/* Dark on the OUTER edge → transparent toward the card centre */}
            <Stop offset="0" stopColor="#00101A" stopOpacity={isLeft ? 0.95 : 0} />
            <Stop offset="0.5" stopColor="#00101A" stopOpacity={0.4} />
            <Stop offset="1" stopColor="#00101A" stopOpacity={isLeft ? 0 : 0.95} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gid})`} />
      </Svg>

      <Text style={[styles.chevron, disabled && styles.chevronDisabled]}>
        {isLeft ? '‹' : '›'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // node 6885:9094/9096: 79 wide, full card height, vertically centered
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 64,
    justifyContent: 'center',
    zIndex: 5,
  },
  left: { left: 0, alignItems: 'flex-start', paddingLeft: 6 },
  right: { right: 0, alignItems: 'flex-end', paddingRight: 6 },
  chevron: {
    fontFamily: 'Montserrat',
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '400',
    color: '#FFEA9E',
  },
  chevronDisabled: { opacity: 0.3 },
});
