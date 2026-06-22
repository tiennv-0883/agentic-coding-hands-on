# Phase 7 — Tests

**Track:** — | **Priority:** P1 | **Status:** completed | **Depends on:** 6

## Context
jest + @testing-library/react-native already configured (preset whitelists supabase/svg). Add
@tanstack/react-query (+ provider wrapper) to whitelist if needed (phase 2). Mock supabase client;
do NOT hit network. Tester agent owns test files; reads impl, never edits it.

## Test matrix
| Unit / Hook | Target | TC IDs |
|-------------|--------|--------|
| `get-countdown` pure | future→decrement, past→ended+zeros, ICT boundary | TC_FUN_001/002 |
| `use-countdown` | fake timers: ticks each 1s, freezes on ended, cleans interval | TC_FUN_001 |
| `map-api-error` | 401→unauthorized, 403→forbidden, other→unknown | TC_ACC_003/004 |
| `use-awards` | loading→data, empty array, error→isError, refetch | TC_GUI_002/003/004, TC_FUN_003 |
| `use-unread-count` | unread>0 number, 0 → badge hidden | TC_GUI_005 |
| `use-kudos-flag` | true shows / false hides Kudos | TC_FUN_011 |

| Integration (RTL) | Target | TC IDs |
|-------------------|--------|--------|
| Awards states render | loading/empty/error+Retry triggers refetch | TC_GUI_002/003/004, TC_FUN_003 |
| Badge visibility | dot when unread>0, none when 0 | TC_GUI_005 |
| Kudos visibility | rendered iff flag true | TC_FUN_011 |
| Nav gating | 401→signOut path; 403→AccessDenied navigate | TC_ACC_003/004 |
| FAB double-tap | pen fires WriteKudo once on rapid double-tap | TC_FUN_012 |

## Mock strategy
- `jest.mock('@/lib/supabase')` → controllable `from().select()` resolving fixtures / errors.
- react-query: wrap render in `QueryClientProvider` with `retry:false`, fresh client per test.
- Mock `navigationRef` + `signOut` to assert auth-router actions fire (no real navigation).
- Fake timers for countdown (`jest.useFakeTimers()` + `advanceTimersByTime`).

## Files to create
- `src/features/countdown/__tests__/get-countdown.test.ts`, `use-countdown.test.ts`
- `src/data/__tests__/map-api-error.test.ts`, `use-awards.test.tsx`, `use-unread-count.test.tsx`,
  `use-kudos-flag.test.tsx`
- `src/screens/home/__tests__/home-screen.test.tsx` (states + badge + kudos + FAB)
- `src/navigation/__tests__/auth-gating.test.tsx` (401/403 router)

## Implementation steps
1. Add react-query test wrapper helper (reusable `renderWithProviders`).
2. Pure-fn tests first (countdown, map-api-error) — no mocks.
3. Hook tests with mocked supabase fixtures.
4. RTL integration tests for Home sections + nav gating.
5. `yarn test` green; no fake data shortcuts; fix failures per recommendations, re-run.

## Todo
- [x] renderWithProviders helper
- [x] countdown unit + timer tests
- [x] map-api-error test
- [x] awards/unread/kudos hook tests
- [x] home-screen RTL (states/badge/kudos/FAB)
- [x] auth-gating RTL (401/403)
- [x] yarn test all green

## Success criteria
- All listed TC IDs covered by ≥1 passing test; no network in tests; existing login tests still pass.

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Flaky timer tests | M×Med | fake timers + deterministic `now` injection into pure fn |
| Over-mocking hides real Supabase status behavior | M×Med | map-api-error verified against a real expired token once (phase 2) |

## Security
No real credentials in tests; fixtures only.

## Next steps
On green → reviewer agent, then docs sync (changelog + roadmap).
