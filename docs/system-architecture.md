# System Architecture

> KudosApp / SAA 2025 — React Native (iOS first)

## Provider Tree

```
App.tsx
└── SafeAreaProvider          (react-native-safe-area-context)
    └── I18nProvider          (src/i18n/i18n-context.tsx)
        └── AuthProvider      (src/auth/auth-context.tsx)
            └── AppQueryProvider  (src/data/query-client.tsx — wraps react-query QueryClient)
                └── ToastProvider (src/features/kudos/toast — in-app toast notifications)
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
    ├── Awards     → AwardDetailScreen     label "Awards"   (defaults to first award)
    ├── Kudos      → KudosScreen          label "Kudos"
    └── Profile    → ProfileScreen        label "Profile"
├── KudosProfile    → OtherProfileScreen   (stack destination — view another sunner's profile, received kudos, send-kudo CTA)
├── Search          → SearchScreen         (stack destination, over tab bar — sunner search)
├── Notifications   → NotificationsScreen  (real — lists user notifications, mark-all-read header action, per-type navigation on tap)
├── AwardDetail     → AwardDetailScreen    (stack destination, over tab bar — preselected awardId)
├── AwardsOverview  → PlaceholderScreen
├── KudosOverview   → PlaceholderScreen
├── KudosDetail     → ViewKudoScreen        (real — single kudo full-screen; KudosCard variant:'detail' — full body, photos, no "Xem chi tiết" action; loading/error/not-found states; anonymous sender supported; entry points: KudosCard "Xem chi tiết", Home, notification types kudos_received/heart_received/secret_box)
├── WriteKudo       → WriteKudoScreen      (real — compose kudo form; accepts optional { recipientId, recipientName } to prefill recipient)
├── SecretBox       → SecretBoxScreen      (real — opens oldest unopened box via open_secret_box() RPC; 10-way roll 3:7 badge:gift — badge outcome awards icon + shows glowing circle reveal (gold glow, Figma Ellipse 70) + updates Profile collection; gift outcome shows cosmetic gift image; no all_collected path)
├── CommunityRules  → CommunityRulesScreen (real — static Thể lệ content: badge tiers, Secret Box mechanic, National Kudos prize; actions: Đóng / Viết Kudos)
├── CommunityStandards → CommunityStandardsScreen (real — static Tiêu chuẩn cộng đồng content, distinct from CommunityRules: header "Tiêu chuẩn chung", ROOT FURTHER wordmark, Community Standards section with 10 violation criteria, Security Standards section; no DB/migration; entry points: content_hidden notification inline link, Write-Kudo editor toolbar)
├── Account         → AccountScreen         (real — shows avatar + name + email from Supabase session + Log out button; logout shows confirmation Alert then calls signOut(); loading state while profile resolves; entry point: Profile tab avatar tap via ProfileHeader onAvatarPress)
├── KudosFeed       → KudosFeedScreen      (real — infinite-scroll feed of KudosCard (feed variant), 10/page via useAllKudosInfinite; entry points: Home FAB S*Kudos button, Sun*Kudos "View all Kudos" action)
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

All tables live in the `public` schema with RLS enforced.

### Home tables

| Table | Key columns | RLS policy |
| --- | --- | --- |
| `awards` | `id`, `name`, `image_key`, `description`, `quantity`, `quantity_unit`, `prize_value`, `prizes jsonb`, `sort_order`, `created_at` | `authenticated` SELECT all rows |
| `feature_flags` | `key` (PK), `enabled` | `authenticated` SELECT all rows |
| `notifications` | `id`, `user_id` → `auth.users`, `title`, `body`, `read_at`, `created_at`, `type text` (CHECK: `kudos_received`\|`heart_received`\|`secret_box`\|`level_up`\|`content_hidden`\|`badge_collected`\|`review_request`), `target_id uuid`, `params jsonb` | `authenticated` SELECT where `user_id = auth.uid()`; UPDATE (`notif_update`) where `user_id = auth.uid()` |

**Seeded values:** `awards` — "Top Talent" (sort 1, quantity 10, Cá nhân, 7.000.000 VNĐ), "Top Project" (sort 2, quantity 2, Tập thể, 15.000.000 VNĐ), "Top Project Leader" (sort 3, quantity 3, Cá nhân, 7.000.000 VNĐ), "Best Manager" (sort 4, quantity 1, Cá nhân, 10.000.000 VNĐ), "Signature 2025 - Creator" (sort 5, multi-prize: individual 5.000.000 VNĐ / team 8.000.000 VNĐ — stored in `prizes jsonb`, `prize_value` is NULL), "MVP (Most Valuable Person)" (sort 6, quantity 1, Cá nhân, 15.000.000 VNĐ — stored in `prizes jsonb`). All six awards have complete detail data; Signature and MVP use the `prizes jsonb` column while the first four use `prize_value`. `feature_flags` — `kudos = true`.

`awards.image_key` references a locally bundled RN asset (e.g. `top_talent` → `src/assets/home/top_talent.png`). The mapping is resolved in the data layer at runtime.

Migration files: `supabase/migrations/0001_home_schema.sql`, `0002_home_seed.sql`, `0008_awards_detail_fields.sql`, `0009_top_project_award.sql`, `0010_top_project_leader_award.sql`, `0011_best_manager_award.sql`, `0012_signature_creator_award.sql`, `0013_mvp_award.sql`, `0018_notifications_type.sql` (adds `type`, `target_id`, `params` to `notifications`; `notif_update` UPDATE RLS; seeds 7 test notifications).
Apply instructions: `supabase/README.md`.

### Kudos tables

| Table | Key columns | RLS policy |
| --- | --- | --- |
| `sunners` | `id`, `user_id` → `auth.users`, `full_name`, `avatar_url`, `department_id`, `kudos_received_count`, `unique_sender_count`, `created_at` | `authenticated` SELECT all rows; rows auto-provisioned on sign-up via `handle_new_auth_user` trigger (migration `0019`) |
| `departments` | `id`, `name`, `created_at` | `authenticated` SELECT all rows |
| `hashtags` | `id`, `name`, `created_at` | `authenticated` SELECT all rows |
| `kudos` | `id`, `sender_id` → `sunners`, `message`, `is_public`, `created_at` | `authenticated` SELECT (public or own rows) |
| `kudo_hashtags` | `kudo_id` → `kudos`, `hashtag_id` → `hashtags` | `authenticated` SELECT all rows |
| `kudo_hearts` | `id`, `kudo_id` → `kudos`, `user_id` → `auth.users`, `created_at` | `authenticated` SELECT all rows; INSERT/DELETE own rows |
| `gift_recipients` | `id`, `kudo_id` → `kudos`, `recipient_id` → `sunners` | `authenticated` SELECT all rows |
| `secret_boxes` | `id`, `sender_id` → `sunners`, `recipient_id` → `sunners`, `message`, `reward`, `opened_at`, `created_at` | `authenticated` SELECT where sender or recipient; writes via `open_secret_box()` RPC only |
| `app_config` | `key` (PK), `value` | `authenticated` SELECT all rows |
| `recent_searches` | `user_id` → `auth.users`, `sunner_id` → `sunners`, `searched_at`, UNIQUE(`user_id`, `sunner_id`) | own-row: SELECT/INSERT/UPDATE/DELETE where `user_id = auth.uid()` |

**RPCs:**

- `toggle_heart(kudo_id uuid)` — inserts or deletes the calling user's heart on a kudo (upsert/delete pattern); returns the new heart count.
- `open_secret_box()` — `SECURITY DEFINER`; opens the calling user's oldest unopened box via a 10-way roll (1–10): rolls 1–3 (~30%) = **badge** (awards a not-yet-owned icon and appends it to `sunners.collected_icons`; falls back to gift if all badges already owned), rolls 4–10 (~70%) = **gift** (box opened, no icon awarded). Sets `secret_boxes.reward` and `opened_at`. Returns `jsonb { kind: 'gift'|'badge'|null, reward text | null, remaining int }`. Uses a per-user advisory lock to prevent concurrent opens. (Migration `0024_secret_box_gift_or_badge.sql` — supersedes `0017`.)

Migration files: `supabase/migrations/0003_kudos_schema.sql`, `0004_kudos_seed.sql`, `0007_recent_searches.sql`, `0014_secret_box_open.sql`, `0015_secret_box_reward_pool.sql` (supersedes 0014's reward pool with SAA badge names), `0016_hero_badge_unique_senders.sql` (adds `unique_sender_count` to `sunners`; backfills from `kudos_received_count`), `0017_secret_box_no_duplicate.sql` (rewrites `open_secret_box()` with no-duplicate logic + per-user advisory lock; seeds 4 more test boxes), `0019_auto_provision_sunner.sql` (adds `handle_new_auth_user` AFTER INSERT trigger on `auth.users` to auto-create a `sunners` row from Google identity metadata; one-time backfill for existing accounts; idempotent via ON CONFLICT on `auth_user_id`), `0024_secret_box_gift_or_badge.sql` (rewrites `open_secret_box()` with 7-way gift-or-badge roll; return shape `{ kind, reward, remaining }` — replaces `all_collected` bool).

### Storage

| Bucket | Purpose | RLS |
| --- | --- | --- |
| `kudos-photos` | Images uploaded with kudo posts | `authenticated` INSERT own objects; `authenticated` SELECT all objects |

Migration files: `supabase/migrations/0005_kudos_storage.sql` (bucket + RLS), `0006_kudos_rls_write.sql` (INSERT policies on `kudos` + `kudo_hashtags`).

### Data layer

```text
src/data/
├── types.ts                  — Award (+ quantity/quantity_unit/prize_value/prizes; AwardPrize {value,note}), Notification, FeatureFlag row types
├── kudos-types.ts            — Sunner, Department, Hashtag, Kudo, KudoHeart, etc. row types
├── queries.ts                — fetchAwards(), fetchFeatureFlagEnabled(), fetchUnreadNotificationCount()
├── kudos-queries.ts          — fetchKudosFeed(), fetchHashtags(), fetchKudosStats(), etc.
├── query-keys.ts             — stable react-query key factory (includes: currentSunner, myKudos, sunnerProfile, sunnerKudos, recentSearches, sunnerSearchPaged, notifications, unreadCount, kudoDetail, allKudosInfinite, …)
├── use-awards.ts             — useAwards() → { awards, isLoading, isError, isEmpty, refetch }
├── use-award-detail.ts       — useAwardDetail(awardId?) → selected award for AwardDetailScreen
├── use-kudos-flag.ts         — useKudosFlag() → { isKudosEnabled, isLoading, isError }
├── use-unread-count.ts       — useUnreadCount() → { unreadCount, hasUnread, isLoading, isError, refetch }
├── use-kudos-feed.ts         — useKudosFeed() → paginated kudos list
├── use-kudos-hashtags.ts     — useKudosHashtags() → hashtag list for filters
├── use-kudos-hearts.ts       — useKudosHearts() / useToggleHeart() → heart state + toggle_heart RPC; optimistic update patches feed, kudoDetail, and allKudosInfinite (InfiniteData) cache
├── use-kudos-recipients.ts   — useKudosRecipients() → recipients list
├── use-kudos-stats.ts        — useKudosStats() → aggregate stats
├── use-kudos-secret-box.ts   — useKudosSecretBox() → secret box for current user
├── use-kudos-spotlight.ts    — useKudosSpotlight() → spotlight word-cloud data
├── use-search-sunners.ts     — useSearchSunners(query) → debounced sunner search for recipient picker
├── use-search-sunners-paged.ts — useSearchSunnersPaged(query) → infinite-scroll sunner search (10/page) for Search screen
├── recent-searches.ts        — fetchRecentSearches(), upsertRecentSearch(), deleteRecentSearch() Supabase calls
├── use-recent-searches.ts    — useRecentSearches(), useRecordRecentSearch(), useRemoveRecentSearch() hooks (backed by recent_searches table)
├── use-current-sunner.ts     — useCurrentSunner() → current user's Sunner row + badge label (via toBadgeLabel on unique_sender_count: New 1-4 / Rising 5-9 / Super 10-20 / Legend >20)
├── kudos-queries-profile.ts  — fetchMyKudos(mode) → received/sent kudos for the current user; fetchKudosForSunner(sunnerId, mode) → kudos for any sunner
├── use-my-kudos.ts           — useMyKudos(mode) → paginated received/sent kudos list for Profile screen; useSunnerKudos(sunnerId, mode) → paginated kudos for OtherProfileScreen
├── use-sunner-profile.ts     — useSunnerProfile(sunnerId) → any sunner's row via fetchSunnerById; SunnerProfile type (alias of CurrentSunnerProfile + optional kudosReceivedCount)
├── use-notifications.ts      — useNotifications() → list (cap 50), on-focus refetch; backed by notifications table
├── use-mark-notifications-read.ts — useMarkNotificationsRead() → { markAll, markOne } mutations; invalidates notifications + unreadCount
├── use-kudo-detail.ts        — useKudoDetail(kudoId) → single kudo fetch via fetchKudoById; backed by kudoDetail query key; drives ViewKudoScreen
├── use-all-kudos.ts          — useAllKudosInfinite() → infinite-scroll all-kudos feed (10/page); backed by allKudosInfinite query key; drives KudosFeedScreen
├── use-open-secret-box.ts    — useOpenSecretBox() → mutation: call open_secret_box() RPC → returns { kind: 'gift'|'badge'|null, reward, remaining }; updates Profile collection only when kind === 'badge'
├── use-create-kudo.ts        — useCreateKudo() → mutation: upload images → insert kudo + hashtags
├── write-kudo-validation.ts  — form validation rules for the compose screen
├── markdown-format.ts        — markdown utility helpers
├── map-api-error.ts          — mapApiError(e) → 'unauthorized'|'forbidden'|'unknown'
└── query-client.tsx          — queryClient, setAuthActions(), AppQueryProvider
```

**401/403 routing** (no nav import cycle): `setAuthActions({ onUnauthorized, onForbidden })` is called by `RootNavigator` on mount. `QueryCache.onError` invokes the registered callback; the data layer has zero dependency on navigation.

**Key dependency:** `@tanstack/react-query`

---

## Countdown

`src/config/event.ts` exports a single `EVENT_DATE` constant (default `2026-07-20T00:00:00+07:00`, ICT explicit). Changing this value updates the Home screen countdown hero automatically — no other files need editing.

`src/screens/home/` contains `useCountdown` which ticks every second against `EVENT_DATE` and returns `{ days, hours, minutes, seconds, ended }`.

---

## Image Assets

Login screen icons (flag images and dropdown arrow) are plain PNG assets under `src/assets/login/` — `vn-flag.png` (20×15), `gb-flag.png` (20×15), `dropdown.png` (10×5) — rendered via React Native `<Image>`.

`react-native-svg` is used at runtime for the Google Sign-In icon and background gradient only. There is no `react-native-svg-transformer`, no metro SVG transformer config, and no `src/svg.d.ts`.

**Video assets:** `src/assets/box/box-not-open.mp4` (~12.8 MB) — looping closed-box animation rendered by `SecretBoxDisplay` via `react-native-video` ^6.19.2 (New Architecture). Playback: muted, autoplay, loop, no controls.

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

> **Note:** Three packages require native linking — `pod install` must be re-run whenever any is first installed or updated: `@react-native-clipboard/clipboard` (Sun*Kudos copy-link), `react-native-image-picker` (Write-Kudo photo upload), and `react-native-video` ^6.19.2 / New Architecture (Secret Box idle animation). A full iOS rebuild is required after adding `react-native-video`. `react-native-markdown-display` is JS-only and does not require `pod install`.

### 5. Enable Google provider in Supabase

**Local:** In your local Supabase dashboard (`http://localhost:54323` by default) → Authentication → Providers → Google → enable and paste both client IDs.

**Hosted:** Supabase Dashboard → project → Authentication → Providers → Google.
