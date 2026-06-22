# Phase 3 — Navigation Restructure: Bottom-Tabs + Placeholders + AccessDenied

**Track:** B | **Priority:** P1 | **Status:** completed | **Depends on:** none (parallel)

## Context
Current `root-navigator.tsx`: native-stack, `session ? Home : Login`. Introduce bottom-tabs
for the post-login area (clarification #2). MUST NOT break Login (TC_ACC_001/002/005).

## Target structure
```
RootNavigator (NavigationContainer)
  session === null → AuthStack (Login)            ← unchanged
  session !== null → AppStack (native-stack)
    ├─ MainTabs (bottom-tabs)                      ← initial route
    │   ├─ Home    (SAA 2025, gold active)  → HomeScreen
    │   ├─ Awards  (placeholder)
    │   ├─ Kudos   (placeholder)
    │   └─ Profile (placeholder)
    └─ stack-only screens (pushed over tabs):
       Search, Notifications, AwardDetail, AwardsOverview,
       KudosOverview, KudosDetail, WriteKudo, KudosFeed, AccessDenied
```
Tabs nest inside a native-stack so Home buttons/FAB can `push` detail screens over the tab bar
(TC_FUN_004/006/007/etc.). SAA 2025 tab return resets to Home (TC_ACC_006).

## Requirements
- Tab bar: 4 tabs, custom icons (phase-5 icon module), active gold `#FFEA9E` / inactive opacity.
- Placeholders: minimal screens (title + "Coming soon") so every wired target navigates without
  crash (DRY: one `<PlaceholderScreen title route/>` reused for all stubs).
- AccessDenied: real screen (not stub) — message + "Back to Home"/sign-out; target of 403 router.
- ParamList types updated; AwardDetail takes `{ awardId }`.

## Files to create
- `src/navigation/main-tabs.tsx` — bottom-tab navigator + tab icons + styling.
- `src/navigation/app-stack.tsx` — native-stack hosting MainTabs + stack-only screens.
- `src/screens/placeholder/placeholder-screen.tsx` — reusable stub.
- `src/screens/access-denied/access-denied-screen.tsx` — real 403 screen.
- Thin route files for stack-only screens reusing PlaceholderScreen (or registered inline).

## Files to modify
- `src/navigation/root-navigator.tsx` — `session ? <AppStack/> : <AuthStack/>`; set `authActions`
  (from phase 2) here via a `navigationRef` + `useAuth().signOut`.
- `src/navigation/types.ts` — add `MainTabsParamList`, `AppStackParamList` (expanded), nav prop types.
- `package.json` — add `@react-navigation/bottom-tabs`.
- `App.tsx` — none if provider mounted in phase 2 (coordinate ordering at integration).

## Data flow / gating
- Session swap reactive (unchanged): `onAuthStateChange → session → RootNavigator re-render`.
- 401 router (phase 2) → `signOut()` → session null → AuthStack (TC_ACC_003).
- 403 router → `navigationRef.navigate('AccessDenied')` (TC_ACC_004).

## Implementation steps
1. `yarn add @react-navigation/bottom-tabs` (peer: react-native-screens already present).
2. Expand `types.ts` param lists.
3. Build `main-tabs.tsx` (icons may use temporary text until phase-5 icon module ready —
   integration phase swaps to real icons; keep Track A/B decoupled).
4. Build `app-stack.tsx` registering MainTabs + all stack-only screens.
5. PlaceholderScreen + AccessDeniedScreen.
6. Rewrite `root-navigator.tsx` to mount AppStack + create `navigationRef` + wire authActions.
7. Smoke: login → tabs visible, Home active; tab switches; logout returns to Login.

## Todo
- [x] Add bottom-tabs dep
- [x] Expand navigation/types.ts
- [x] main-tabs.tsx (4 tabs + styling)
- [x] app-stack.tsx (tabs + 9 stack screens)
- [x] placeholder-screen.tsx (reusable)
- [x] access-denied-screen.tsx (real)
- [x] root-navigator.tsx rewrite + navigationRef + authActions wiring
- [x] Login flow regression smoke

## Success criteria
- Authed user lands on Home in MainTabs, SAA 2025 active gold (TC_GUI_001, TC_ACC_006).
- All wired targets navigable without crash (TC_FUN_004/006/007/008/009/012/013, nav-tabs TCs).
- Logout → Login; relaunch persists session → Home (TC_ACC_001/002/005 unchanged).
- 403 router reaches AccessDenied (TC_ACC_004).

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Nesting tabs-in-stack breaks back behavior | M×Med | Initial route = MainTabs; detail screens push, never replace |
| bottom-tabs native dep needs pod install | H×Low | Pure-JS lib (no native pods beyond screens); doc in steps |
| Login regression | L×High | Keep AuthStack branch byte-identical; smoke test gate |

## Security
No new surface; AccessDenied must NOT leak why (generic message). Sign-out clears session fully.

## Next steps
Provides nav targets + AccessDenied for phase 2 router and phase 6 button wiring.
File ownership: owns `src/navigation/*`, `src/screens/placeholder/*`, `src/screens/access-denied/*`
— disjoint from Track A (phase 5 owns `src/screens/home/*` + `src/components/icons/*`).
