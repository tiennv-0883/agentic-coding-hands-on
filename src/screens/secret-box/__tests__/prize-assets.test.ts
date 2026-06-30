/**
 * Tests for Secret Box prize resolution (pure, deterministic via injected rnd).
 * The server decides gift vs badge; the client resolves the displayed PrizeView:
 * gifts → random physical artwork, badges → the awarded Profile icon (no-dup
 * handled server-side).
 */
import {
  pickGift,
  badgePrize,
  prizeForResult,
  badgeFor,
  PHYSICAL_PRIZES,
} from '../prize-assets';

const STAY_GOLD = require('../../../assets/profile/ic-STAY-GOLD.png');
const REVIVAL = require('../../../assets/profile/ic-REVIVAL.png');

describe('pickGift', () => {
  it('returns a physical gift (image + name)', () => {
    const g = pickGift(() => 0); // idx 0
    expect(g.kind).toBe('physical');
    expect(g.image).toBe(PHYSICAL_PRIZES[0].image);
    expect(g.label).toBe(PHYSICAL_PRIZES[0].label);
  });
});

describe('badgePrize', () => {
  it('maps the awarded reward name → its Profile icon + name', () => {
    const b = badgePrize('Stay Gold');
    expect(b.kind).toBe('badge');
    expect(b.image).toBe(STAY_GOLD);
    expect(b.label).toBe('Stay Gold');
  });

  it('falls back to a random badge when the reward is null/unmapped', () => {
    const b = badgePrize(null, () => 0); // first badge = Revival
    expect(b.image).toBe(REVIVAL);
    expect(b.label).toBe('Revival');
  });
});

describe('prizeForResult', () => {
  it('gift → a physical prize', () => {
    expect(prizeForResult('gift', null, () => 0).kind).toBe('physical');
  });

  it('badge → the awarded badge', () => {
    const p = prizeForResult('badge', 'Stay Gold');
    expect(p.kind).toBe('badge');
    expect(p.image).toBe(STAY_GOLD);
    expect(p.label).toBe('Stay Gold');
  });
});

describe('badgeFor', () => {
  it('maps a known reward name (case-insensitive) to its badge', () => {
    expect(badgeFor('Stay Gold').icon).toBe(STAY_GOLD);
    expect(badgeFor('stay gold').name).toBe('Stay Gold');
  });

  it('falls back to a random badge when the reward is null/unmapped', () => {
    expect(badgeFor(null, () => 0).icon).toBe(REVIVAL);
    expect(badgeFor('Unknown Prize', () => 0).name).toBe('Revival');
  });
});
