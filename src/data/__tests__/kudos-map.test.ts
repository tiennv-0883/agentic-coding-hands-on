import { mapKudoToView, type RawKudoRow } from '../kudos-map';

// ─── fixture builder ────────────────────────────────────────────────────────

function makeSunner(overrides: Partial<RawKudoRow['sender']> = {}) {
  return {
    id: 's1',
    full_name: 'Đỗ Hoàng Hiệp',
    role_code: 'CECV10',
    avatar_url: 'https://example.com/a.png',
    kudos_received_count: 0,
    unique_sender_count: 0,
    department_id: 'd1',
    ...(overrides as object),
  };
}

function makeRow(overrides: Partial<RawKudoRow> = {}): RawKudoRow {
  return {
    id: 'k1',
    sender_id: 's1',
    receiver_id: 'r1',
    title: 'IDOL GIỚI TRẺ',
    body: 'Cảm ơn em',
    is_anonymous: false,
    anonymous_nickname: null,
    heart_count: 1000,
    photo_urls: [],
    status: 'active',
    created_at: '2025-10-30T10:00:00.000Z',
    deleted_at: null,
    sender: makeSunner({ id: 's1' }),
    receiver: makeSunner({ id: 'r1', full_name: 'Dương Thúy An' }),
    kudo_hashtags: [{ hashtag_id: 'h1', hashtags: { tag: 'Dedicated' } }],
    ...overrides,
  };
}

// ─── star tier (TC_IOS_KUDOS_FUN_006) ──────────────────────────────────────

describe('mapKudoToView — receiver star tier', () => {
  const tiers: Array<[number, 0 | 1 | 2 | 3]> = [
    [0, 0],
    [9, 0],
    [10, 1],
    [19, 1],
    [20, 2],
    [49, 2],
    [50, 3],
    [120, 3],
  ];
  it.each(tiers)('count %i → tier %i', (count, expected) => {
    const view = mapKudoToView(
      makeRow({ receiver: makeSunner({ id: 'r1', kudos_received_count: count }) }),
      null,
      new Set(),
    );
    expect(view.receiver.starTier).toBe(expected);
  });

  it('badge: >20 Legend Hero, ≥10 Super Hero, ≥5 Rising Hero, ≥1 New Hero, else none', () => {
    const legend = mapKudoToView(makeRow({ receiver: makeSunner({ id: 'r1', unique_sender_count: 21 }) }), null, new Set());
    const super_ = mapKudoToView(makeRow({ receiver: makeSunner({ id: 'r1', unique_sender_count: 10 }) }), null, new Set());
    const rising = mapKudoToView(makeRow({ receiver: makeSunner({ id: 'r1', unique_sender_count: 5 }) }), null, new Set());
    const newHero = mapKudoToView(makeRow({ receiver: makeSunner({ id: 'r1', unique_sender_count: 1 }) }), null, new Set());
    const none = mapKudoToView(makeRow({ receiver: makeSunner({ id: 'r1', unique_sender_count: 0 }) }), null, new Set());
    expect(legend.receiver.badge).toBe('Legend Hero');
    expect(super_.receiver.badge).toBe('Super Hero');
    expect(rising.receiver.badge).toBe('Rising Hero');
    expect(newHero.receiver.badge).toBe('New Hero');
    expect(none.receiver.badge).toBeUndefined();
  });
});

// ─── like business rules (TC_IOS_KUDOS_FUN_007/008) ─────────────────────────

describe('mapKudoToView — like state', () => {
  it('liked is true when kudo id is in the liked set', () => {
    const view = mapKudoToView(makeRow({ id: 'k9' }), 'someone', new Set(['k9']));
    expect(view.liked).toBe(true);
  });

  it('likeDisabled when current user is the sender (cannot like own kudo)', () => {
    const view = mapKudoToView(makeRow({ sender_id: 'me' }), 'me', new Set());
    expect(view.likeDisabled).toBe(true);
  });

  it('likeDisabled false for other users', () => {
    const view = mapKudoToView(makeRow({ sender_id: 's1' }), 'me', new Set());
    expect(view.likeDisabled).toBe(false);
  });
});

// ─── anonymous masking ──────────────────────────────────────────────────────

describe('mapKudoToView — anonymous masking', () => {
  it('masks sender identity when is_anonymous', () => {
    const view = mapKudoToView(
      makeRow({ is_anonymous: true, anonymous_nickname: 'Người giấu tên' }),
      null,
      new Set(),
    );
    expect(view.isAnonymous).toBe(true);
    expect(view.sender.name).toBe('Người giấu tên');
    expect(view.sender.roleCode).toBe('');
    expect(view.sender.avatarUrl).toBeUndefined();
    expect(view.sender.badge).toBeUndefined();
  });
});

// ─── hashtags + passthrough ─────────────────────────────────────────────────

describe('mapKudoToView — hashtags & fields', () => {
  it('prefixes hashtags with "#" and passes core fields through', () => {
    const view = mapKudoToView(
      makeRow({
        kudo_hashtags: [
          { hashtag_id: 'h1', hashtags: { tag: 'Dedicated' } },
          { hashtag_id: 'h2', hashtags: { tag: 'Inspiring' } },
        ],
      }),
      null,
      new Set(),
    );
    expect(view.hashtags).toEqual(['#Dedicated', '#Inspiring']);
    expect(view.title).toBe('IDOL GIỚI TRẺ');
    expect(view.heartCount).toBe(1000);
    expect(view.time).toMatch(/\d{2}:\d{2} - \d{2}\/\d{2}\/\d{4}/);
  });
});
