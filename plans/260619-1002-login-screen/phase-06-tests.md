# Phase 06 — Tests (Auth Hook, i18n, Error Map; Mocks)

## Context
- Plan: `plan.md` · Clarifications: `clarifications.md`
- Depends on phase-03 (auth) + phase-05 (container). jest preset already configured (`@react-native/jest-preset`).

## Overview
- **Priority:** P1 · **Status:** completed
- Jest unit tests for the behavior layer: pure error mapper, i18n resolution/persistence, auth hook flows, container prop mapping. Mock `supabase` + `@react-native-google-signin/google-signin` + AsyncStorage. No real network. No fake passing — tests assert real logic.

## Key insights
- `map-auth-error.ts` is pure → highest-value, fastest tests; cover all 5 branches + cancel→null.
- Auth hook tests use `@testing-library/react-native` `renderHook` with mocked supabase/google modules.
- AsyncStorage: use official `@react-native-async-storage/async-storage/jest/async-storage-mock`.
- Test the SEAM, not the UI layout (Track A owns its own visual tests).

## Test matrix
| Target | Type | Cases | TC IDs |
|--------|------|-------|--------|
| `map-auth-error` | unit (pure) | cancel→null, network→error.network, disabled→error.account_disabled, generic→error.auth_failed, unknown→error.unknown, null-idToken→error.auth_failed | TC_FUN_010/015 |
| i18n `t` + translations | unit | VN/EN/JA resolution; default VN; missing-key behavior | TC_FUN_002/003 |
| i18n persistence | unit | save→load roundtrip; corrupt/missing→VN fallback | TC_FUN_004 (persist) |
| `useAuth` signIn success | integration | mocked google idToken + supabase ok → session set, isLoading toggles | TC_FUN_005/006/007/009/011 |
| `useAuth` signIn failure | integration | supabase reject → errorCode set, session null | TC_FUN_010/015 |
| `useAuth` double-click guard | integration | second call while loading is no-op | TC_FUN_008 |
| `useAuth` auto-login | integration | getSession returns session → state populated | TC_ACC_002/TC_FUN_012 |
| `useAuth` expired | integration | getSession null → session null | TC_FUN_013 |
| `useAuth` signOut | integration | clears session + calls both signOuts | TC_FUN_014 |
| `use-login` mapping | unit | errorCode→localized text; cancel/null→null; texts from t | TC_FUN_004/010 |

## Related code files
**Create:**
- `src/auth/__tests__/map-auth-error.test.ts`
- `src/auth/__tests__/auth-context.test.tsx`
- `src/i18n/__tests__/i18n-context.test.tsx`
- `src/i18n/__tests__/translations.test.ts`
- `src/screens/login/__tests__/use-login.test.ts`
- `jest.setup.ts` (mocks for google-signin + AsyncStorage) + wire via `setupFiles` in `jest.config.js`
**Modify:**
- `jest.config.js` (add `setupFiles`/`setupFilesAfterEnter`, transformIgnorePatterns for ESM RN deps if needed)
- `package.json` devDeps

## Deps to add
`@testing-library/react-native`, `@testing-library/jest-native` (optional matchers).

## Implementation steps
1. Install testing-library deps.
2. `jest.setup.ts`: mock `@react-native-google-signin/google-signin` (configure/signIn/signOut/hasPlayServices, statusCodes); use AsyncStorage jest mock; mock `src/lib/supabase` per-test via `jest.mock`.
3. `jest.config.js`: add setup + `transformIgnorePatterns` allowing `@supabase`, `@react-native-google-signin` transform.
4. Write `map-auth-error.test.ts` (all branches).
5. Write `translations.test.ts` (VN/EN/JA keys present + resolve).
6. Write `i18n-context.test.tsx` (default VN, setLanguage persists, load on mount, corrupt→VN).
7. Write `auth-context.test.tsx` (success/failure/guard/auto-login/expired/signOut).
8. Write `use-login.test.ts` (prop mapping incl. error localization).
9. `npm test` — all green. `npx tsc --noEmit`.

## Todo
- [x] Install testing-library
- [x] `jest.setup.ts` mocks + config wiring
- [x] map-auth-error tests (6 branches)
- [x] translations tests
- [x] i18n-context tests (default/persist/fallback)
- [x] auth-context tests (6 flows)
- [x] use-login mapping tests
- [x] `npm test` green + `tsc --noEmit` clean

## Success criteria
- All listed matrix cases pass; every TC ID above has ≥1 asserting test.
- No mocked test masks real logic (mocks only at module boundary: network/native).
- `npm test` exits 0; no skipped/forced-pass tests.

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| RN ESM deps break jest transform | High×Med | `transformIgnorePatterns` whitelist; preset handles most |
| Async act() warnings in hook tests | Med×Low | `waitFor`/`act` from testing-library |
| Over-mocking hides real bugs | Med×High | Keep mapper pure-tested unmocked; mock only network/native edges |

## Security notes
- Tests must not contain real anon keys / client IDs — use dummy fixtures.
- Assert tokens never logged (spy on console in signIn test if feasible).

## Next steps
Final phase. On green → Track B complete; integrated build ready for QA against all 20 TCs.
