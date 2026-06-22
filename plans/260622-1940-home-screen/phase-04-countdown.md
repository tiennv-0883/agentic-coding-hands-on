# Phase 4 — Countdown Util/Hook + EVENT_DATE Config

**Track:** B | **Priority:** P2 | **Status:** completed | **Depends on:** none (parallel)

## Context
Hero shows live countdown DAYS/HOURS/MINUTES to event (design §2). Configured date 26/12/2025
is already past (today 2026-06-22) → must support "Event Ended" + hide "Coming soon"
(clarification #3, TC_FUN_001/002).

## Requirements
- Configurable `EVENT_DATE` — **const in `src/config/event.ts`** (not env). Rationale: not a
  secret, rarely changes, app-rebuild cadence acceptable; env adds build-config weight (YAGNI).
- Pure fn `getCountdown(now, target) → { days, hours, minutes, ended }`.
- Hook `useCountdown(target)` — ticks every 1s via `setInterval`, cleans up on unmount, returns
  the breakdown. When `ended`, freezes at zero + `ended: true`.
- Per-second update (TC_FUN_001). When past: `ended=true` → UI hides "Coming soon", shows
  "Event Ended" (TC_FUN_002).

## Data flow
`EVENT_DATE (const) → useCountdown → {days,hours,minutes,ended} → Hero digit cells / Ended label`.
Pure `getCountdown` is the unit-test seam (deterministic, inject `now`).

## Files to create
- `src/config/event.ts` — `export const EVENT_DATE = new Date('2025-12-26T00:00:00+07:00')`
  (ICT offset to match VN "Thời gian"). Comment: edit to reschedule.
- `src/features/countdown/get-countdown.ts` — pure fn.
- `src/features/countdown/use-countdown.ts` — interval hook.

## Implementation steps
1. `event.ts` const with timezone-aware Date + doc comment.
2. `get-countdown.ts`: clamp negative diff → zeros + `ended:true`; floor to days/hours/minutes.
3. `use-countdown.ts`: state + `setInterval(1000)`; clear on unmount; recompute from `Date.now()`
   each tick (avoids drift). Stop interval once ended (minor optimization, optional).
4. Typecheck.

## Todo
- [x] src/config/event.ts (EVENT_DATE const, ICT)
- [x] get-countdown.ts (pure, clamped, ended flag)
- [x] use-countdown.ts (1s interval + cleanup)
- [x] tsc passes

## Success criteria
- With future date: values decrement each second (TC_FUN_001).
- With past EVENT_DATE (current 2025-12-26): `ended=true`, zeros → UI Event Ended (TC_FUN_002).
- No interval leak after unmount (verified in phase 7 fake-timers test).

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Timezone mismatch (UTC vs ICT) | M×Med | Explicit `+07:00` offset in const + test asserts |
| Interval leak / perf | L×Med | cleanup in useEffect return; pure fn keeps tick cheap |
| Re-render churn (1s) | L×Low | Hook isolated to hero; memo digit cells |

## Security
None — non-secret static config.

## Next steps
Hook consumed by Hero in phase 6 integration (phase 5 UI uses mock countdown values).
File ownership: `src/config/event.ts`, `src/features/countdown/*` — disjoint from other phases.
