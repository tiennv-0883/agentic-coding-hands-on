# Phase 03 — Auth Layer (Context/Hook, signIn/signOut, Session, Error Map)

## Context
- Plan: `plan.md` · Clarifications: `clarifications.md`
- Depends on phase-01 (supabase client + google config). Blocks phase-04 (nav gate) and feeds phase-05.

## Overview
- **Priority:** P1 · **Status:** completed
- `AuthProvider` + `useAuth` exposing `session`, `isLoading`, `signInWithGoogle()`, `signOut()`, `errorCode`. Auto-login from persisted session, auth-state subscription, Google→Supabase idToken exchange, error normalization to i18n keys.

## Key insights
- Flow: `GoogleSignin.hasPlayServices()` (no-op iOS) → `GoogleSignin.signIn()` → extract `idToken` → `supabase.auth.signInWithIdToken({ provider:'google', token:idToken })`.
- Auto-login: on mount `supabase.auth.getSession()`; expired token → Supabase auto-refreshes (autoRefreshToken). If refresh fails → session null → Login (TC_FUN_013).
- Subscribe `supabase.auth.onAuthStateChange` to keep session reactive (drives nav gate, TC_ACC_002).
- **Error mapping is the core risk surface.** Map to i18n error keys, NOT raw messages: Google cancel→`error.cancelled` (silent, no inline error); network→`error.network`; Supabase auth reject→`error.auth_failed`; disabled account (Supabase returns specific error / banned user)→`error.account_disabled`; else `error.unknown`.
- Auth layer returns **error codes** (keys), not localized text → i18n layer (phase-05 container) localizes. Keeps auth decoupled from language.

## Data flow
```
signInWithGoogle()
  set isLoading=true; clear errorCode
  → GoogleSignin.signIn() → idToken
  → supabase.signInWithIdToken({google, idToken})
  → onAuthStateChange fires → session set → (nav gate redirects Home)
  catch(e) → mapError(e) → errorCode set (or null if user-cancelled)
  finally isLoading=false
```

## Related code files
**Create:**
- `src/auth/auth-types.ts` (`AuthErrorCode`, `AuthContextValue`)
- `src/auth/map-auth-error.ts` (pure: error → `AuthErrorCode | null`)
- `src/auth/auth-context.tsx` (`AuthProvider`, `useAuth`)
**Modify:** none here.

## Implementation steps
1. `auth-types.ts`: `type AuthErrorCode='error.auth_failed'|'error.network'|'error.account_disabled'|'error.cancelled'|'error.unknown'`; `AuthContextValue={ session, isLoading, errorCode, signInWithGoogle, signOut }`.
2. `map-auth-error.ts`: pure fn. Inspect Google `statusCodes.SIGN_IN_CANCELLED`→null; network codes→`error.network`; Supabase error message/status (banned/disabled)→`error.account_disabled`; generic auth→`error.auth_failed`; fallback `error.unknown`. Heavily unit-tested in phase-06.
3. `auth-context.tsx`:
   - state: `session`, `isLoading` (init true during initial getSession), `errorCode`.
   - mount: `getSession()` → set session; subscribe `onAuthStateChange`; cleanup unsubscribe.
   - `signInWithGoogle`: guard re-entry (if isLoading return) — backs **TC_FUN_008** double-click prevention; full flow per data-flow; try/catch→`mapAuthError`.
   - `signOut`: `GoogleSignin.signOut()` + `supabase.auth.signOut()`; clear session/errorCode.
   - `useAuth()` throws outside provider.
4. `npx tsc --noEmit`.

## Todo
- [x] `auth-types.ts`
- [x] `map-auth-error.ts` pure mapper (all 5 branches)
- [x] `auth-context.tsx` provider: getSession, subscribe, signIn (re-entry guard), signOut
- [x] cleanup unsubscribe on unmount
- [x] `tsc --noEmit` clean

## Success criteria
- Valid Google → session set, no error → **TC_FUN_005/007/009, TC_FUN_011** (first login).
- Persisted valid session auto-loads → **TC_ACC_002, TC_FUN_012**.
- Expired/unrefreshable → session null → **TC_FUN_013**.
- Cancel = no inline error, stays Login → part of **TC_FUN_010** family.
- Network/auth-fail/disabled → correct `errorCode` → **TC_FUN_010/015**.
- `isLoading` true during flow → **TC_FUN_006**; second tap while loading is ignored → **TC_FUN_008**.
- `signOut` clears session → enables **TC_FUN_014** (login after logout).

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Error taxonomy misclassifies (e.g. disabled vs auth_failed) | High×Med | Centralize in `map-auth-error.ts`; exhaustive unit tests phase-06; default `error.unknown` safe |
| Disabled-account signal undocumented in local Supabase | Med×Med | Verify actual error shape via manual test; adjust mapper; fallback unknown still stays on Login |
| onAuthStateChange double-fire causing nav flicker | Low×Med | Idempotent session set; nav gate derives purely from session presence |
| idToken null from GoogleSignin response shape | Med×High | Validate idToken present before Supabase call; null→`error.auth_failed` |

## Security notes
- Never log idToken / access_token. Tokens persisted only via Supabase AsyncStorage adapter.
- `signOut` clears both Google + Supabase sessions to avoid stale token reuse (TC_FUN_014 integrity).

## Next steps
Blocks phase-04. Feeds phase-05. Mapper + provider are phase-06 test targets.
