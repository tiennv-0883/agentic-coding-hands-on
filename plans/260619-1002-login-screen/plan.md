---
title: "[iOS] Login Screen — Backend/Behavior Logic (Track B)"
description: "Google Sign-In → Supabase auth, i18n VN/EN/JA, session-gated navigation, inline errors — wired to existing Login UI."
status: completed
priority: P1
effort: 11h
branch: main
tags: [ios, auth, supabase, google-signin, i18n, navigation, react-native]
created: 2026-06-19
---

# [iOS] Login Screen — Backend Track (B)

Backend/behavior logic for the Login screen. UI presentational layer (`src/screens/login/*`) already exists and exports `LoginScreenProps`. This track makes login WORK: Google OAuth → Supabase session, i18n, session-gated nav, inline errors. **No UI layout work here.**

## Locked decisions
See `clarifications.md`. Auth = native Google Sign-In → `supabase.auth.signInWithIdToken`. Backend = local Supabase via env. Nav = react-navigation native-stack, session-gated. i18n = lightweight custom, AsyncStorage-persisted, default VN. Errors inline.

## UI integration contract (provided by existing UI)
`LoginScreenProps`: `{ onGoogleLogin, isLoading, selectedLanguage, onLanguageChange, texts:{description,copyright,buttonLabel}, errorMessage? }`. Container (phase-05) supplies these.

## Phases
| # | Phase | Status | Effort | Depends on |
|---|-------|--------|--------|-----------|
| 01 | Deps + env + Supabase client + Google config | completed | 2.5h | — |
| 02 | i18n (translations, context/hook, persistence) | completed | 1.5h | — (parallel w/ 01) |
| 03 | Auth layer (context/hook, signIn/signOut, error map) | completed | 2.5h | 01 |
| 04 | Navigation (root navigator, session gate, Home+logout) | completed | 1.5h | 03 |
| 05 | Integration — container/use-login wires UI to auth+i18n | completed | 1.5h | 02,03,04 + UI(Track A) |
| 06 | Tests (auth hook, i18n, error map; mocks) | completed | 1.5h | 03,05 |

## Dependency graph
```
01 ─┐            ┌─ 04 ─┐
    ├─ 03 ──────┤      ├─ 05 ─ 06
02 ─┘            └──────┘
(02 parallel-runnable w/ 01; UI Track A parallel w/ all; integrates at 05)
```

## Key cross-track contract
- Track A owns `src/screens/login/login-screen.tsx` + `components/*` — Track B MUST NOT edit these.
- Track B owns everything else (config/, i18n/, auth/, navigation/, container).
- Integration boundary = phase-05 `use-login.ts` consuming Track A's `LoginScreenProps`.
- `Language` type ('VN'|'EN'|'JA') is the shared vocabulary; Track B re-exports/aligns to UI's `Language`.

## Global risks
- **react-native-svg** used by UI but absent from deps → build fails. Owner: Track A. Track B flags only. (Likelihood Med, Impact High)
- **New Arch enabled** (`RCTNewArchEnabled=true`) — verify all native modules support it. (Med/High)
- **Local Supabase reachability** from iOS sim (`localhost:54321`) — ATS already allows local networking. (Low/Med)
- **No secrets in git** — env via gitignored `.env` + committed `.env.example`. (Low/High)

## Files NOT to touch (Track A ownership)
`src/screens/login/login-screen.tsx`, `src/screens/login/login-screen.styles.ts`, `src/screens/login/components/*`, `src/components/icons/google-icon.tsx`.

## Implementation Outcome

**Status:** Completed. All 6 phases delivered with full backend logic, UI integration, and test coverage.

**What was built:** Complete auth flow (Google Sign-In → Supabase session), multi-language i18n (VN/EN/JA), session-gated navigation (Login↔Home), error handling with i18n keys, and persistence across app restarts. Auth context + provider manages state; map-auth-error normalizes errors to keys; i18n-context handles translations + AsyncStorage persistence; root navigator gates routes by session presence; use-login container maps backend state to UI props.

**Test results:** 29/29 Jest tests pass. All phases tested: error mapper (6 branches), translations (VN/EN/JA), i18n persistence, auth flows (signIn success/failure, auto-login, expired, signOut, double-click guard), and container prop mapping.

**Code review:** 8.2/10 (APPROVE_WITH_NITS). Both High findings fixed: (1) `isLoading` race condition in auth-context.tsx — added boot guard to prevent sign-in during initial getSession; (2) `isAuthError` status check in map-auth-error.ts — restricted to HTTP status ≥400 to avoid false positives.

**Manual setup required (not code gaps):**
- Fill `.env` with real local Supabase URL + anon key (from `supabase status` output).
- Add Google Web Client ID + iOS Client ID to `.env` (from Supabase Google provider config).
- Update `ios/KudosApp/Info.plist` with reversed iOS client ID URL scheme in `CFBundleURLTypes` and `GIDClientID` string value.
- Run `cd ios && pod install` to install native deps.
- Enable Google provider in local Supabase `config.toml` (optional if using external Supabase).

## Open questions
None. All clarifications documented in `clarifications.md`.
