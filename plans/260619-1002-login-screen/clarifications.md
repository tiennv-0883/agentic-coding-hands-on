# Clarifications — [iOS] Login

MoMorph refs:
- [iOS] Login: https://momorph.ai/files/9ypp4enmFmdK3YAFJLIu6C/screens/8HGlvYGJWq
- fileKey: 9ypp4enmFmdK3YAFJLIu6C | screenId: 8HGlvYGJWq

## Session 2026-06-19
- Q: How wire Google OAuth to Supabase in React Native? → A: Native Google Sign-In (@react-native-google-signin/google-signin) → idToken → supabase.auth.signInWithIdToken()
- Q: Navigation scope, given Home screen / nav do not exist yet? → A: Install @react-navigation/native + native-stack; create placeholder Home screen; gate Login↔Home by Supabase session state
- Q: How implement VN/EN/JA localization? → A: Lightweight custom i18n (typed translations + useTranslation hook + AsyncStorage persistence); no i18next
- Q: How surface auth errors (failure/network/disabled account)? → A: Inline localized error message below the Google button; user stays on Login
- Q: Supabase target? → A: Local Supabase project (user-specified) — config via env (e.g. http://localhost:54321 for iOS simulator)
