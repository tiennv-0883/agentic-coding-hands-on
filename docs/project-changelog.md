# Project Changelog

<!-- markdownlint-disable MD024 -->

## [1.3.1] — 2026-06-29

### Fixed

- **Home countdown date corrected** — `src/config/event.ts` `EVENT_DATE` updated from `2026-12-26T00:00:00+07:00` to `2026-07-20T00:00:00+07:00`; `home.hero.time_value` i18n key updated from `26/12/2025` to `20/07/2026` in both VN and EN translations. The two values were previously out of sync (label showed 26/12/2025, countdown targeted 2026-12-26). Regression test added: `src/features/countdown/__tests__/event-date.test.ts` asserts `EVENT_DATE` (ICT-formatted) matches the displayed label for both languages.

---

## [1.3.0] — 2026-06-29

### Changed

- **Secret Box reward model — gift-or-badge 3:7 ratio** — `open_secret_box()` RPC rewritten (migration `0024_secret_box_gift_or_badge.sql`): each open rolls 1–10 — rolls 1–3 (~30%) yield a **badge** (awards a not-yet-owned icon and appends it to `sunners.collected_icons`; falls back to gift if all badges already owned) and rolls 4–10 (~70%) yield a physical **gift** (box opened, no icon awarded; cosmetic gift image shown on reward screen). RPC now returns `{ kind: 'gift' | 'badge' | null, reward, remaining }`. The previous `all_collected` boolean field and the "all collected" toast path are removed.
- **`useOpenSecretBox` + reward reveal updated** — client parses `kind`; reward screen shows a gift image (cosmetic) for gift outcomes or the awarded badge icon for badge outcomes. Badge outcome displays the icon as a **glowing circle** (gold glow, ~25% from the top of the box, matching Figma Ellipse 70). `sunners.collected_icons` / Profile icon-collection updates **only** when `kind === 'badge'`.

> **Action required:** Apply migration `0024_secret_box_gift_or_badge.sql` to Supabase.

---

## [1.2.0] — 2026-06-29

### Added

- **Secret Box idle video** — `SecretBoxDisplay` (closed-box state) now renders a looping muted autoplay `<Video>` (`src/assets/box/box-not-open.mp4`, ~12.8 MB) via `react-native-video` ^6.19.2 instead of a static placeholder gift icon. Tap-to-open is unchanged; the dimmed spinner overlay during opening is unchanged.
- **`react-native-video` ^6.19.2** — new native dependency (New Architecture); requires `pod install` + full iOS rebuild after installation. Jest mock added in `jest.setup.ts`.

---

## [1.1.0] — 2026-06-28

### Added

- **KudosFeed screen** — `KudosFeed` route (was `PlaceholderScreen`) now renders `KudosFeedScreen` (`src/screens/kudos/kudos-feed/`). Full-screen infinite-scroll list of `KudosCard` (feed variant), 10 items per page. Entry points: Home FAB S\*Kudos button and the "View all Kudos" action on the Sun\*Kudos screen.
- **`useAllKudosInfinite` hook** — `src/data/use-all-kudos.ts` wraps `useInfiniteQuery` over `fetchAllKudos`; `queryKeys.allKudosInfinite` added to `src/data/query-keys.ts`.
- **i18n** — `kudos.feed.header`, `kudos.feed.error`, `kudos.feed.loading`, `kudos.feed.empty`, `kudos.feed.view_all` keys added to VN and EN translations.

### Changed

- **`useToggleHeart` extended** — optimistic update and rollback now also patch the `allKudosInfinite` (`InfiniteData`) cache, keeping heart state in sync on the KudosFeed screen without a separate refetch (joins the existing `kudoDetail` patch introduced in [1.0.6]).
- **Auth perf** — `fetchAllKudos` (and sibling feed queries) now resolves auth once per page via a `getAuthUserId()` helper; the resolved `authUserId` is passed as an optional param to `getCurrentSunnerId` / `getLikedKudoIds`, eliminating the previous 2-auth-round-trip pattern per page.
- **`KudosCardProps`** — gains an optional `id` field used as a stable list key on the infinite feed.

> No database migration. Gates: tsc 0 errors, jest 1075/1075 (68 suites).

---

## [1.0.9] — 2026-06-28

### Added

- **Account screen + logout** — new `Account` route (`src/screens/account/`) reachable by tapping the avatar on the Profile tab. Displays the signed-in user's avatar, full name, and email address sourced directly from the Supabase session (falls back to "Email unavailable" when absent). A "Log out" button triggers a confirmation `Alert`; on confirm, calls `signOut()` which clears both the Supabase session and the Google session, causing the session-gated `RootNavigator` to return to Login. A loading state is shown while the profile data resolves.
- **`ProfileHeader` avatar tap** — `ProfileHeader` gains an optional `onAvatarPress` prop; when provided, the avatar is wrapped in a `Pressable`. `useProfileScreen` gains an `onAccount` handler that navigates to `'Account'`.
- **i18n** — `account.*` keys added to VN and EN translations: `account.header`, `account.email_label`, `account.email_unavailable`, `account.logout`, `account.logout_confirm_title`, `account.logout_confirm_message`, `account.logout_confirm_cancel`, `account.logout_confirm_ok`.

> No database migration. Gates: tsc 0 errors, jest 1025/1025 (65 suites).

---

## [1.0.8] — 2026-06-28

### Fixed

- **Profile screen showed no account info after Google sign-in** — `useCurrentSunner()` returned `null` for any Google account that was not the single test-email row seeded by `0004_kudos_seed.sql`. Root cause: no DB trigger or app-side upsert auto-provisioned a `sunners` row for new authenticated users. Fix: migration `0019_auto_provision_sunner.sql` adds an `AFTER INSERT ON auth.users` trigger (`handle_new_auth_user`) that creates a `sunners` row on every new sign-in, pulling `full_name` and `avatar_url` from Google identity metadata (falls back to email local-part for `full_name`). A one-time backfill in the same migration fixes already-affected accounts. The upsert is idempotent via `ON CONFLICT` on the partial unique index on `sunners.auth_user_id`.

> **Action required:** Apply migration `0019_auto_provision_sunner.sql` to Supabase. The backfill runs automatically on apply and repairs accounts that already signed in without a `sunners` row.

---

## [1.0.7] — 2026-06-28

### Added

- **Community Standards ("Tiêu chuẩn cộng đồng") screen** — new static-content screen at route `CommunityStandards` (`src/screens/community-standards/`), distinct from the existing `CommunityRules` ("Thể lệ") screen. Content: header "Tiêu chuẩn chung", ROOT FURTHER wordmark, Community Standards section (intro + spam warning + 10 numbered violation criteria), and Security Standards section (commitment, info-security policy, sharing scope, support contact). i18n keys `community_standards.*` added to VN and EN translations. No database migration.

### Changed

- **Notifications `content_hidden` link re-pointed** — the inline "Tiêu chuẩn cộng đồng" link in `content_hidden` notification type previously navigated to `CommunityRules`; now navigates to `CommunityStandards`.
- **Write-Kudo editor toolbar link wired** — the "Tiêu chuẩn cộng đồng" link in the rich-text editor toolbar was previously a no-op; now navigates to `CommunityStandards`.

> No database migration. Gates: tsc 0 errors, jest 986/986 (64 suites).

---

## [1.0.6] — 2026-06-28

### Added

- **View Kudo (KudosDetail) screen** — `KudosDetail` route (was `PlaceholderScreen`) now renders `ViewKudoScreen` (`src/screens/kudos/view-kudo/`). Displays a single kudo full-screen via a shared `KudosCard` in a new `variant: 'detail'` mode: full body (no truncation), photos shown, "Xem chi tiết" action hidden. Handles loading, error, and not-found states. Anonymous sender supported.
- **Data hook** — `src/data/use-kudo-detail.ts` (`useKudoDetail(kudoId)`) backed by `fetchKudoById(kudoId)` in `kudos-queries-feed.ts`. `queryKeys.kudoDetail(kudoId)` added to `src/data/query-keys.ts`.
- **`useToggleHeart` extended** — optimistic update and rollback now also patch the `kudoDetail` cache entry, keeping the detail card heart state in sync with the feed without a separate refetch.
- **i18n** — `kudos.detail.*` keys (`header`, `loading`, `not_found`, `error`) and `kudos.card.anonymous_sender` added to VN and EN translations.

### Changed

- **Anonymous sender display** — `KudosCard` now shows the sender's nickname with a "Người gửi ẩn danh" / "Anonymous sender" subtitle instead of masking the sender name to "???". Affects the All-Kudos feed and the new detail screen app-wide.
- **`KudosDetail` route wired** — `AppStack` `KudosDetail` destination switched from `PlaceholderScreen` to `ViewKudoScreen`. Entry points: `KudosCard` "Xem chi tiết" action, Home screen, and three notification types (`kudos_received`, `heart_received`, `secret_box`).

> No database migration. Gates: tsc 0 errors, jest 965/965 (63 suites).

---

## [1.0.5] — 2026-06-28

### Added

- **Notifications screen** — `Notifications` route (was `PlaceholderScreen`) now renders `NotificationsScreen` (`src/screens/notifications/`). Lists the current user's notifications (capped at 50, refetched on focus). Seven notification types: `kudos_received`, `heart_received`, `secret_box`, `level_up`, `content_hidden`, `badge_collected`, `review_request` — each rendered with a type icon, a localised templated message (message text constructed client-side from per-type i18n templates + `params` bag, VN and EN), relative time, and a red unread dot.
- **"Đánh dấu đọc tất cả"** — header action marks all unread notifications read in one call (`markAll`). Tapping an individual notification marks it read (`markOne`) and navigates per type: `kudos_received` → `KudosDetail`; `secret_box` → `SecretBox`; `level_up` / `badge_collected` → Profile tab; `content_hidden` → `CommunityRules` inline link. `review_request` is a no-op (no admin screen).
- **Data hooks** — `src/data/use-notifications.ts` (`useNotifications()` — list, on-focus refetch, cap 50) and `src/data/use-mark-notifications-read.ts` (`useMarkNotificationsRead()` — `markAll` / `markOne` mutations, invalidates `notifications` + `unreadCount` query keys).
- **`notifications` table extended** — migration `0018_notifications_type.sql` adds `type text CHECK(... 7 values ...)`, `target_id uuid`, and `params jsonb` columns; adds `notif_update` RLS UPDATE policy (`user_id = auth.uid()`). Seeds 7 notifications (one per type) for the test account.

> **Action required:** Apply migration `0018_notifications_type.sql` to Supabase.

---

## [1.0.4] — 2026-06-28

### Added

- **Thể lệ (Community Rules) screen** — new static-content screen at route `CommunityRules` (`src/screens/community-rules/`). Content sections: Hero badge tier explanations (New / Rising / Super / Legend, driven by unique-sender count), the 6-icon Secret Box reward mechanic, and the National Kudos prize. Actions: "Đóng" (go back) and "Viết Kudos" (navigates to `WriteKudo`). i18n keys `community_rules.*` added to VN and EN translations. No new migration.

### Changed

- **Hero badge redesigned — 4 tiers by unique senders** — `toBadgeLabel()` in `src/data/kudos-map.ts` now derives badge from `unique_sender_count` (not total kudos received): New Hero 1–4, Rising Hero 5–9, Super Hero 10–20, Legend Hero >20. `sunners.unique_sender_count int` column added via migration `0016_hero_badge_unique_senders.sql` (backfilled from `kudos_received_count`); `starTier` continues to use `kudos_received_count`. New Hero and Super Hero tiers fall back to text (no badge image asset yet).
- **Secret Box reward is now no-duplicate** — `open_secret_box()` RPC rewritten (migration `0017_secret_box_no_duplicate.sql`): each open awards an icon the recipient does not yet own; once all 6 icons are collected the box opens with `reward: null` and `all_collected: true` surfaced as a toast. Migration also adds a per-user advisory lock and seeds 4 additional unopened boxes for the test account.

> **Action required:** Apply migrations `0016_hero_badge_unique_senders.sql` and `0017_secret_box_no_duplicate.sql` to Supabase.

---

## [1.0.3] — 2026-06-28

### Changed

- **Secret Box reveal reverted to congrats screen** — the in-place reveal introduced in [1.0.2] has been reverted. `SecretBoxReward` component is restored; on a successful open the app navigates to a separate congrats screen showing a physical-product placeholder image, reward name, and an "open another" CTA. `SecretBoxScreen` reverts to idle/opening states only (no reward display inline). Hook `useOpenSecretBox` regains `opened`/`remaining`/`onOpenAnother` surface. i18n keys `secret_box.reward_congrats` and `secret_box.open_another` re-added (VN + EN). No new route, schema, RPC, or migration — migration `0015` is unchanged.

---

## [1.0.2] — 2026-06-28

### Changed

- **Secret Box in-place reveal** *(superseded by [1.0.3])* — reward reveal redesigned from a separate congrats screen to an in-place reveal on `SecretBoxScreen`: the gift box opens and the reward badge renders on the same screen without any navigation. `SecretBoxReward` component removed; i18n keys `reward_congrats` and `open_another` removed. `secret_box.opening` key (added in [1.0.1]) remains.
- **Reward pool updated** — migration `0015_secret_box_reward_pool.sql` supersedes `0014`'s reward pool; `open_secret_box()` RPC now draws from SAA icon/badge names: Touch of Light, Revival, Stay Gold, Flow to Horizon, Beyond the Boundary, Root Further. No schema, route, or data-flow change.

---

## [1.0.1] — 2026-06-28

### Changed

- **Secret Box opening transition** — `SecretBoxScreen` now shows a dedicated opening state while the `open_secret_box()` RPC is in-flight: gift box image dimmed, centred activity spinner, and "Đang mở..." label (i18n key `secret_box.opening`, VN + EN). Previously the screen showed a bare spinner. No route, schema, RPC, or data-flow change.

---

## [1.0.0] — 2026-06-28

### Added

- **Open Secret Box screen** — `SecretBox` route (was placeholder toast on "Mở Secret Box" buttons) now renders `SecretBoxScreen`: tapping the gift box calls the `open_secret_box()` RPC, which opens the current user's oldest unopened box, assigns a random reward from a 6-name pool, and returns `{ reward, remaining }`; the screen reveals the reward and remaining box count.
- **`open_secret_box` RPC** — `SECURITY DEFINER` function (migration `0014_secret_box_open.sql`); all writes to `secret_boxes` are intentionally definer-only through this RPC.
- **`secret_boxes.reward` column** — `text` column added via migration `0014_secret_box_open.sql`; populated atomically by `open_secret_box()`.
- **Data hook** — `src/data/use-open-secret-box.ts` — `useOpenSecretBox()` mutation hook driving the SecretBox screen.
- **Navigation wired** — "Mở Secret Box" buttons on Profile screen and Sun\*Kudos screen now navigate to `SecretBox` (previously showed a placeholder toast).
- **i18n** — `secret_box.*` keys added to VN and EN translations.
- **Box/reward images** — placeholder assets in place; final assets to be hand-exported later.

---

## [0.9.0] — 2026-06-28

### Added

- **Other Profile screen** — `KudosProfile { sunnerId }` route (was `PlaceholderScreen`) now renders `OtherProfileScreen`: profile header, icon-collection placeholder, a "send kudo to X" CTA that opens `WriteKudo` prefilled with that recipient, and the sunner's received kudos list.
- **WriteKudo prefill** — `WriteKudo` route now accepts optional `{ recipientId, recipientName }` params; the compose form prefills the recipient field when both are supplied.
- **Data layer** — three additions:
  - `src/data/use-sunner-profile.ts` — `useSunnerProfile(sunnerId)` fetches any sunner's row by ID via `fetchSunnerById`; exposes `SunnerProfile` (alias of `CurrentSunnerProfile` extended with optional `kudosReceivedCount`).
  - `src/data/kudos-queries-profile.ts` — `fetchKudosForSunner(sunnerId, mode)` added alongside existing `fetchMyKudos`; drives the received-kudos list on `OtherProfileScreen`.
  - `src/data/use-my-kudos.ts` — `useSunnerKudos(sunnerId, mode)` hook added (paginated, backed by `fetchKudosForSunner`).
- **Query keys** — `sunnerProfile(sunnerId)` and `sunnerKudos(sunnerId, mode)` added to `src/data/query-keys.ts`.
- **No schema change** — uses existing `sunners`/`kudos` tables and RLS; no new migrations.

---

## [0.8.0] — 2026-06-28

### Added

- **Profile screen** — `src/screens/profile/profile-screen.tsx` is now fully implemented (was `PlaceholderScreen`). Sections: profile header (avatar / name / team / badge), decorative icon collection (placeholder, no table), personal stats block (reused from existing stats components), and a received/sent-filtered kudos list with tab toggle.
- **Profile tab wired** — `MainTabs` Profile tab now renders `ProfileScreen` (previously `PlaceholderScreen`).
- **Data layer** — three new hooks/queries:
  - `src/data/use-current-sunner.ts` — `useCurrentSunner()` fetches the authenticated user's `sunners` row; `toBadgeLabel` re-exported from `kudos-map.ts` for badge display.
  - `src/data/kudos-queries-profile.ts` — `fetchMyKudos(mode)` queries kudos by received/sent mode for the current user (existing `sunners`/`kudos` tables, no schema change).
  - `src/data/use-my-kudos.ts` — `useMyKudos(mode)` paginated hook driving the Profile kudos list.
- **Query keys** — `currentSunner` and `myKudos(mode)` keys added to `src/data/query-keys.ts`.
- **i18n** — `profile.*` keys added to VN and EN translations. No new tables or migrations (uses existing `sunners`/`kudos` tables + RLS).

---

## [0.7.5] — 2026-06-27

### Added

- **MVP award** — migration `0013_mvp_award.sql` seeds a new "MVP (Most Valuable Person)" award (sort 6, quantity 1, Cá nhân, prize 15.000.000 VNĐ stored as a single entry in the `prizes jsonb` column). No schema change; the `prizes` column was introduced in `0012`. The award-category dropdown on the Award Detail screen now has 6 entries.

---

## [0.7.4] — 2026-06-27

### Added

- **Signature 2025 - Creator award** — migration `0012_signature_creator_award.sql` adds a nullable `prizes jsonb` column to the `awards` table and seeds the new "Signature 2025 - Creator" award (sort 5) with two prize tiers: individual 5.000.000 VNĐ and team 8.000.000 VNĐ. This is the first award with multiple prize tiers; all other awards continue to use the scalar `prize_value` column. The award-category dropdown on the Award Detail screen now has 5 entries.
- **Multi-prize data model** — `Award` type gains `AwardPrize { value, note }` interface and a `prizes: AwardPrize[]` field; `fetchAwards()` selects the new column; `AwardInfoBlock` renders prize tiers in priority order: `prizes[]` → `prize_value` → placeholder.

---

## [0.7.3] — 2026-06-27

### Changed

- **Best Manager award data populated** — migration `0011_best_manager_award.sql` seeds Best Manager with `quantity = 1`, `quantity_unit = 'Cá nhân'`, `prize_value = '10.000.000 VNĐ'`, `sort_order = 4`, and a full description. No schema change. All four SAA awards (Top Talent, Top Project, Top Project Leader, Best Manager) now have complete detail data; the award-category dropdown on the Award Detail screen has 4 entries.

---

## [0.7.2] — 2026-06-27

### Changed

- **Top Project Leader award data populated** — migration `0010_top_project_leader_award.sql` seeds Top Project Leader with `quantity = 3`, `quantity_unit = 'Cá nhân'`, `prize_value = '7.000.000 VNĐ'`, and a full description. No schema change. All three SAA awards (Top Talent, Top Project, Top Project Leader) now have complete detail data.

---

## [0.7.1] — 2026-06-27

### Changed

- **Top Project award data populated** — migration `0009_top_project_award.sql` seeds Top Project with `quantity = 2`, `quantity_unit = 'Tập thể'`, `prize_value = '15.000.000 VNĐ'`, and a full description. No schema change (columns added in `0008`).
- **Quantity display zero-padded** — `AwardDetailScreen` now renders quantity as two digits (e.g. `02/10`) for visual consistency.

---

## [0.7.0] — 2026-06-27

### Added

- **Award Detail screen** — `src/screens/awards/award-detail-screen.tsx` is now fully implemented (was `PlaceholderScreen`). Sections: header with award-category dropdown, KV Kudos banner, highlight header, award info block (badge / name / description / quantity / prize value), and Sun*Kudos promo. Serves both the Awards bottom tab (defaults to first award) and the pushed `AwardDetail` route (preselected `awardId`).
- **Awards tab wired** — `MainTabs` Awards tab now renders `AwardDetailScreen` (previously `PlaceholderScreen`).
- **AwardDetail route wired** — `AppStack` `AwardDetail` destination now renders `AwardDetailScreen` (previously `PlaceholderScreen`).
- **`awards` table extended** — migration `0008_awards_detail_fields.sql` adds `quantity int`, `quantity_unit text`, `prize_value text`; Top Talent seeded with `quantity = 10`, `quantity_unit = 'Cá nhân'`, `prize_value = '7.000.000 VNĐ'`. Other awards default to `NULL` (UI shows placeholder).
- **Data layer** — `Award` type in `src/data/types.ts` gains `quantity`, `quantity_unit`, `prize_value` fields; `fetchAwards()` in `src/data/queries.ts` selects the three new columns; `src/data/use-award-detail.ts` hook drives the screen.
- **i18n** — `award.detail.*` keys (section label/title, quantity label, prize label/note, TBD placeholder, error, retry) added to VN and EN translations.

---

## [0.6.0] — 2026-06-27

### Added

- **Recent searches on Search screen** — Search screen now shows a default (inactive) state listing the current user's last 5 sunner searches (`SearchRecentSection`). Tapping a recent sunner records/bumps the entry and navigates to `KudosProfile`; tapping X removes it optimistically; "View all" expands up to 5. Active search (query typed) hides the recent section.
- **`recent_searches` table** — Supabase table `(user_id → auth.users, sunner_id → sunners, searched_at, UNIQUE(user_id, sunner_id))` with own-row RLS (SELECT/INSERT/UPDATE/DELETE where `user_id = auth.uid()`). Migration: `0007_recent_searches.sql`.
- **Data layer** — `src/data/recent-searches.ts` (Supabase queries) and `src/data/use-recent-searches.ts` hook (`useRecentSearches`, `useRecordRecentSearch`, `useRemoveRecentSearch`); `recentSearches` key added to `query-keys.ts`.
- **i18n** — `kudos.search.recent` and `kudos.search.view_all` keys added to VN and EN translations.

---

## [0.5.0] — 2026-06-27

### Added

- **Search screen** — `src/screens/kudos/search/` is now fully implemented (was `PlaceholderScreen`). Realtime debounced sunner search (300 ms) by `full_name` via Supabase; infinite-scroll pagination (10 rows/page via `useInfiniteQuery`); result rows show avatar + name + department name; empty and error states handled; tap on a result navigates to `KudosProfile`. Email search is out of scope (no `email` column in `sunners`).
- **Search route wired** — `AppStack` now renders `SearchScreen` for the `Search` destination.
- **Data layer** — `use-search-sunners-paged` hook (`src/data/use-search-sunners-paged.ts`) with `sunnerSearchPaged` key added to `query-keys.ts`.
- **i18n** — `kudos.search.placeholder`, `kudos.search.empty`, `kudos.search.error` keys added to VN and EN translations.

---

## [0.4.0] — 2026-06-27

### Added

- **Write Kudo screen** — `src/screens/kudos/write-kudo/` is now fully implemented (was `PlaceholderScreen`). Form fields: recipient search, Danh hiệu/title, markdown rich-text message with toolbar, hashtag picker (≤5), image upload (≤5), anonymous toggle, submit/cancel.
- **WriteKudo route wired** — `AppStack` now renders `WriteKudoScreen` for the `WriteKudo` destination.
- **Supabase Storage** — `kudos-photos` bucket created with RLS (migration `0005_kudos_storage.sql`).
- **Write RLS policies** — INSERT policies on `kudos` and `kudo_hashtags` tables (migration `0006_kudos_rls_write.sql`). Both migrations must be applied to any hosted Supabase project.
- **Data layer** — `use-search-sunners` (recipient search), `use-create-kudo` (mutation hook), `create-kudo` (Supabase insert), `upload-kudo-images` (Storage upload), `write-kudo-validation`, `markdown-format` — all under `src/data/` and `src/features/kudos/`.
- **Markdown rendering** — `KudosCard` body now renders markdown via `react-native-markdown-display`.
- **New native dep** — `react-native-image-picker`; requires `pod install` after `npm install` / `yarn`.
- **New JS dep** — `react-native-markdown-display` (no native linking required).

---

## [0.3.0] — 2026-06-24

### Added

- **Sun*Kudos screen** — full `src/screens/kudos/` implementation: hero section, send-kudo button, highlight carousel with filters, interactive spotlight word-cloud, all-kudos stats, secret-box, recipients list, and kudos feed.
- **Kudos bottom tab** — Kudos tab now renders the real `KudosScreen` (previously `PlaceholderScreen`).
- **KudosProfile route** — new `AppStack` destination for individual kudo-sender profiles.
- **Supabase schema** — 9 new tables (`sunners`, `departments`, `hashtags`, `kudos`, `kudo_hashtags`, `kudo_hearts`, `gift_recipients`, `secret_boxes`, `app_config`) with RLS; `toggle_heart` RPC; migrations `0003_kudos_schema.sql` + `0004_kudos_seed.sql`.
- **Data layer** — `src/data/kudos-*` queries/types and `use-*` hooks (kudos feed, hashtags, hearts, recipients, stats, secret box, spotlight).
- **Logic layer** — `src/features/kudos/` modules: copy-link, toast, filter state.
- **ToastProvider** — added to `App.tsx` provider tree for in-app toast notifications.
- **New native dep** — `@react-native-clipboard/clipboard`; requires `pod install` after `npm install` / `yarn`.
- **i18n** — `kudos.*` keys added to VN and EN translations.

---

## [0.2.0] — 2026-06-22

### Added

- **Home screen** — full `src/screens/home/` implementation: countdown hero (days/hours/mins/secs against `EVENT_DATE`), awards grid, kudos flag-gated section, unread notifications badge.
- **Bottom tab navigation** — `@react-navigation/bottom-tabs`; tabs: SAA 2025 (Home), Awards, Kudos, Profile. Nested inside a NativeStack (`AppStack`) that hosts stack-only destinations (Search, Notifications, AwardDetail, etc.) and `AccessDeniedScreen`.
- **Data layer** — `@tanstack/react-query` (`AppQueryProvider`); hooks `useAwards`, `useKudosFlag`, `useUnreadCount`; `QueryCache.onError` routes 401 → `signOut`, 403 → `AccessDenied` via `setAuthActions` (no nav import in data layer).
- **Supabase schema** — tables `awards`, `feature_flags`, `notifications` with RLS; migrations `supabase/migrations/0001_home_schema.sql` + `0002_home_seed.sql`. Apply to a hosted project: see `supabase/README.md`.
- **Event config** — `src/config/event.ts` exports `EVENT_DATE`; change it once to reschedule the countdown across the entire app.
- **i18n** — `home.*` keys added to VN and EN translations.
- **Provider tree** — `AppQueryProvider` inserted between `AuthProvider` and `RootNavigator`.

---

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
