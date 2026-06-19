# Phase 04 — Navigation (Root Navigator, Session Gate, Placeholder Home + Logout)

## Context
- Plan: `plan.md` · Clarifications: `clarifications.md`
- Depends on phase-03 (`useAuth` session). Feeds phase-05 (Login route renders container).

## Overview
- **Priority:** P1 · **Status:** completed
- react-navigation native-stack. Root navigator gates Login↔Home by Supabase session. Auto-login when session valid; Login when expired/out. Placeholder Home with logout button to enable TC_FUN_014.

## Key insights
- Gate by presence of `session` from `useAuth`: session→Home stack; no session→Login stack. Switching is automatic via `onAuthStateChange` reactivity (phase-03).
- During initial `getSession` (isLoading true at boot) show a minimal splash/null to avoid Login flash before auto-login resolves (clean TC_ACC_002).
- Home is intentionally minimal (YAGNI) — just proves navigation + holds logout for TC_FUN_014.

## Data flow
`AuthProvider.session` → `RootNavigator` conditional: `session ? <HomeStack/> : <AuthStack/>`. Logout on Home → `useAuth().signOut()` → session null → gate swaps to Login.

## Deps to add (if not already)
`@react-navigation/native`, `@react-navigation/native-stack`, `react-native-screens`, `react-native-safe-area-context` (already present).

## Related code files
**Create:**
- `src/navigation/root-navigator.tsx` (NavigationContainer + session gate)
- `src/navigation/types.ts` (param lists: `AuthStackParamList`, `AppStackParamList`)
- `src/screens/home/home-screen.tsx` (placeholder + logout button; <60 lines)
**Modify:**
- `App.tsx` (replace boilerplate: wrap providers + RootNavigator — coordinated; final provider tree finalized in phase-05)
- `package.json`, `ios` pods (`pod install`)

## Implementation steps
1. `npm i @react-navigation/native @react-navigation/native-stack react-native-screens` ; `cd ios && pod install`.
2. `navigation/types.ts`: `AuthStackParamList={ Login:undefined }`, `AppStackParamList={ Home:undefined }`.
3. `root-navigator.tsx`: `const {session,isLoading}=useAuth();` if `isLoading` return splash/null; `NavigationContainer` → native stack → `session? Home : Login`. Login route renders the phase-05 container (placeholder import until 05 ready).
4. `home/home-screen.tsx`: minimal `View`+`Text("Home")`+logout `Button`→`useAuth().signOut()`.
5. `App.tsx`: wrap `SafeAreaProvider > I18nProvider > AuthProvider > RootNavigator` (final order confirmed phase-05). Call `configureGoogleSignin()` once at module/boot.
6. `npx tsc --noEmit`; run iOS sim — verify gate.

## Todo
- [x] Install nav deps + `pod install`
- [x] `navigation/types.ts`
- [x] `root-navigator.tsx` session gate + boot splash guard
- [x] `home-screen.tsx` placeholder + logout
- [x] `App.tsx` provider tree + configureGoogleSignin
- [x] `tsc --noEmit` clean; manual gate check

## Success criteria
- Unauthenticated → Login shown → **TC_ACC_001**.
- Valid session at boot → Home directly, no Login flash → **TC_ACC_002, TC_FUN_012**.
- Only Google login entry on Login (no other route in AuthStack) → **TC_ACC_003**.
- Successful login → navigates Home → **TC_FUN_005/007/009**.
- Expired/no session → Login → **TC_FUN_013**.
- Logout on Home → returns to Login; re-login works → **TC_FUN_014**.

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| react-native-screens New Arch issues | Med×High | Use version compatible w/ RN 0.86; enableScreens default; clean pods if crash |
| Login flash before auto-login resolves | Med×Med | Boot splash while `isLoading` (initial getSession) |
| App.tsx edited by both this & phase-05 → conflict | Med×Med | Phase-04 sets tree skeleton; phase-05 only swaps Login route to real container — sequential, same owner (Track B) |

## Security notes
- Gate is purely client session-presence; real authorization enforced by Supabase RLS server-side (out of scope but noted).
- No deep-link auth params (`detectSessionInUrl:false`) — avoids URL token leakage.

## Next steps
Feeds phase-05. App.tsx ownership stays Track B (no Track A overlap).
