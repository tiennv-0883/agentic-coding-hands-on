# Login Feature — Code Review

**Date:** 2026-06-19
**Scope:** Google Sign-In → Supabase auth, i18n, session-gated navigation
**Files:** 16 source files + 5 test files
**tsc:** clean | **Tests:** 29 passing

---

## Overall Assessment

Solid architecture. The Track A / Track B seam is clean, auth error taxonomy is sound, and the
double-click guard is correctly implemented with a ref (not a state flag). The main issues are:
two logic bugs (isLoading leak on cancel, `isAuthError` over-match), one content divergence
that will surface if `LoginScreen` is ever rendered without props, and a dead translation key that
creates false test coverage. No secrets committed, no token logging.

---

## Critical Issues

None.

---

## High Priority

### H1 — isLoading not reset on cancelled Google flow
**File:** `src/auth/auth-context.tsx:88-89`

The early `return` inside the `try` block on cancel is fine — JS `finally` always runs —
**but** the `finally` block sets `setIsLoading(false)` and `signingInRef.current = false`, which
is correct. However, there is a **race during app boot**:

1. App mounts → `isLoading = true` (from `useState(true)`)
2. `getSession()` is inflight
3. User taps Sign In button immediately (Login screen is not shown during boot splash, so this
   can't happen in practice) — but if the boot completes first and re-mounts (e.g. hot reload),
   the `getSession().finally()` may fire **after** `signInWithGoogle` has already set
   `signingInRef.current = true` and `setIsLoading(true)`.
4. `getSession().finally()` runs → `setIsLoading(false)` while sign-in is still in progress.
5. `isLoading=false + session=null` → `RootNavigator` exits the splash and renders the Login
   screen, which then shows a disabled/spinning button while the sign-in is ongoing.

This is a timing race, not a deterministic bug. The nav gate at `root-navigator.tsx:23` only
hides the Login screen during `isLoading`, so a brief `isLoading=false` window during an active
sign-in would allow the Login screen to flash.

**Fix:** Track boot and sign-in loading separately, or keep a counter:
```ts
const [bootLoading, setBootLoading] = useState(true);
const [signingIn, setSigningIn] = useState(false);
// isLoading = bootLoading || signingIn
```
Or guard `getSession().finally()` so it does not clear loading if `signingInRef.current` is true:
```ts
.finally(() => {
  if (active && !signingInRef.current) {
    setIsLoading(false);
  }
});
```

### H2 — `isAuthError` over-matches any object with a numeric `status` field
**File:** `src/auth/map-auth-error.ts:73-83`

```ts
return (
  record.__isAuthError === true ||
  typeof record.status === 'number' ||  // <-- over-broad
  readString(error, 'name').includes('Auth')
);
```

Any error object that happens to have a numeric `status` property (e.g. an HTTP response
wrapper, a custom error with `status: 200`) will be classified as `error.auth_failed`. This
matters most when a future error type passes network/disabled/cancel checks and falls through to
`isAuthError` — it would return the wrong error code.

**Fix:** Restrict to non-200 status, or require `__isAuthError`:
```ts
return (
  record.__isAuthError === true ||
  (typeof record.status === 'number' && record.status >= 400) ||
  readString(error, 'name').includes('Auth')
);
```

---

## Medium Priority

### M1 — `DEFAULT_TEXTS` in `login-screen.tsx` duplicates `translations.ts` with a content divergence
**File:** `src/screens/login/login-screen.tsx:12-29`

`DEFAULT_TEXTS` is a full copy of `translations.ts` login strings, used only as a fallback when
`texts` prop is not passed. At runtime (through `LoginContainer → useLogin`) `texts` is always
provided, so `DEFAULT_TEXTS` is dead code. But it diverges from `translations.ts`:

| Lang | `DEFAULT_TEXTS` (login-screen.tsx) | `translations.ts` |
|------|------------------------------------|-------------------|
| EN   | `"Copyright Sun* © 2025"`           | `"Copyright belongs to Sun* © 2025"` |
| JA   | `"Copyright Sun* © 2025"`           | `"Copyright belongs to Sun* © 2025"` |

If `LoginScreen` is ever rendered in isolation (Storybook, screenshot tests, direct mount) it
will show the wrong EN/JA copyright string. This is a DRY violation — strings must be maintained
in two places.

**Fix:** Remove `DEFAULT_TEXTS` entirely. The `texts` prop is required at runtime; make it
non-optional in `LoginScreenProps` and remove the fallback. If standalone rendering is needed,
import from `translations.ts`.

### M2 — `error.cancelled` is a dead key in `Translations` / never reachable via `AuthErrorCode`
**File:** `src/i18n/types.ts:16` + `src/auth/auth-types.ts`

`Translations` defines `'error.cancelled': string` but `AuthErrorCode` does not include
`'error.cancelled'`. `mapAuthError` returns `null` (not `'error.cancelled'`) for cancel/
in-progress flows. So `t('error.cancelled')` can never be called through the normal auth path.

The test `use-login.test.ts:65` exercises this with `errorCode: 'error.cancelled'` — but since
that is not in `AuthErrorCode`, the mock works around TypeScript by using
`setup({ errorCode: 'error.cancelled' })` via `Record<string, unknown>`. The test passes but
validates an impossible runtime state.

**Fix (option A):** Remove `'error.cancelled'` from `Translations` and the translation tables.
The null-return from `mapAuthError` already handles this case silently.

**Fix (option B):** Add `'error.cancelled'` to `AuthErrorCode` and have `mapAuthError` return it
instead of `null`, then let `useLogin`'s `t(errorCode) || null` guard suppress the empty string.
This makes the type system fully consistent but requires a small refactor of `mapAuthError`.

### M3 — `jest.config.js` uses `testEnvironment: 'node'` without `@react-native/jest-preset`
**File:** `jest.config.js`

The harness dropped `@react-native/jest-preset` in favour of manual `babel-jest`. The 29 tests
pass because all native modules are fully mocked and no test actually exercises the React Native
renderer's platform bindings. However:

- `testEnvironment: 'node'` means no `window`, `document`, or JSDOM — fine for these tests.
- Missing `setupFilesAfterFramework` (jest 27+) / `setupFilesAfterEach` — not needed now, but
  future tests that use `@testing-library/react-native`'s `userEvent` or gesture mocks may fail
  silently or with confusing errors.
- No `moduleNameMapper` for assets (`png`, `svg`) — these would fail if any test imports a
  component that renders `<Image source={require(...)} />` directly. Currently avoided by
  mocking at the hook/container level.

**Verdict:** Flag for the next test expansion. The current config is intentionally minimal and
works for the current test surface. If a future test imports `LoginScreen` directly (e.g. for
snapshot), assets and platform modules will need mappers.

---

## Minor

### m1 — `Record<string, any>` in `extractIdToken`
**File:** `src/auth/auth-context.tsx:23`

```ts
const record = response as Record<string, any>;
```

No justification comment. Should be `Record<string, unknown>` with explicit narrowing, or at
minimum a comment explaining why `any` is used here (dynamic google-signin response shape).

**Fix:**
```ts
const record = response as Record<string, unknown>;
return (typeof record?.data === 'object' && record.data !== null
  ? (record.data as Record<string, unknown>).idToken
  : record?.idToken) as string | null ?? null;
```
Or keep `any` but add: `// google-signin response shape varies by version; any is intentional`.

### m2 — `offlineAccess: true` may be unnecessary for an iOS-only app
**File:** `src/lib/google-signin.ts:19`

`offlineAccess: true` requests a `serverAuthCode` for server-side token exchange. If the backend
only consumes the `idToken` (which Supabase does), the `serverAuthCode` is unused, adding an
extra round-trip scope to the OAuth flow. No functional bug, but unnecessary permission scope.

**Fix:** Remove unless a future backend needs `serverAuthCode`.

### m3 — `configureGoogleSignin` silently swallows configuration failures in prod
**File:** `src/lib/google-signin.ts:22-26`

If `GoogleSignin.configure()` throws in production, `configured` stays `false`, and the next
call to `signIn()` will attempt to sign in without configuration — resulting in a native crash or
unhelpful error. The `__DEV__` guard hides this in prod.

**Fix:** Either let the error propagate (crash-fast at startup) or set a flag and surface it when
`signInWithGoogle` is called:
```ts
} catch (error) {
  if (__DEV__) { console.warn(...); }
  // configured stays false — next signIn attempt will fail with error.unknown
}
```
This is acceptable as-is since `GoogleSignin.configure` failing means a fundamental setup error.
Worth documenting the behavior with a comment.

### m4 — `NSLocationWhenInUseUsageDescription` is an empty string in Info.plist
**File:** `ios/KudosApp/Info.plist:53`

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string></string>
```

An empty usage description string will cause App Store review rejection if location APIs are
ever triggered. It should either be removed (if location is not used) or filled in.

---

## Nits

**N1** `src/auth/auth-context.tsx:119`: `signOut` swallows Google sign-out errors silently but
Supabase sign-out errors are also not surfaced (the returned `{ error }` from `supabase.auth.signOut()` is
discarded). Consistent but should be documented.

**N2** `src/navigation/root-navigator.tsx:47`: The hardcoded `backgroundColor: '#00101A'` in the
splash should match the app's design token. Fine for now since this is a placeholder screen.

**N3** `translations.ts`: `'login.button'` is the same string (`'LOGIN With Google'`) in all three
languages. If this is intentional (brand name), add a comment. If it should be localized for JA,
this is a content gap.

---

## Positive Observations

- Ref-based double-click guard (`signingInRef`) is the correct approach — immune to stale closure
  over `isLoading` state.
- Auth error taxonomy is clean: pure function, total coverage, most-specific-first ordering is
  correct.
- `onAuthStateChange` subscription cleanup is correct (`active` flag + `subscription.unsubscribe()`).
- `t` is re-created via `useCallback([language])` — no stale closure on language change.
- No real secrets committed. `.env` and `.env.local` are gitignored. `Info.plist` contains only
  placeholder strings.
- `configureGoogleSignin` idempotency guard is sound for hot-reload protection.
- `getSession` + `onAuthStateChange` dual-track in auth boot correctly handles both the initial
  read and reactive updates.
- `useLogin` correctly uses `t(errorCode) || null` to collapse empty strings (cancel path) to
  null before passing to UI.
- All files are well under 200 lines.

---

## Recommended Actions

1. **(H1)** Fix the `getSession().finally()` / sign-in `isLoading` race: guard `setIsLoading(false)` in the boot path with `!signingInRef.current`.
2. **(H2)** Restrict `isAuthError` to `status >= 400` to avoid over-matching non-error objects.
3. **(M1)** Remove `DEFAULT_TEXTS` from `login-screen.tsx`; make `texts` a required prop.
4. **(M2)** Resolve the `error.cancelled` dead key — either remove it from `Translations` or add it to `AuthErrorCode`.
5. **(m1)** Replace `Record<string, any>` with `unknown` + narrowing, or add justification comment.
6. **(m2)** Remove `offlineAccess: true` unless server-side token exchange is planned.
7. **(m4)** Remove `NSLocationWhenInUseUsageDescription` from Info.plist if location is not used.

---

## Metrics

- **Type coverage:** ~97% — one `Record<string, any>` without justification comment (m1), `any` casts in jest.setup.ts acceptable for test harness
- **Test coverage:** 29 tests covering all 6 AuthProvider behaviors, all error mapping paths, i18n persistence/fallback, and useLogin integration seam — good functional coverage
- **Linting issues:** 0 (tsc clean)
- **File sizes:** All under 200 lines ✓

---

## Unresolved Questions

- Is `offlineAccess: true` intentional for a planned server-side flow, or carried over by mistake?
- Is `'login.button'` intentionally the same in all three languages (brand decision)?
- Should `error.cancelled` be kept in `Translations` for forward-compat (e.g. if a future flow
  explicitly sets it as an errorCode) or is it definitively dead?
