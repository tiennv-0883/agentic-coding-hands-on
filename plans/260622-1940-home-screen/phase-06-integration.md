# Phase 6 — Integration: Wire UI → Data + Nav + Countdown + i18n + Assets

**Track:** — | **Priority:** P1 | **Status:** completed | **Depends on:** 2, 3, 4, 5

## Context
Merge point. Track A UI (phase 5, mock props) + Track B (hooks/nav/countdown) land. Replace mocks
with real sources. No new business logic — wiring only (KISS).

## Requirements
- Replace mock awards with `useAwards()`; render loading/empty/error+Retry from hook state.
- Replace mock unread with `useUnreadCount()` → badge visibility.
- Gate Kudos section with `useKudosFlag()` (hidden when false).
- Hero countdown ← `useCountdown(EVENT_DATE)`; hide "Coming soon" + show "Event Ended" when `ended`.
- Wire all handlers to navigation: search→Search, bell→Notifications, aboutAward→AwardsOverview,
  aboutKudos→KudosOverview, award Chi tiết→AwardDetail{awardId}, kudos Chi tiết→KudosDetail,
  FAB pen→WriteKudo (double-tap guard via `useRef`, TC_FUN_012), FAB kudos→KudosFeed.
- Tab icons: swap phase-3 temporary labels for real icon module from phase 5.
- i18n: extract every visible string to `TranslationKey` (VN+EN) in `src/i18n/translations.ts` +
  `src/i18n/types.ts`; language switcher uses existing `setLanguage`. Banner image error → fallback.
- Image hosting: upload award badge + kudos banner PNGs to Supabase Storage (public bucket) or
  bundle as assets; set `awards.image_url`. Decide at integration; bundling is simplest (KISS).

## Files to modify
- `src/screens/home/home-screen.tsx` (+ section components) — inject hooks/nav/i18n.
- `src/navigation/main-tabs.tsx` — real icons.
- `src/i18n/translations.ts`, `src/i18n/types.ts` — add Home keys.
- `supabase/migrations/0002_home_seed.sql` — set image_url if hosting in Storage.

## Implementation steps
1. Confirm phase 2/3/4 + phase-5 UI merged; resolve any prop-name mismatches vs contract.
2. Wire data hooks into Home sections; map states to UI slots.
3. Wire countdown + ended branch.
4. Wire all nav handlers + FAB double-tap guard.
5. Real tab icons.
6. i18n extraction (VN+EN); verify language switch re-renders strings.
7. Asset hosting + image_url; banner fallback path.
8. `tsc` + `yarn lint`; manual run on iOS sim — full flow.

## Todo
- [x] Awards hook + states wired
- [x] Unread badge wired
- [x] Kudos flag gating wired
- [x] Countdown + Event Ended wired
- [x] All nav handlers + FAB double-tap guard
- [x] Tab icons real
- [x] i18n keys (VN+EN) + switch
- [x] Asset hosting + image_url + banner fallback
- [x] tsc + lint + iOS smoke

## Success criteria (cite TCs)
- Full populated layout (TC_GUI_001); awards loading/empty/error/Retry refetch (TC_GUI_002/003/004,
  TC_FUN_003); badge when unread>0 else hidden (TC_GUI_005); Kudos shown when flag true / hidden
  when false (TC_FUN_011); countdown ticks + Event Ended (TC_FUN_001/002); all navigations fire
  (TC_FUN_004–013); language modal switches (TC_FUN_*); banner fallback on error.

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Prop contract drift between tracks A/B | M×Med | Integration contract in phase 5; reconcile step 1 |
| Expiring MoMorph asset URLs | H×Med | Download at forge time; host in Storage/bundle immediately |
| i18n key explosion / missed strings | M×Low | Compile-time keyed types force completeness |

## Security
No secrets in bundle; Storage bucket public-read only for award/banner images; RLS unchanged.

## Unresolved questions
- Live notifications: poll/on-focus refetch (default) vs Supabase realtime? Defaulting on-focus.
- Award/banner image hosting: bundle vs Storage — confirm at integration (recommend bundle, KISS).

## Next steps
Hand to phase 7 (tests).
