import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet } from 'react-native';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  FONT_MAX,
  COLOR_TIERS,
  weightToFontSize,
  weightToColorIndex,
  computePosition,
} from './spotlight-layout-utils';

// Re-export pure functions so tests can import from this module (stable API).
export { weightToFontSize, weightToColorIndex, computePosition } from './spotlight-layout-utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SpotlightNameNode {
  name: string;
  weight: number;
}

export interface SpotlightWordCloudProps {
  names: SpotlightNameNode[];
  highlightName?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * SpotlightWordCloud — absolutely positioned names inside a large canvas
 * (CANVAS_WIDTH×CANVAS_HEIGHT) wrapped in a zoomable ScrollView. Even (sunflower)
 * spread keeps names readable; pinch-zoom for detail.
 *
 * - Default view is centered on the cloud (scrollTo canvas centre on layout).
 * - Each name drifts gently + continuously (subtle looping translate).
 * - iOS: native pinch-to-zoom (maximumZoomScale=3) + pan. Android: two-axis scroll.
 * - highlightName (case-insensitive) → matched node renders in #FFEA9E, larger, bold.
 */
export function SpotlightWordCloud({
  names,
  highlightName,
}: SpotlightWordCloudProps): React.JSX.Element {
  const normalizedHighlight = highlightName?.trim().toLowerCase() ?? '';
  const maxWeight = useMemo(
    () => (names.length > 0 ? Math.max(...names.map(n => n.weight)) : 0),
    [names],
  );

  const positioned = useMemo(
    () =>
      names.map((node, index) => {
        const fontSize = weightToFontSize(node.weight, maxWeight);
        const colorIndex = weightToColorIndex(node.weight, maxWeight);
        const pos = computePosition(index, names.length, fontSize);
        return { ...node, fontSize, colorIndex, ...pos };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [names, maxWeight],
  );

  // ── Gentle continuous drift (single driver, 3 phase-grouped offsets) ──────────
  const drift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 1700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 1700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [drift]);

  // Three small oscillations in alternating directions for an organic shimmer.
  const driftGroups = useMemo(
    () => [
      drift.interpolate({ inputRange: [0, 1], outputRange: [-3, 3] }),
      drift.interpolate({ inputRange: [0, 1], outputRange: [3, -3] }),
      drift.interpolate({ inputRange: [0, 1], outputRange: [-1.5, 1.5] }),
    ],
    [drift],
  );

  // ── Center the default view on the cloud ──────────────────────────────────────
  const outerRef = useRef<ScrollView>(null);
  const innerRef = useRef<ScrollView>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (vp.w > 0) {
      outerRef.current?.scrollTo({ x: Math.max(0, (CANVAS_WIDTH - vp.w) / 2), animated: false });
    }
    if (vp.h > 0) {
      innerRef.current?.scrollTo({ y: Math.max(0, (CANVAS_HEIGHT - vp.h) / 2), animated: false });
    }
  }, [vp]);

  return (
    <ScrollView
      ref={outerRef}
      horizontal
      style={styles.scrollOuter}
      contentContainerStyle={styles.scrollContent}
      maximumZoomScale={Platform.OS === 'ios' ? 3 : 1}
      minimumZoomScale={1}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      onLayout={e => {
        // Read synchronously — the synthetic event is recycled before the
        // batched setState updater runs (else e.nativeEvent is null).
        const { width } = e.nativeEvent.layout;
        setVp(v => ({ ...v, w: width }));
      }}
      bounces={false}
      accessibilityLabel="Spotlight word cloud — pinch to zoom, drag to pan">
      {/* Inner vertical scroll for two-axis pan */}
      <ScrollView
        ref={innerRef}
        style={styles.scrollInner}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onLayout={e => {
          const { height } = e.nativeEvent.layout;
          setVp(v => ({ ...v, h: height }));
        }}
        nestedScrollEnabled>
        <Animated.View style={styles.canvas} accessibilityRole="none">
          {positioned.map((node, idx) => {
            const isMatch =
              normalizedHighlight.length > 0 &&
              node.name.toLowerCase().includes(normalizedHighlight);

            // Spotlit (searched) name → red; others use their weight tier color.
            const color = isMatch ? '#D4271D' : COLOR_TIERS[node.colorIndex];
            const fontSize = isMatch ? FONT_MAX + 2 : node.fontSize;
            const fontWeight = isMatch ? ('700' as const) : ('400' as const);

            return (
              <Animated.Text
                key={`${node.name}-${idx}`}
                style={[
                  styles.nameText,
                  {
                    left: node.x,
                    top: node.y,
                    fontSize,
                    fontWeight,
                    color,
                    transform: [{ translateY: driftGroups[idx % 3] }],
                  },
                  isMatch && styles.highlighted,
                ]}
                numberOfLines={1}
                accessibilityLabel={node.name}>
                {node.name}
              </Animated.Text>
            );
          })}
        </Animated.View>
      </ScrollView>
    </ScrollView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scrollOuter: {
    flex: 1,
  },
  scrollInner: {
    width: CANVAS_WIDTH,
  },
  scrollContent: {
    flexGrow: 1,
  },
  canvas: {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    position: 'relative',
  },
  nameText: {
    position: 'absolute',
    fontFamily: 'Montserrat',
  },
  highlighted: {
    textShadowColor: 'rgba(212,39,29,0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});
