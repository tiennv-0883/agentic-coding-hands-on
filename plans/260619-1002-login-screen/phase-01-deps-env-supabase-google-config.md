# Phase 01 — Deps + Env + Supabase Client + Google Sign-In Config

## Context
- Plan: `plan.md` · Clarifications: `clarifications.md`
- Bare RN 0.86 + TS, New Arch ON (`RCTNewArchEnabled=true`). ATS already allows local networking.
- Foundation phase. Blocks 03. Parallel-runnable with 02.

## Overview
- **Priority:** P1 · **Status:** completed
- Install auth/storage deps, env loading, Supabase client (AsyncStorage adapter), Google Sign-In native config + iOS Info.plist URL scheme. No business logic.

## Key insights
- Supabase RN needs `AsyncStorage` as `auth.storage` + `detectSessionInUrl:false` + `persistSession:true` + `autoRefreshToken:true`.
- Local Supabase URL on iOS sim = `http://localhost:54321` (sim shares host loopback). Anon key from local `supabase status`.
- Google idToken flow needs **Web Client ID** (the `webClientId` passed to `GoogleSignin.configure`), even on iOS. iOS also needs reversed client ID URL scheme in Info.plist + `GIDClientID`.

## Requirements
**Functional:** importable `supabase` client; `GoogleSignin` configured at app boot; env vars resolvable on device.
**Non-functional:** no secrets committed; files <200 lines; try/catch around native config.

## Data flow
`.env` → react-native-config → `src/config/env.ts` (typed getters) → `src/lib/supabase.ts` (client) + `src/lib/google-signin.ts` (configure).

## Related code files
**Create:**
- `.env.example` (committed — placeholder keys)
- `src/config/env.ts` (typed env accessor, validates presence)
- `src/lib/supabase.ts` (createClient + AsyncStorage adapter)
- `src/lib/google-signin.ts` (`configureGoogleSignin()`)
**Modify:**
- `package.json` (deps)
- `.gitignore` (add `.env`, `.env.local`)
- `ios/KudosApp/Info.plist` (CFBundleURLTypes reversed client ID, `GIDClientID`)
- `babel.config.js` (only if react-native-config plugin needed — it is not; uses native build). Leave unless required.

## Deps to add
`@supabase/supabase-js`, `@react-native-async-storage/async-storage`, `@react-native-google-signin/google-signin`, `react-native-config`, `react-native-url-polyfill` (Supabase needs URL polyfill in RN).

## Implementation steps
1. `npm i @supabase/supabase-js @react-native-async-storage/async-storage @react-native-google-signin/google-signin react-native-config react-native-url-polyfill`
2. Add `.env`, `.env.local` to `.gitignore`. Create `.env.example`:
   `SUPABASE_URL=http://localhost:54321` / `SUPABASE_ANON_KEY=` / `GOOGLE_WEB_CLIENT_ID=` / `GOOGLE_IOS_CLIENT_ID=`.
3. `src/config/env.ts`: import `Config` from react-native-config; export typed `ENV` object; throw clear error if a required key missing (dev guard).
4. `src/lib/supabase.ts`: `import 'react-native-url-polyfill/auto'`; `createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, { auth:{ storage:AsyncStorage, autoRefreshToken:true, persistSession:true, detectSessionInUrl:false }})`.
5. `src/lib/google-signin.ts`: `configureGoogleSignin()` → `GoogleSignin.configure({ webClientId: ENV.GOOGLE_WEB_CLIENT_ID, iosClientId: ENV.GOOGLE_IOS_CLIENT_ID, offlineAccess:true })`. Wrap in try/catch + idempotent guard.
6. Info.plist: add `CFBundleURLTypes` with reversed iOS client ID; add `GIDClientID` string. (Values from `.env`, documented as manual setup.)
7. `cd ios && pod install`. Verify New Arch pods build.
8. `npx tsc --noEmit` to confirm compile.

## Todo
- [x] Install 5 deps
- [x] `.gitignore` + `.env.example`
- [x] `env.ts` typed accessor + missing-key guard
- [x] `supabase.ts` client w/ AsyncStorage + url-polyfill
- [x] `google-signin.ts` configure helper
- [x] Info.plist URL scheme + GIDClientID
- [x] `pod install` succeeds
- [x] `tsc --noEmit` clean

## Success criteria
- `import { supabase } from 'src/lib/supabase'` compiles & returns a client.
- App boots without native crash after `configureGoogleSignin()` (manual: run iOS sim).
- No real secrets in git (`git grep` for anon key returns nothing but `.env.example` placeholders).
- Supports TC_FUN_005 prerequisites (Google flow can be initiated).

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| Google native module incompatible w/ New Arch | Med×High | Pin version known-good for RN 0.86; if fails, verify autolink + clean pods |
| Local Supabase unreachable from sim | Low×Med | ATS local networking already on; manual curl `localhost:54321/auth/v1/health` |
| react-native-config not loading env on iOS | Med×Med | Confirm `Config` non-empty at boot; add Build Phase if needed |

## Security notes
- Anon key is public-safe by design but still env-gated (rotation hygiene). Service-role key MUST never appear.
- `.env` gitignored; `.env.example` placeholders only.

## Next steps
Unblocks phase-03 (auth layer). Independent of phase-02.
