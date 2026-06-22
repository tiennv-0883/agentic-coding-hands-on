# Clarifications — [iOS] Home

MoMorph refs:
- [iOS] Home: https://momorph.ai/files/9ypp4enmFmdK3YAFJLIu6C/screens/OuH1BUTYT0
- fileKey: 9ypp4enmFmdK3YAFJLIu6C | screenId: OuH1BUTYT0

## Session 2026-06-22
- Q: Scope (many APIs/screens don't exist)? → A: **Full Supabase integration** — create tables (awards, kudos feature flag, notifications), seed, real fetch, 401→Login / 403→Access Denied
- Q: Bottom nav (4 tabs) + FAB + nav buttons? → A: **bottom-tabs + placeholders** — @react-navigation/bottom-tabs; Home in SAA 2025 tab; placeholder screens for Awards/Kudos/Profile + targets (Search, Notifications, Award Detail, WriteKudo); wire buttons/FAB
- Q: Countdown 26/12/2025 already past? → A: **Configurable event date (const/env) + live per-second countdown + "Event Ended" state** when past

## Session 2026-06-22 (blueprint rest point)
- Q: Icon strategy? → A: **Hand-export PNGs** (user exports SVG icons → PNG into src/assets/home, render via <Image>; like flags). Reuse existing flag PNGs.
- Q: Data fetching? → A: **Add @tanstack/react-query** (loading/empty/error/retry + central onError for 401→Login / 403→AccessDenied)
- Q: EVENT_DATE? → A: **Future date** (use 2026-12-26 as configurable const so live countdown is visible)
- Q: Award/Kudos images? → A: **Bundle as RN assets** (src/assets/home; awards.image_url maps to local bundled asset key)
- Default: notifications = on-focus refetch (not realtime)

## (superseded) earlier open items
- Icon strategy: many SVG icons (search, bell, nav bar x4, arrows, pen, kudos logo). MoMorph flags=null + get_figma_image=500. Options: re-add react-native-svg-transformer, OR react-native-svg SvgXml from downloaded .svg, OR user hand-exports PNGs. Reuse existing src/assets/login/flags PNGs for VN/UK flag.
- Supabase schema (design defines NO db schema — invent): awards(id,name,image_url,description,sort_order), feature_flags(key,enabled) or env for isKudosAvailable, notifications(id,user_id,read_at) → unread count.
- How tables get created on the hosted Supabase project (migrations / SQL / dashboard).
