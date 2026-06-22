# System Architecture

> KudosApp / SAA 2025 — React Native (iOS first)

## Provider Tree

```
App.tsx
└── SafeAreaProvider          (react-native-safe-area-context)
    └── I18nProvider          (src/i18n/i18n-context.tsx)
        └── AuthProvider      (src/auth/auth-context.tsx)
            └── AppQueryProvider  (src/data/query-client.tsx — wraps react-query QueryClient)
                └── RootNavigator (src/navigation/root-navigator.tsx)
```

`configureGoogleSignin()` runs at module load in `App.tsx` — idempotent, guarded by a module-level flag so hot-reload cannot double-configure.

---

## Authentication

**Flow:** Google Sign-In → Supabase `signInWithIdToken`

1. `GoogleSignin.hasPlayServices()` — guard (no-op on iOS simulator)
2. `GoogleSignin.signIn()` → extract `idToken` from response
3. `supabase.auth.signInWithIdToken({ provider: 'google', token: idToken })`
4. Supabase `onAuthStateChange` fires → `session` state updates → navigator re-renders

**Session persistence:** Supabase client uses `AsyncStorage` with `persistSession: true` and `autoRefreshToken: true`. On app launch, `getSession()` hydrates the session before the navigator renders, preventing a Login flash.

**Double-tap guard:** `signingInRef` (a `useRef`) prevents duplicate sign-in calls that would race against `isLoading` state.

**Sign-out:** `GoogleSignin.signOut()` → `supabase.auth.signOut()`. Google sign-out errors are silently ignored; clearing the Supabase session is authoritative.

Key files:
- `src/auth/auth-context.tsx` — `AuthProvider`, `useAuth()`
- `src/auth/auth-types.ts` — `AuthContextValue`, `AuthErrorCode`
- `src/auth/map-auth-error.ts` — maps raw errors to `AuthErrorCode` (i18n key)
- `src/lib/supabase.ts` — Supabase client
- `src/lib/google-signin.ts` — `configureGoogleSignin()`

---

## Navigation

Session-gated via `RootNavigator`:

| Auth state | Stack shown |
|---|---|
| `isLoading === true` | Full-screen splash (`ActivityIndicator`, bg `#00101A`) |
| `session !== null` | `AppStack` → `MainTabs` (bottom tabs) |
| `session === null` | `AuthStack` → `LoginContainer` |

Stack swap is reactive: `onAuthStateChange` → `setSession` → navigator re-renders without an explicit `navigate()` call.

### Post-login structure

```text
AppStack (NativeStack)
└── MainTabs (BottomTabs — initial screen)
    ├── Home       → HomeScreen           label "SAA 2025"
    ├── Awards     → PlaceholderScreen    label "Awards"
    ├── Kudos      → PlaceholderScreen    label "Kudos"
    └── Profile    → PlaceholderScreen    label "Profile"
├── Search          → PlaceholderScreen   (stack destination, over tab bar)
├── Notifications   → PlaceholderScreen
├── AwardDetail     → PlaceholderScreen
├── AwardsOverview  → PlaceholderScreen
├── KudosOverview   → PlaceholderScreen
├── KudosDetail     → PlaceholderScreen
├── WriteKudo       → PlaceholderScreen
├── KudosFeed       → PlaceholderScreen
└── AccessDenied    → AccessDeniedScreen
```

Tab icons are bundled PNGs (`src/assets/home/mm_media_*.png`, 24×24) tinted gold (`#FFEA9E`) when active, reduced-opacity otherwise.

**401/403 router:** `RootNavigator` calls `setAuthActions({ onUnauthorized, onForbidden })` on mount. `onUnauthorized` → `signOut()` (→ Login); `onForbidden` → `navigationRef.navigate('AccessDenied')`. The data layer (`query-client.tsx`) holds no navigation import — zero circular dependency.

`navigationRef` (exported from `root-navigator.tsx`) is the `NavigationContainer` ref used for imperative navigation outside React components.

Key files:

- `src/navigation/root-navigator.tsx` — `RootNavigator`, `navigationRef`
- `src/navigation/app-stack.tsx` — `AppStack` (NativeStack)
- `src/navigation/main-tabs.tsx` — `MainTabs` (BottomTabs)
- `src/navigation/types.ts` — `AppStackParamList`, `AuthStackParamList`, `MainTabsParamList`

---

## Internationalisation (i18n)

Supported languages: **VN** (default), **EN**

- `I18nProvider` initialises to `VN` synchronously (no flash), then loads the persisted language from `AsyncStorage` on mount.
- `setLanguage(lang)` updates state and persists via `saveLanguage()`.
- `useTranslation()` exposes `{ language, setLanguage, t }`.
- `t(key: TranslationKey)` returns the string for the active language.
- Auth error codes are i18n translation keys (`error.auth_failed`, etc.) so `AuthProvider` stays language-agnostic.

Key files:
- `src/i18n/i18n-context.tsx`
- `src/i18n/translations.ts` — all strings for VN / EN
- `src/i18n/storage.ts` — `loadLanguage()` / `saveLanguage()` via AsyncStorage
- `src/i18n/types.ts` — `Language`, `TranslationKey`, `Translations`

---

## Data Model

Three tables power the Home screen. All live in the `public` schema with RLS enforced.

| Table | Key columns | RLS policy |
| --- | --- | --- |
| `awards` | `id`, `name`, `image_key`, `description`, `sort_order`, `created_at` | `authenticated` SELECT all rows |
| `feature_flags` | `key` (PK), `enabled` | `authenticated` SELECT all rows |
| `notifications` | `id`, `user_id` → `auth.users`, `title`, `body`, `read_at`, `created_at` | `authenticated` SELECT where `user_id = auth.uid()` |

**Seeded values:** `awards` — "Top Talent" (sort 1), "Top Project" (sort 2). `feature_flags` — `kudos = true`.

`awards.image_key` references a locally bundled RN asset (e.g. `top_talent` → `src/assets/home/top_talent.png`). The mapping is resolved in the data layer at runtime.

Migration files: `supabase/migrations/0001_home_schema.sql`, `0002_home_seed.sql`.
Apply instructions: `supabase/README.md`.

### Data layer

```text
src/data/
├── types.ts           — Award, Notification, FeatureFlag row types
├── queries.ts         — fetchAwards(), fetchFeatureFlagEnabled(), fetchUnreadNotificationCount()
├── query-keys.ts      — stable react-query key factory
├── use-awards.ts      — useAwards() → { awards, isLoading, isError, isEmpty, refetch }
├── use-kudos-flag.ts  — useKudosFlag() → { isKudosEnabled, isLoading, isError }
├── use-unread-count.ts — useUnreadCount() → { unreadCount, hasUnread, isLoading, isError, refetch }
├── map-api-error.ts   — mapApiError(e) → 'unauthorized'|'forbidden'|'unknown'
└── query-client.tsx   — queryClient, setAuthActions(), AppQueryProvider
```

**401/403 routing** (no nav import cycle): `setAuthActions({ onUnauthorized, onForbidden })` is called by `RootNavigator` on mount. `QueryCache.onError` invokes the registered callback; the data layer has zero dependency on navigation.

**Key dependency:** `@tanstack/react-query`

---

## Countdown

`src/config/event.ts` exports a single `EVENT_DATE` constant (default `2026-12-26T00:00:00+07:00`, ICT explicit). Changing this value updates the Home screen countdown hero automatically — no other files need editing.

`src/screens/home/` contains `useCountdown` which ticks every second against `EVENT_DATE` and returns `{ days, hours, minutes, seconds, ended }`.

---

## Image Assets

Login screen icons (flag images and dropdown arrow) are plain PNG assets under `src/assets/login/` — `vn-flag.png` (20×15), `gb-flag.png` (20×15), `dropdown.png` (10×5) — rendered via React Native `<Image>`.

`react-native-svg` is used at runtime for the Google Sign-In icon and background gradient only. There is no `react-native-svg-transformer`, no metro SVG transformer config, and no `src/svg.d.ts`.

---

## Developer Setup

### 1. Environment variables

Copy `.env.example` to `.env` and fill in all four values:

```env
SUPABASE_URL=http://localhost:54321        # or your hosted project URL
SUPABASE_ANON_KEY=<anon key>
GOOGLE_WEB_CLIENT_ID=<web client ID>       # required for idToken flow on all platforms
GOOGLE_IOS_CLIENT_ID=<iOS client ID>
```

Variables are loaded at build time via `react-native-config` and accessed through `src/config/env.ts`. Missing keys log a `console.warn` in `__DEV__` mode; they never throw in production.

### 2. Google Cloud Console

- Create an OAuth 2.0 **Web** client ID → `GOOGLE_WEB_CLIENT_ID`
- Create an OAuth 2.0 **iOS** client ID (bundle ID must match `CFBundleIdentifier`) → `GOOGLE_IOS_CLIENT_ID`
- Both client IDs must be registered in the Supabase project's Google provider settings.

### 3. iOS Info.plist (already scaffolded)

`ios/KudosApp/Info.plist` contains two placeholders you must replace:

| Placeholder | Replace with |
|---|---|
| `YOUR_GOOGLE_IOS_CLIENT_ID.apps.googleusercontent.com` | Your iOS client ID |
| `com.googleusercontent.apps.YOUR_REVERSED_GOOGLE_IOS_CLIENT_ID` | Reversed iOS client ID (e.g. `com.googleusercontent.apps.1234-abc`) |

The reversed client ID registers the URL scheme that the Google Sign-In SDK uses for the OAuth redirect.

### 4. Install native dependencies

```bash
npm install          # or yarn
cd ios && pod install && cd ..
```

### 5. Enable Google provider in Supabase

**Local:** In your local Supabase dashboard (`http://localhost:54323` by default) → Authentication → Providers → Google → enable and paste both client IDs.

**Hosted:** Supabase Dashboard → project → Authentication → Providers → Google.
