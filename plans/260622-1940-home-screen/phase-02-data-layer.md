# Phase 2 — Data Layer: Typed Clients + Hooks + 401/403 Handling

**Track:** B | **Priority:** P1 | **Status:** completed | **Depends on:** phase 1

## Context
Centralize Supabase reads behind typed query functions + react-query hooks (per R2). One
auth-error chokepoint implements clarification #4: 401 → signOut→Login, 403 → AccessDenied.

## Requirements
- Typed row models matching phase-1 schema.
- Query fns (pure): `fetchAwards()`, `fetchKudosEnabled()`, `fetchUnreadCount()`.
- Hooks: `useAwards()` (data/isLoading/isError/refetch → loading/empty/error/Retry states),
  `useKudosFlag()`, `useUnreadCount()`.
- Provider: `QueryClientProvider` mounted under `AuthProvider` (so hooks see session).
- Auth error router: map Supabase/PostgREST status → action. 401 (JWT expired/invalid) →
  `signOut()` (reactive nav → Login, TC_ACC_003). 403 (RLS/disabled) → navigate AccessDenied
  (TC_ACC_004). Implemented via `QueryCache({ onError })` + a small `mapApiError(error)`.

## Data flow
```
hook → queryFn → supabase.from(t).select() → {data,error}
  error → mapApiError → 401|403|other → QueryCache.onError → signOut() | navAccessDenied | toast
  data  → typed rows → component
```
Note: supabase-js returns `error.code`/`status`; PostgREST RLS denial = 401 on expired JWT or
empty result (not 403) — treat explicit 403 + a known "account disabled" code as access-denied,
expired/invalid session as 401. Document the exact mapping in `map-api-error.ts`.

## Files to create
- `src/data/types.ts` — `Award`, `Notification`, `FeatureFlagKey` row types.
- `src/data/queries.ts` — pure query fns (no React).
- `src/data/query-keys.ts` — stable key factory.
- `src/data/use-awards.ts`, `src/data/use-kudos-flag.ts`, `src/data/use-unread-count.ts`.
- `src/data/map-api-error.ts` — `mapApiError(e): 'unauthorized'|'forbidden'|'unknown'`.
- `src/data/query-client.tsx` — `QueryClient` + `onError` wiring (needs signOut + nav ref).

## Files to modify
- `App.tsx` — wrap navigator subtree in `QueryClientProvider` (under AuthProvider).
- `package.json` — add `@tanstack/react-query`.
- `jest.config.js` `transformIgnorePatterns` — whitelist `@tanstack` if it ships untranspiled.

## Auth-router wiring (no nav import cycle)
`query-client.tsx` exposes a settable `authActions` ref (`{ onUnauthorized, onForbidden }`).
RootNavigator sets it on mount (it owns `signOut` via useAuth + a navigation ref). Keeps data
layer decoupled from navigation (DRY/KISS, testable in isolation).

## Implementation steps
1. `yarn add @tanstack/react-query`; verify jest transform.
2. Define row types + query-keys + pure query fns against phase-1 tables.
3. `map-api-error.ts` with documented status→category mapping + unit-testable signature.
4. `query-client.tsx`: QueryClient, default `retry: 1`, `QueryCache.onError → authActions`.
5. Three hooks wrapping query fns; `useUnreadCount` `refetchOnWindowFocus`/on-focus (no realtime).
6. Mount provider in `App.tsx`.
7. Typecheck (`tsc --noEmit` via `yarn tsc`).

## Todo
- [x] Add react-query dep + jest transform
- [x] data/types.ts, queries.ts, query-keys.ts
- [x] map-api-error.ts (401/403/unknown)
- [x] query-client.tsx + authActions ref
- [x] use-awards / use-kudos-flag / use-unread-count
- [x] Mount QueryClientProvider in App.tsx
- [x] tsc passes

## Success criteria
- `useAwards()` exposes loading/empty/error/refetch (drives TC_GUI_002/003/004, TC_FUN_003).
- `useUnreadCount()` returns number → badge visibility (TC_GUI_005).
- `useKudosFlag()` returns boolean (TC_FUN_011, TC_GUI_004-kudos-hidden).
- Simulated 401 triggers signOut path; 403 triggers AccessDenied path (TC_ACC_003/004).

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Supabase status codes differ from assumption | M×High | `map-api-error.ts` isolated + unit-tested; verify against real expired token |
| react-query untranspiled in jest | M×Low | Add to transformIgnorePatterns whitelist |
| Nav import cycle (data ↔ navigation) | M×Med | authActions ref pattern, set by RootNavigator |

## Security
RLS already enforces row scope (phase 1); client only SELECTs. No tokens logged. No service role.

## Next steps
Unblocks phase 6 integration. AccessDenied screen itself lives in phase 3.
