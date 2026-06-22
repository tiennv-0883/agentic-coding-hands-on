---
title: "[iOS] Home Screen — SAA 2025"
description: "Phased blueprint for the KudosApp Home screen: Supabase schema, data layer, bottom-tabs nav, countdown, full Home UI."
status: completed
priority: P1
effort: ~5d
branch: feat/login-screen
tags: [ios, home, supabase, navigation, react-query]
created: 2026-06-22
completed: 2026-06-22
---

# [iOS] Home Screen — Implementation Blueprint

RN 0.86 + TS. Replaces `src/screens/home/home-screen.tsx` placeholder. Authoritative inputs:
`clarifications.md`, `design/home-design-notes.md`. Extend (do NOT rebuild) `src/auth/*`,
`src/i18n/*`, `src/lib/supabase.ts`, existing nav + login assets.

## Tracks (parallel-runnable — Track A UI never blocks Track B backend)
- **Track B (backend/logic):** schema → data layer → nav → countdown (phases 1-4)
- **Track A (UI):** Home UI built against mock data from design (phase 5, runs concurrently)
- **Integration + Tests:** phases 6-7 (after both tracks land)

## Phases

| # | Phase | Track | Depends on | Status |
|---|-------|-------|-----------|--------|
| 1 | [Supabase schema + migrations + seed + RLS](phase-01-supabase-schema.md) | B | — | completed |
| 2 | [Data layer: typed clients + hooks + 401/403 handling](phase-02-data-layer.md) | B | 1 | completed |
| 3 | [Navigation restructure: bottom-tabs + placeholders + AccessDenied](phase-03-navigation.md) | B | — | completed |
| 4 | [Countdown util/hook + EVENT_DATE config](phase-04-countdown.md) | B | — | completed |
| 5 | [Home UI (header/hero/awards/kudos/FAB/nav styling)](phase-05-home-ui.md) | A | — | completed |
| 6 | [Integration: wire UI → data + nav + i18n + assets](phase-06-integration.md) | — | 2,3,4,5 | completed |
| 7 | [Tests: countdown, awards states, unread, flag, nav gating](phase-07-tests.md) | — | 6 | completed |

Track A (5) and Track B (1-4) run concurrently. No `blocks`/`blockedBy` crosses tracks.
Phase 5 codes UI against **mock data from Figma content**; phase 6 swaps mocks for real hooks.

## Open recommendations — REQUIRE USER APPROVAL

**R1. Icon strategy → recommend (b) `react-native-svg` `SvgXml` from inline SVG strings.**
`react-native-svg` v15 already installed; no Metro/Babel config change, no native rebuild,
fully reversible. MoMorph `get_figma_image`=500 and flag exports=null, so no auto-export path.
SvgXml lets us paste icon path data into a typed `src/components/icons/` module now and swap to
hand-exported PNGs later if desired. Avoids adding `react-native-svg-transformer` (new build
config + metro reset, more surface than YAGNI warrants for ~12 icons). Flags reuse existing PNGs.
*Alt if rejected:* (c) user hand-exports PNGs (matches flag precedent, zero new code, but manual
asset toil + no tint control).

**R2. Data fetching → recommend adding `@tanstack/react-query`.**
Awards needs loading/empty/error/Retry (TC_GUI_002-004, TC_FUN_003); notifications unread polls;
401→signOut / 403→AccessDenied must be centralized (clarification #4). react-query gives
loading/error/retry/cache/refetch for free + one `QueryCache.onError` chokepoint for auth gating.
Hand-rolled useEffect would re-implement all of this per hook (DRY violation). Justified over
YAGNI: 3 independent async sources + mandated retry/error states make it a fit, not speculation.
*Alt if rejected:* plain hooks with a shared `useAsyncResource` helper + manual error router.

## Cross-cutting
- **i18n:** every visible string → `TranslationKey` in `src/i18n/translations.ts` (VN+EN). Long
  VN paragraphs (theme note, kudos desc) included. Compile-time keyed — adding keys is type-safe.
- **Security:** RLS on all tables; anon key only; no secrets in repo; `EVENT_DATE` non-secret const.
- **Backwards-compat:** Login flow untouched; nav swap keeps session gate (TC_ACC_001/002/005).

## Implementation Outcome

**Delivered:** Full Home screen featuring live countdown (EVENT_DATE=2026-12-26 future → Ended state),
Supabase schema (awards/feature_flags/notifications + RLS + idempotent seed) under `supabase/migrations/`,
react-query data layer (useAwards, useKudosFlag, useUnreadCount) with QueryCache 401→signOut / 403→AccessDenied,
bottom-tab navigation (SAA2025/Awards/Kudos/Profile) + 9 stack screens + AccessDenied, full Home UI
(header, hero countdown, theme, awards section with loading/empty/error/retry, kudos section feature-flagged
with banner fallback, FAB with double-tap guard), hand-exported PNG icons bundled in `src/assets/home`,
i18n (VN+EN). Tests: 81/81 jest passing. Review: 7.5/10 APPROVE_WITH_NITS (all fixes applied: H1 queryClient.clear()
on signOut, H2 floating-promise, M1 kudos description key, M2 no-retry on auth errors, M3 dead prop removed).

**Manual setup required:** Apply `supabase/migrations/` to hosted Supabase project (see `supabase/README.md`);
`cd ios && pod install` for react-native-screens/bottom-tabs native. Top Project award art uses gold-ring
fallback (exact composed badge is deferred asset). Deferred review edge-case: refetchOnWindowFocus needs
focusManager+AppState integration for full RN effectiveness.

## Unresolved questions
See end of phase-06; main: live notifications strategy (poll vs realtime) — defaulting to
on-focus refetch (KISS) unless user wants realtime.
