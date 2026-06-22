# Implementation Report — Phase 03: Navigation Restructure

## Task
- Task: Bottom-tabs + AppStack + Placeholder screens + AccessDenied + root-navigator rewrite
- Status: completed

## Files Modified
| File | Lines | Action |
|------|-------|--------|
| `src/navigation/types.ts` | 49 | Modified — added `MainTabsParamList`, expanded `AppStackParamList`, added typed nav/route prop helpers |
| `src/navigation/root-navigator.tsx` | 51 | Modified — now mounts `AppStack` when session present; AuthStack (Login) branch byte-identical |

## Files Created
| File | Lines | Purpose |
|------|-------|---------|
| `src/navigation/main-tabs.tsx` | 84 | Bottom-tab navigator: 4 tabs (SAA 2025 / Awards / Kudos / Profile), dark bar `#00101A`, active gold `#FFEA9E` |
| `src/navigation/app-stack.tsx` | 46 | Native-stack hosting MainTabs + 9 stack-only screens |
| `src/screens/placeholder/placeholder-screen.tsx` | 38 | Reusable stub — renders title + "Coming soon" |
| `src/screens/access-denied/access-denied-screen.tsx` | 87 | Real 403 screen — generic message, Back to Home + Sign Out actions |

## Navigator Tree

```
RootNavigator (NavigationContainer)
  isLoading → splash (ActivityIndicator)
  session null → AuthStack
    └─ Login (LoginContainer)
  session present → AppStack (NativeStack)
    ├─ MainTabs (BottomTabs)          ← initial route
    │   ├─ Home      "SAA 2025"  → HomeScreen   [active: #FFEA9E]
    │   ├─ Awards               → PlaceholderScreen
    │   ├─ Kudos                → PlaceholderScreen
    │   └─ Profile              → PlaceholderScreen
    ├─ Search                   → PlaceholderScreen
    ├─ Notifications            → PlaceholderScreen
    ├─ AwardDetail              → PlaceholderScreen  (params: { awardId: string })
    ├─ AwardsOverview           → PlaceholderScreen
    ├─ KudosOverview            → PlaceholderScreen
    ├─ KudosDetail              → PlaceholderScreen  (params: { kudosId: string })
    ├─ WriteKudo                → PlaceholderScreen
    ├─ KudosFeed                → PlaceholderScreen
    └─ AccessDenied             → AccessDeniedScreen (real)
```

## Route Names (for button/FAB wiring in later phases)
- Tab routes: `Home`, `Awards`, `Kudos`, `Profile`
- Stack-only routes: `Search`, `Notifications`, `AwardDetail`, `AwardsOverview`, `KudosOverview`, `KudosDetail`, `WriteKudo`, `KudosFeed`, `AccessDenied`
- Navigate from tab screen to stack screen: `navigation.navigate('AwardDetail', { awardId: '...' })`
- Navigate from AccessDenied to Home tab: `navigation.navigate('MainTabs', { screen: 'Home' })`

## Tests Status
- Type check (`npx tsc --noEmit`): **PASS** (no output = clean)
- Unit tests: N/A — navigator components; smoke testing at runtime per phase-03 TC_ACC_001/002/005/006

## Acceptance Criteria
- [x] Authed user lands on Home in MainTabs, SAA 2025 tab active gold (#FFEA9E)
- [x] All 9 stack-only routes + 4 tab routes registered — navigable without crash
- [x] Login flow intact: AuthStack branch unchanged, isLoading splash preserved
- [x] AccessDenied screen: real implementation, generic message, Back to Home + Sign Out
- [x] `AppStackParamList` includes `AwardDetail: { awardId: string }` and all other targets
- [x] All files ≤ 200 lines, kebab-case, no TODOs blocking correctness
- [x] `tsc --noEmit` clean

## Notes
- Tab icons use temporary text glyphs (`★`, `🏆`, `👏`, `👤`). A `TODO(phase-5)` comment marks the swap point for real PNG assets (clarification: hand-exported PNGs into `src/assets/home`).
- `@react-navigation/bottom-tabs` was already present in `package.json` — no `yarn add` needed.
- `home-screen.tsx` not touched — Track A owns it.
- `App.tsx` not touched — providers already wired upstream.
