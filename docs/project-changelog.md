# Project Changelog

## [0.1.0] — 2026-06-19

### Added

- **Login feature** — Google Sign-In (`@react-native-google-signin/google-signin` v16) → Supabase `signInWithIdToken` flow with session persistence via AsyncStorage.
- **Auth layer** — `AuthProvider` / `useAuth()` with double-tap guard, auto-login on boot, reactive session state, and `signOut()`. Error codes are i18n translation keys so no raw backend message is ever surfaced.
- **i18n** — `I18nProvider` / `useTranslation()` with VN (default), EN, JA support; language persisted via AsyncStorage.
- **Session-gated navigation** — `RootNavigator` shows a splash during bootstrap, then routes to `LoginContainer` (unauthenticated) or `HomeScreen` (authenticated) based on Supabase session state.
- **Environment config** — `src/config/env.ts` typed wrapper over `react-native-config`; `.env.example` documents all four required keys.
- **Tests** — 29 Jest tests covering auth context, i18n context, map-auth-error, login container, and navigation gating.
