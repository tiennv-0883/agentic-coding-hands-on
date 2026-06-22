# Implementation Report — Home Screen Backend Foundation

**Date:** 2026-06-22
**Phases:** 01 (Supabase schema), 02 (data layer), 04 (countdown)
**Branch:** feat/login-screen

---

## Files Created / Modified

### Phase 01 — Supabase Schema

| File | Lines | Notes |
| --- | --- | --- |
| `supabase/migrations/0001_home_schema.sql` | 62 | Tables + indexes + RLS + policies (idempotent) |
| `supabase/migrations/0002_home_seed.sql` | 20 | Seed awards + kudos flag (ON CONFLICT guards) |
| `supabase/README.md` | 39 | Dashboard + CLI apply instructions, RLS rationale |

### Phase 02 — Data Layer

| File | Lines | Notes |
| --- | --- | --- |
| `src/data/types.ts` | 27 | `Award`, `Notification`, `FeatureFlag`, `FeatureFlagKey` |
| `src/data/query-keys.ts` | 11 | Stable key factory |
| `src/data/queries.ts` | 43 | `fetchAwards`, `fetchFeatureFlagEnabled`, `fetchUnreadNotificationCount` |
| `src/data/map-api-error.ts` | 55 | `mapApiError(e) → 'unauthorized'|'forbidden'|'unknown'` |
| `src/data/query-client.tsx` | 64 | `queryClient`, `setAuthActions()`, `AppQueryProvider` |
| `src/data/use-awards.ts` | 28 | `useAwards()` |
| `src/data/use-kudos-flag.ts` | 25 | `useKudosFlag()` |
| `src/data/use-unread-count.ts` | 37 | `useUnreadCount()` |

### Phase 04 — Countdown

| File | Lines | Notes |
| --- | --- | --- |
| `src/config/event.ts` | 9 | `EVENT_DATE = new Date('2026-12-26T00:00:00+07:00')` |
| `src/features/countdown/get-countdown.ts` | 30 | Pure fn, injectable `now` |
| `src/features/countdown/use-countdown.ts` | 38 | 1s interval, cleanup on unmount |

### Modified

| File | Change |
| --- | --- |
| `jest.config.js` | Added `@tanstack` to `transformIgnorePatterns` whitelist |
| `docs/system-architecture.md` | Added "Data Model" section (schema, RLS, data layer tree) |

---

## Exported Hook / Function Signatures

```ts
// src/data/queries.ts
fetchAwards(): Promise<Award[]>
fetchFeatureFlagEnabled(key: FeatureFlagKey): Promise<boolean>
fetchUnreadNotificationCount(): Promise<number>

// src/data/use-awards.ts
useAwards(): { awards: Award[]; isLoading: boolean; isError: boolean; isEmpty: boolean; refetch: () => void }

// src/data/use-kudos-flag.ts
useKudosFlag(): { isKudosEnabled: boolean; isLoading: boolean; isError: boolean }

// src/data/use-unread-count.ts
useUnreadCount(): { unreadCount: number; hasUnread: boolean; isLoading: boolean; isError: boolean; refetch: () => void }

// src/data/map-api-error.ts
mapApiError(error: unknown): 'unauthorized' | 'forbidden' | 'unknown'

// src/data/query-client.tsx
setAuthActions(actions: { onUnauthorized: () => void; onForbidden: () => void }): void
AppQueryProvider: React.FC<{ children: ReactNode }>
queryClient: QueryClient   // exported for test overrides

// src/config/event.ts
EVENT_DATE: Date   // 2026-12-26T00:00:00+07:00

// src/features/countdown/get-countdown.ts
getCountdown(now: number, target: Date): { days: number; hours: number; minutes: number; seconds: number; ended: boolean }

// src/features/countdown/use-countdown.ts
useCountdown(target: Date): CountdownResult
```

---

## 401/403 Routing Mechanism

The data layer never imports navigation (avoids import cycles).

**Wiring protocol for the orchestrator (phase 6 / RootNavigator):**

```ts
// In RootNavigator (or wherever signOut + navigation ref are available):
import { setAuthActions } from '../data/query-client';

setAuthActions({
  onUnauthorized: signOut,           // from useAuth()
  onForbidden: () => navigation.navigate('AccessDenied'),
});
```

**How it fires:**
1. Any react-query `queryFn` throws a Supabase error.
2. `QueryCache.onError` calls `mapApiError(error)`.
3. `mapApiError` returns `'unauthorized'` (status 401 / PGRST301) or `'forbidden'` (status 403 / account disabled message).
4. The registered `onUnauthorized` or `onForbidden` callback fires — no navigation import in the data layer.

**Status mapping documented in `src/data/map-api-error.ts`:**
- 401 / code `PGRST301` → `'unauthorized'` → `onUnauthorized` (sign out)
- 403 / message contains "disabled" → `'forbidden'` → `onForbidden` (AccessDenied screen)
- Everything else → `'unknown'` → surfaces via hook `isError` state

---

## Acceptance Criteria

- [x] `supabase/migrations/0001_home_schema.sql` — 3 tables + RLS + policies (idempotent)
- [x] `supabase/migrations/0002_home_seed.sql` — awards seeded, kudos flag = true
- [x] `supabase/README.md` — Dashboard + CLI apply steps
- [x] `useAwards()` — loading / empty / error / refetch (TC_GUI_002-004, TC_FUN_003)
- [x] `useUnreadCount()` — count + hasUnread badge (TC_GUI_005)
- [x] `useKudosFlag()` — boolean flag (TC_FUN_011, TC_GUI_004)
- [x] 401 → `onUnauthorized` callback (TC_ACC_003); 403 → `onForbidden` (TC_ACC_004)
- [x] `setAuthActions` decouples data layer from navigation (no import cycle)
- [x] `EVENT_DATE` future const (2026-12-26 ICT, clarification #3)
- [x] `getCountdown` pure fn with injectable `now` (testable)
- [x] `useCountdown` 1s tick, cleanup on unmount
- [x] `tsc --noEmit` clean (zero errors)
- [x] `jest.config.js` `@tanstack` whitelist added

---

## Notes for Orchestrator

- **Do NOT edit `App.tsx` yet** — `AppQueryProvider` is ready but mounting it is phase 6 integration work (this task's constraint).
- `setAuthActions` must be called from `RootNavigator` on mount — before any hook fires — otherwise the first 401/403 from a startup query will be silently dropped (logged with `__DEV__` guard is recommended).
- `awards.image_key` is stored as a string (`'top_talent'`, `'top_project'`); the asset `require()` mapping belongs in phase 6 integration.

---

**Status:** DONE
**Summary:** Phases 01/02/04 complete. Schema SQL + seed created (apply manually via Dashboard). Data layer with typed hooks, central 401/403 router via `setAuthActions` callback pattern, and pure countdown util/hook all implemented. tsc clean.
**Concerns:** None.
