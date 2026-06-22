# Project Changelog

<!-- markdownlint-disable MD024 -->

## [0.1.1] — 2026-06-22

### Changed

- **i18n scope** — JA (Japanese) removed; app now supports **VN** and **EN** only. `Language` type, translations map, and `AsyncStorage` persistence trimmed accordingly.
- **Language selector** — dropdown restyled to MoMorph spec: dark `#00070C` container, gold border, cream-highlighted selected option; VN/UK flag icons are PNG assets (`vn-flag.png`, `gb-flag.png`) under `src/assets/login/` rendered via `<Image>`, with a `dropdown.png` arrow. No SVG transformer used.

---

## [0.1.0] — 2026-06-19

### Added

- **Login feature** — Google Sign-In (`@react-native-google-signin/google-signin` v16) → Supabase `signInWithIdToken` flow with session persistence via AsyncStorage.
- **Auth layer** — `AuthProvider` / `useAuth()` with double-tap guard, auto-login on boot, reactive session state, and `signOut()`. Error codes are i18n translation keys so no raw backend message is ever surfaced.
- **i18n** — `I18nProvider` / `useTranslation()` with VN (default) and EN support; language persisted via AsyncStorage.
- **Session-gated navigation** — `RootNavigator` shows a splash during bootstrap, then routes to `LoginContainer` (unauthenticated) or `HomeScreen` (authenticated) based on Supabase session state.
- **Environment config** — `src/config/env.ts` typed wrapper over `react-native-config`; `.env.example` documents all four required keys.
- **Tests** — 29 Jest tests covering auth context, i18n context, map-auth-error, login container, and navigation gating.
