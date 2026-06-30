import type { ImageSourcePropType } from 'react-native';

/**
 * Secret Box reveal prizes. On open, ONE prize is randomly revealed:
 *   • 6 physical items (display-only artwork + Vietnamese name), or
 *   • the "badge" slot → a Profile achievement icon + its name. When drawn, it
 *     shows the icon the RPC actually awarded (so the reveal matches the Profile
 *     icon collection); falls back to a random badge if the reward is unmapped.
 * The random pick is purely presentational — the backend reward/collected_icons
 * is unchanged.
 */

// Physical prizes — artwork (src/assets/box) + display name.
export const PHYSICAL_PRIZES: { image: ImageSourcePropType; label: string }[] = [
  { image: require('../../assets/box/lot-chuot-1.png'), label: 'Lót chuột SAA' },
  { image: require('../../assets/box/lot-chuot-2.png'), label: 'Lót chuột SAA' },
  { image: require('../../assets/box/khan.png'), label: 'Khăn SAA 2025' },
  { image: require('../../assets/box/cup.png'), label: 'Cúp lưu niệm' },
  { image: require('../../assets/box/compo.png'), label: 'Combo quà tặng' },
  { image: require('../../assets/box/ao.png'), label: 'Áo thun SAA' },
];

// Profile achievement badges — name + icon, keyed by RPC reward name (lowercased).
const BADGES: { key: string; name: string; icon: ImageSourcePropType }[] = [
  { key: 'revival', name: 'Revival', icon: require('../../assets/profile/ic-REVIVAL.png') },
  { key: 'touch of light', name: 'Touch of Light', icon: require('../../assets/profile/ic-TOUCH-OF-LIGHT.png') },
  { key: 'stay gold', name: 'Stay Gold', icon: require('../../assets/profile/ic-STAY-GOLD.png') },
  { key: 'flow to horizon', name: 'Flow to Horizon', icon: require('../../assets/profile/ic-FLOW-TO-HORIZON.png') },
  { key: 'beyond the boundary', name: 'Beyond the Boundary', icon: require('../../assets/profile/ic-BEYOND-THE-BOUNDARY.png') },
  { key: 'root further', name: 'Root Further', icon: require('../../assets/profile/ic-ROOT-FURTHER.png') },
];

export type PrizeKind = 'physical' | 'badge';
export interface PrizeView {
  kind: PrizeKind;
  image: ImageSourcePropType;
  /** Display name shown under the box. */
  label: string;
}

/** Profile badge (name + icon) for an RPC reward name; random badge if unmapped. */
export function badgeFor(
  reward: string | null,
  rnd: () => number = Math.random,
): { name: string; icon: ImageSourcePropType } {
  const key = (reward ?? '').trim().toLowerCase();
  const match = BADGES.find(b => b.key === key);
  if (match) return match;
  // Unmapped reward name → the reveal would show a badge different from what the
  // server persisted. Surface it in dev so a server/client key drift is caught.
  if (__DEV__ && reward) {
    console.warn(`[secret-box] unmapped badge reward "${reward}" — showing a random badge`);
  }
  return BADGES[Math.floor(rnd() * BADGES.length)];
}

/** Pick a random physical gift to display (cosmetic — not persisted). */
export function pickGift(rnd: () => number = Math.random): PrizeView {
  const p = PHYSICAL_PRIZES[Math.floor(rnd() * PHYSICAL_PRIZES.length)];
  return { kind: 'physical', image: p.image, label: p.label };
}

/** Build the badge prize from the icon the server awarded. */
export function badgePrize(
  reward: string | null,
  rnd: () => number = Math.random,
): PrizeView {
  const badge = badgeFor(reward, rnd);
  return { kind: 'badge', image: badge.icon, label: badge.name };
}

/**
 * Resolve the prize to reveal from the server's open result. The server is
 * authoritative for the gift-vs-badge outcome (only badges persist to the
 * Profile collection); the specific gift image is a cosmetic client pick.
 */
export function prizeForResult(
  kind: 'gift' | 'badge',
  reward: string | null,
  rnd: () => number = Math.random,
): PrizeView {
  return kind === 'badge' ? badgePrize(reward, rnd) : pickGift(rnd);
}
