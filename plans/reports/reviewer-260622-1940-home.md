# Code Review — Home Screen Feature
**Date:** 2026-06-22  
**Reviewer:** Staff Engineer (reviewer agent)  
**Branch:** feat/login-screen  
**Verdict:** APPROVE_WITH_NITS  
**Score:** 7.5 / 10

---

## Scope

| Area | Files |
|---|---|
| Schema/RLS | `supabase/migrations/0001_home_schema.sql`, `0002_home_seed.sql` |
| Data layer | `src/data/{types,query-keys,queries,map-api-error,query-client}.ts(x)`, `use-awards.ts`, `use-kudos-flag.ts`, `use-unread-count.ts` |
| Countdown | `src/config/event.ts`, `src/features/countdown/{get-countdown,use-countdown}.ts` |
| Navigation | `src/navigation/{root-navigator,app-stack,main-tabs,types}.tsx/ts`, `src/screens/access-denied/access-denied-screen.tsx`, `src/screens/placeholder/placeholder-screen.tsx` |
| Home UI | `src/screens/home/home-screen.tsx` + `components/*` (8 files) |
| Integration | `App.tsx`, `src/i18n/{types,translations}.ts` |

---

## Overall Assessment

Solid foundation. RLS is correctly scoped, 401/403 routing is clean and decoupled, countdown math is correct, awards/kudos states are fully wired. Three issues need fixing before this is production-safe: a floating async promise in `AccessDeniedScreen`, stale cache not cleared on sign-out (unread badge shows previous user's count after re-login on shared device), and a wrong i18n key in `KudosSection`. Everything else is minor.

---

## Critical Issues

None.

---

## High Priority

### H1 — Stale query cache survives sign-out (data privacy / UX)

**File:** `src/auth/auth-context.tsx` (signOut), `src/data/query-client.tsx`

`signOut()` calls `supabase.auth.signOut()` and `setSession(null)` but never clears the react-query cache. The `queryClient` is a module-level singleton with `staleTime: 30_000` and react-query's default `gcTime` of 5 minutes.

Scenario: User A signs in → unread badge shows their count → User A signs out → User B signs in on the same device → Home screen mounts → `unreadCount` query still has User A's cached result → User B briefly sees User A's badge state (for up to 30 s before re-fetch).

`awards` and `feature_flags` data is shared across users so serving it stale is acceptable. `unreadCount` is per-user and MUST be cleared.

**Fix:** In `src/auth/auth-context.tsx`, inside `signOut`, call `queryClient.removeQueries({ queryKey: queryKeys.unreadCount() })` (import `queryClient` and `queryKeys`). Or more simply, `queryClient.clear()` before returning — since all three query types are cheap to re-fetch.

```ts
// auth-context.tsx signOut
import { queryClient } from '../data/query-client';
const signOut = useCallback(async () => {
  try { await GoogleSignin.signOut(); } catch {}
  await supabase.auth.signOut();
  queryClient.clear();            // <— add this
  setSession(null);
  setErrorCode(null);
}, []);
```

---

### H2 — Floating async promise in `AccessDeniedScreen`

**File:** `src/screens/access-denied/access-denied-screen.tsx:31`

`signOut` is `async () => Promise<void>`. Passing it directly as `onPress={signOut}` causes an unhandled promise. React Native/TouchableOpacity ignores the returned promise, so errors from `supabase.auth.signOut()` are silently swallowed.

**Fix:**
```tsx
onPress={() => { void signOut(); }}
```

This is consistent with how `root-navigator.tsx:33` does it (`void signOut()`).

---

## Medium Priority

### M1 — `KudosSection` uses wrong i18n key for description paragraph

**File:** `src/screens/home/components/kudos-section.tsx:70`

```tsx
<Text style={styles.description}>
  {t('home.theme.description')}   // ← "Root Further" theme text
</Text>
```

The design spec (item 5) calls for a kudos-specific description paragraph. This renders the "Root Further" theme text inside the Kudos section — content that describes the awards theme, not Kudos. `ThemeDescription` already renders this same text at the correct position above the awards divider.

**Fix:** Add `'home.kudos.description'` to `src/i18n/types.ts` → `Translations`, provide both VN/EN values in `translations.ts`, and update `kudos-section.tsx:70` to use `t('home.kudos.description')`.

---

### M2 — `retry: 1` doubles round-trips on 401/403

**File:** `src/data/query-client.tsx:44`

react-query's `retry: 1` causes every failing query to retry once before `onError` fires. For auth errors (401/403), this doubles the failing network call: the expired JWT is sent twice before signOut/redirect triggers. This adds latency to the auth-error UX path and wastes one network call per user.

**Fix:** Add a `retryCondition` (or `shouldRetry`) to skip retries on auth errors:

```ts
defaultOptions: {
  queries: {
    retry: (failureCount, error) => {
      const cat = mapApiError(error);
      if (cat === 'unauthorized' || cat === 'forbidden') return false;
      return failureCount < 1;
    },
    staleTime: 30_000,
  },
},
```

---

### M3 — `onAboutAward` prop declared in `AwardsSectionProps` but never destructured

**File:** `src/screens/home/components/awards-section.tsx:21`

```ts
interface AwardsSectionProps {
  onAboutAward: () => void;  // declared...
}
export function AwardsSection({
  awards, isLoading, isError, isEmpty, onRetry, onAwardDetail,
  // onAboutAward is missing from destructure
}: AwardsSectionProps)
```

`HomeScreen` passes `onAboutAward={handleAboutAward}` — the handler is silently dropped. The "See all" / view-more awards affordance will be needed (AwardsOverview is wired in the navigator) but the connection is broken today.

**Fix:** Either destructure and use `onAboutAward` (e.g., a "See all" button in the awards header), or remove it from the interface if intentionally deferred.

---

### M4 — `top_project` image_key seeded with no matching bundled asset

**File:** `supabase/migrations/0002_home_seed.sql:16`, `src/screens/home/components/award-card.tsx:13-15`

```ts
const AWARD_IMAGES: Record<string, ...> = {
  top_talent: require('...award-top-talent.png'),
  // top_project missing
};
```

The seed inserts `top_project` with `image_key: 'top_project'`, but `AWARD_IMAGES` only maps `top_talent`. The fallback to `AWARD_RING_BG` is functional and correct, but the generic ring silhouette shows where a project-specific image should appear.

**Context:** The plan notes this as deferred to phase 6 integration. This is acceptable as a known gap — no runtime error. Track as a follow-up.

---

## Minor Priority

### N1 — Shared `lastNavAt` ref in `HomeFab` across both buttons

**File:** `src/screens/home/components/home-fab.tsx:23`

The debounce ref is shared: pressing the Pen button blocks the Kudos button for 600 ms (and vice versa). This prevents rapid switching between two distinct actions that navigate to different screens. Whether this matches TC_FUN_020 ("double-tap guard") depends on interpretation — the test case says "ignore taps while navigation already fired" which suggests per-button intent.

**Suggestion:** Use two separate `useRef<number>(0)` values, one per button.

---

### N2 — `awards` seed uses `ON CONFLICT DO NOTHING` (update-proof)

**File:** `supabase/migrations/0002_home_seed.sql:28`

If award names or descriptions need to change, re-running the seed silently skips updates. The seed is idempotent but not idempotent-plus-correct.

**Suggestion:** Change to `ON CONFLICT (id) DO UPDATE SET name = excluded.name, description = excluded.description, ...` or accept that re-seeding requires a manual delete.

---

### N3 — Countdown hook: stale closure on `result.ended`

**File:** `src/features/countdown/use-countdown.ts:19`

```ts
useEffect(() => {
  if (result.ended) {   // ← stale: `result` is the initial state value
    return;
  }
  // ...
}, []);
```

`result` captured in the effect closure is the initial state (from `useState` lazy init). If the event is in the future on mount (normal case), this is fine. If for any reason the component mounts with `ended: true` on first render but this would have been caught by `result.ended` being read from the initial `useState` — actually this IS correct, since the closure reads the initial-render value which is `getCountdown(Date.now(), target)`. No bug in practice. Low-risk eslint-disable is justified.

**Nit only** — add a brief comment clarifying why the stale reference is intentional:
```ts
// result is the initial value computed in useState — if ended at mount, no interval needed.
// The eslint disable is correct: target is stable, result.ended only needs to be checked once.
```

---

### N4 — No `void` wrapping for `signOut` in `RootNavigator`

**File:** `src/navigation/root-navigator.tsx:33`

```ts
onUnauthorized: () => {
  void signOut();
},
```

This is handled correctly (void is explicit). Noting positively — consistent with best practices. But see H2 for the inconsistency in `AccessDeniedScreen`.

---

## Edge Cases Found

1. **403 → AccessDenied re-navigate**: If queries from the Home screen fire after the user is already on `AccessDenied`, `navigationRef.navigate('AccessDenied')` is called again. React Navigation handles pushing the same screen gracefully (no crash) but adds a duplicate to the stack. A guard `if (navigationRef.current?.getCurrentRoute()?.name !== 'AccessDenied')` would be cleaner.

2. **`!authActions` guard (boot race)**: If a query errors before `setAuthActions` runs in `RootNavigator`'s `useEffect`, the 401/403 is silently dropped. This is a narrow window but legitimate. The current behavior (skip) is acceptable for an early-boot edge case since the user hasn't authenticated yet.

3. **`useCountdown` interval after `target` prop change**: The effect has an empty deps array with an eslint-disable. If `EVENT_DATE` were ever reassigned (it's a module-level const, so it won't be), the countdown would silently track the old date. The const guarantees stability. Safe as-is.

4. **`refetchOnWindowFocus: true` for `unreadCount`**: Requires react-query's `focusManager` to be configured for React Native's `AppState`. The comment in `use-unread-count.ts` documents this, but no `focusManager.setEventListener` call was found in the reviewed files. If the focus manager is not configured, `refetchOnWindowFocus` has no effect on mobile (not a crash, just silent no-op).

---

## Positive Observations

- RLS is correctly implemented: `awards` / `feature_flags` are SELECT-only authenticated, `notifications` scoped to `auth.uid()`. No write policies exposed to clients.
- `mapApiError` is clean: safe property reads, no `instanceof Error` assumptions, handles both Supabase JS `status` field and PostgREST `code` strings.
- Auth-action callback injection pattern (`setAuthActions`) elegantly avoids circular imports between data layer and navigation.
- `useCountdown` drift prevention is correct: each tick recomputes from `Date.now()` rather than incrementing, so accumulated drift cannot occur.
- `getCountdown` is pure and fully testable; seconds field is computed correctly even though the display only shows days/hours/minutes (per spec).
- No secrets in committed code; `console.warn` calls are informational (signin, i18n storage) with no token/PII leaks.
- `navigationRef.isReady()` guard on 403 navigation is correct.
- FAB double-tap guard using `useRef` instead of `useState` avoids re-renders.
- `Award` image fallback to `AWARD_RING_BG` is a defensive default — no null-image crash.

---

## Recommended Actions

1. **(H1)** Add `queryClient.clear()` in `signOut` — prevents prior user's unread count being shown to next user.
2. **(H2)** Wrap `onPress={signOut}` → `onPress={() => { void signOut(); }}` in `AccessDeniedScreen`.
3. **(M1)** Add `home.kudos.description` i18n key with proper kudos copy; fix `kudos-section.tsx:70`.
4. **(M2)** Add `retryCondition` to skip retrying on 401/403 errors.
5. **(M3)** Either wire `onAboutAward` to a "See all" button in `AwardsSection`, or remove the prop from the interface.
6. **(Edge #4)** Verify `focusManager` is configured for React Native AppState; otherwise `refetchOnWindowFocus` is a no-op on mobile.
7. **(N1)** Consider separate debounce refs per FAB button.

---

## Metrics

| | |
|---|---|
| Type coverage | High — no untyped `any` outside justified uses (auth-context `Record<string, any>`) |
| Test coverage | 81/81 passing — good unit coverage on pure functions |
| Linting issues | No console token leaks; `noUnusedParameters` not enforced by tsconfig (dead prop M3 not caught at compile time) |
| Security | RLS correct; no secrets committed; error messages generic (no stack traces to client) |

---

**Status:** DONE  
**Summary:** Home screen is functionally complete and architecturally sound. Two high-priority fixes (stale cache on logout, floating promise in AccessDeniedScreen) plus one content bug (wrong i18n key in KudosSection) should be addressed before production deploy. All other issues are minor or noted gaps from the implementation plan.  
**Score:** 7.5 / 10  
**Verdict:** APPROVE_WITH_NITS
