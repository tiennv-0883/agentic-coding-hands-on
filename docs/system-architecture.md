# System Architecture

> KudosApp / SAA 2025 — React Native (iOS first)

## Provider Tree

```
App.tsx
└── SafeAreaProvider          (react-native-safe-area-context)
    └── I18nProvider          (src/i18n/i18n-context.tsx)
        └── AuthProvider      (src/auth/auth-context.tsx)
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
| `session !== null` | `AppStack` → `HomeScreen` |
| `session === null` | `AuthStack` → `LoginContainer` |

Stack swap is reactive: `onAuthStateChange` → `setSession` → navigator re-renders without an explicit `navigate()` call.

Key files:
- `src/navigation/root-navigator.tsx`
- `src/navigation/types.ts` — `AppStackParamList`, `AuthStackParamList`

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

## Image Assets

Login screen icons (flag images and dropdown arrow) are plain PNG assets under `src/assets/login/` — `vn-flag.png` (20×15), `gb-flag.png` (20×15), `dropdown.png` (10×5) — rendered via React Native `<Image>`.

`react-native-svg` is used at runtime for the Google Sign-In icon and background gradient only. There is no `react-native-svg-transformer`, no metro SVG transformer config, and no `src/svg.d.ts`.

---

## Developer Setup

### 1. Environment variables

Copy `.env.example` to `.env` and fill in all four values:

```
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
