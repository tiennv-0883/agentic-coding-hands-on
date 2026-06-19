# Phase 05 — Integration: Container/use-login Wires UI to Auth + i18n

## Context
- Plan: `plan.md` · Clarifications: `clarifications.md`
- **Cross-track integration phase.** Depends on phase-02 (i18n), phase-03 (auth), phase-04 (nav) AND Track A UI (`src/screens/login/login-screen.tsx` exporting `LoginScreenProps`).
- This is the ONLY phase that consumes Track A output. No hard merge — wires whenever both sides ready.

## Overview
- **Priority:** P1 · **Status:** completed
- Build `use-login` hook + `login-container.tsx` that supply `LoginScreenProps` to the existing presentational `<LoginScreen/>`: map auth state→`isLoading`/`onGoogleLogin`, i18n→`texts`/`selectedLanguage`/`onLanguageChange`, auth `errorCode`→localized `errorMessage`.

## UI integration contract (consumed)
`LoginScreenProps`: `{ onGoogleLogin:()=>void; isLoading:boolean; selectedLanguage:'VN'|'EN'|'JA'; onLanguageChange:(lang)=>void; texts:{description,copyright,buttonLabel}; errorMessage?:string|null }`.

## Key insights
- Container is the single mapping point between auth `errorCode` (i18n key) → `t(errorCode)` localized string. `error.cancelled`/null → pass `errorMessage:null` (no inline error, TC cancel path).
- `texts` built from `t('login.description'|'login.copyright'|'login.button')` so language change re-renders (TC_FUN_004).
- `selectedLanguage`/`onLanguageChange` proxy directly to `useTranslation()` language + setLanguage → persists (phase-02).
- `onGoogleLogin` → `useAuth().signInWithGoogle()`. `isLoading` → `useAuth().isLoading`. Double-click guard already in auth layer (TC_FUN_008).
- Container imports UI's `Language` type to guarantee prop compatibility; if i18n `Language` diverges, reconcile here (single point).

## Data flow
```
useTranslation → language, setLanguage, t
useAuth → isLoading, errorCode, signInWithGoogle
use-login() assembles LoginScreenProps:
  texts        = { description:t('login.description'), copyright:t('login.copyright'), buttonLabel:t('login.button') }
  selectedLang = language
  onLanguageChange = setLanguage
  isLoading    = auth.isLoading
  onGoogleLogin= auth.signInWithGoogle
  errorMessage = errorCode && errorCode!=='error.cancelled' ? t(errorCode) : null
login-container renders <LoginScreen {...props}/>
```

## Related code files
**Create:**
- `src/screens/login/use-login.ts` (hook returning `LoginScreenProps`) — Track B owns this file
- `src/screens/login/login-container.tsx` (renders `<LoginScreen {...useLogin()}/>`)
**Modify:**
- `src/navigation/root-navigator.tsx` (Login route → `LoginContainer` instead of placeholder)
**MUST NOT touch:** `login-screen.tsx`, `login-screen.styles.ts`, `components/*` (Track A).

## Implementation steps
1. Confirm Track A's exported `LoginScreenProps` + `Language` signature matches contract (read file, do not edit).
2. `use-login.ts`: consume `useTranslation` + `useAuth`; assemble props per data-flow; memoize callbacks. Reconcile `Language` types if needed.
3. `login-container.tsx`: `export function LoginContainer(){ return <LoginScreen {...useLogin()} /> }`.
4. Point nav Login route at `LoginContainer`.
5. Finalize `App.tsx` provider order: `SafeAreaProvider > I18nProvider > AuthProvider > RootNavigator`.
6. `npx tsc --noEmit`; run iOS sim full flow.

## Todo
- [x] Verify Track A `LoginScreenProps` compatibility (read-only)
- [x] `use-login.ts` assembles all 6 props
- [x] errorCode→localized errorMessage (cancel/null → null)
- [x] `login-container.tsx`
- [x] nav route → LoginContainer
- [x] App.tsx final provider tree
- [x] `tsc --noEmit` clean; manual end-to-end

## Success criteria
- Tap Google → loading → success → Home → **TC_FUN_005/006/007/009**.
- Second tap during loading ignored → **TC_FUN_008**.
- Failure/network/disabled → localized inline error, stays Login → **TC_FUN_010/015**.
- Language switch updates label+flag (UI) AND description+copyright (texts) → **TC_FUN_002/003/004**.
- Cancel → no inline error → cancel path of **TC_FUN_010**.
- First login & after-logout both reach Home → **TC_FUN_011/014**.

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Track A prop signature drift (optional vs required) | Med×Med | Read actual file at step 1; container adapts; TS compile catches mismatch |
| `Language` type mismatch i18n vs UI | Med×Med | Reconcile in `use-login.ts` (single mapping point) |
| Track A not finished when Track B ready | Med×Low | UI already exists in repo; if absent, container temporarily uses local stub matching contract |
| Stale `texts` not re-rendering on lang change | Low×Med | Derive texts from `t` each render (no caching across language) |

## Security notes
- No tokens surfaced to UI; only boolean/string props cross boundary.
- Error strings localized, generic — no raw backend error leaked to user.

## Next steps
Feeds phase-06 (tests exercise use-login mapping). Completes Track A↔B integration.
