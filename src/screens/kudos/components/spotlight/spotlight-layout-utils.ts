/**
 * Pure deterministic layout utilities for the Spotlight word cloud.
 * No React, no side effects — all functions are safe to unit test in isolation.
 */

// ─── Canvas constants (shared with word-cloud component) ─────────────────────

// Large canvas so names spread out (readable); the board viewport pans/zooms over it.
export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 900;
export const FONT_MIN = 6;
export const FONT_MAX = 14;

/** Color tiers by weight bracket (cream/white variants, dark-bg friendly). */
export const COLOR_TIERS = [
  'rgba(255,255,255,0.55)', // low weight
  'rgba(255,255,255,0.75)', // medium-low
  'rgba(255,234,158,0.80)', // medium
  '#FFEA9E',               // high
  '#FFFFFF',               // highest
] as const;

// ─── Layout functions ─────────────────────────────────────────────────────────

/**
 * Maps weight → font size in [FONT_MIN, FONT_MAX].
 * Returns FONT_MIN when maxWeight is 0 (divide-by-zero guard).
 */
export function weightToFontSize(weight: number, maxWeight: number): number {
  if (maxWeight <= 0) {
    return FONT_MIN;
  }
  const ratio = Math.min(weight / maxWeight, 1);
  return Math.round(FONT_MIN + ratio * (FONT_MAX - FONT_MIN));
}

/**
 * Maps weight → color tier index in [0, COLOR_TIERS.length - 1].
 * Returns 0 when maxWeight is 0.
 */
export function weightToColorIndex(weight: number, maxWeight: number): number {
  if (maxWeight <= 0) {
    return 0;
  }
  const ratio = Math.min(weight / maxWeight, 1);
  return Math.min(
    Math.floor(ratio * COLOR_TIERS.length),
    COLOR_TIERS.length - 1,
  );
}

/**
 * Computes absolute (x, y) for a name node using a Vogel (sunflower) spiral —
 * radius ∝ √index gives EVEN areal density (no center clump), so names spread
 * out and stay readable. Deterministic, no Math.random.
 *
 * Golden angle ≈ 137.5° + √index is the classic phyllotaxis layout.
 */
export function computePosition(
  index: number,
  total: number,
  fontSize: number,
): { x: number; y: number } {
  const GOLDEN_ANGLE = 2.399963; // radians
  const centerX = CANVAS_WIDTH / 2;
  const centerY = CANVAS_HEIGHT / 2;
  // Fill a circle of this radius evenly; ~half the smaller canvas dimension.
  const maxRadius = Math.min(CANVAS_WIDTH, CANVAS_HEIGHT) * 0.46;
  // √(index/total) → uniform density across the disc (vs linear = center clump).
  const radius = total > 1 ? maxRadius * Math.sqrt(index / total) : 0;
  const angle = index * GOLDEN_ANGLE;

  // Rough text-width estimate to keep label within canvas bounds
  const estimatedWidth = fontSize * 0.6 * Math.max(1, (index % 5) + 4);

  const rawX = centerX + radius * Math.cos(angle);
  const rawY = centerY + radius * Math.sin(angle);

  return {
    x: Math.max(4, Math.min(CANVAS_WIDTH - estimatedWidth - 4, rawX)),
    y: Math.max(4, Math.min(CANVAS_HEIGHT - fontSize - 4, rawY)),
  };
}
