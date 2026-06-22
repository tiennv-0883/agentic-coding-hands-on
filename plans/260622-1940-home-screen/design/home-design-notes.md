# [iOS] Home — Design Notes (from MoMorph)

Frame 375-wide, dark theme (#00101A base), scrollable. Screen overview: SAA 2025 intro
with hero, event info, quick-nav buttons, awards list, Kudos section, FAB, fixed bottom nav.

## Sections (15 specs)
1. **Header** (fixed top): time, SAA logo (left), language switcher (VN flag + "VN" + arrow), search icon, notification bell (with unread badge dot when unread>0). Actions: language→modal, search→Search screen, bell→Notifications panel.
2. **Hero / Main content**: "ROOT FURTHER" theme logo (2.1); "Coming soon" label; countdown 3 blocks DAYS/HOURS/MINUTES (digit-style); "Thời gian: 26/12/2025"; "Địa điểm: Âu Cơ Art Center"; "Tường thuật trực tiếp tại Group Facebook Sun* Family"; buttons ABOUT AWARD (2.2) + ABOUT KUDOS (2.3) (label + arrow icon).
3. **Theme description** paragraph (mms_3_note) — long static VN text about "Root Further".
4. **Awards section**: header (4.1: "Sun* Annual Awards 2025" small label + "Hệ thống giải thưởng" title) + horizontally scrollable award cards (4.2). Each card: award image (160x160 circular gold badge), name (e.g. Top Talent / Top Project), truncated description, "Chi tiết" + arrow link → Award Detail. States: loading, empty, error+Retry.
5. **Kudos section** (feature-flagged isKudosAvailable): header (5.1: "Phong trào ghi nhận" + "Sun* Kudos") + banner image (5.2: dark bg + gold diagonal + Sun* S + KUDOS logo); "ĐIỂM MỚI CỦA SAA 2025" badge; description paragraph; "Chi tiết" button (5.3) → Kudos detail. Hidden entirely if feature disabled. Banner fallback placeholder on image error.
6. **FAB** (fixed bottom-right, above nav): pill with Pencil icon (→ WriteKudo form) + S/Kudos icon (→ Kudos feed). Cream bg. Double-tap prevention.
7. **Bottom nav bar** (fixed): 4 tabs — SAA 2025 (home icon, ACTIVE gold), Awards (trophy), Kudos (heart), Profile (person). Active gold, inactive reduced opacity.

## Test cases (32) — behavior map
- ACC: authed→Home; unauth→Login; API 401→Login; API 403→Access Denied; post-login Home replaces back stack; return via SAA2025 tab.
- GUI: full layout; Awards loading/empty/error states; Kudos hidden when unavailable; notification badge visible when unread>0 else hidden.
- FUN: countdown updates per second to event date; "Coming soon" hidden after event; Awards error→Retry refetch; award "Chi tiết"→detail; awards horizontal scroll; bell→notifications; ABOUT AWARD→Awards overview; ABOUT KUDOS→Kudos overview; Kudos shown when flag true; banner fallback; Kudos "Chi tiết"→detail; FAB pencil→WriteKudo (+double-tap once); FAB S/Kudos→Kudos feed; nav tabs Awards/Kudos/Profile; SAA2025 active state; language switcher modal; search→Search.

## Colors / type
- Base bg #00101A; accent gold/cream #FFEA9E; gold border ~#998C5F; text #FFFFFF. Font Montserrat.
- Countdown digits: dark digit cells with light numerals.
- Buttons (ABOUT AWARD/KUDOS): outlined/cream variants per design image.

## Assets (download via get_media_files; URLs expire ~600s). node → role
- 6885:8979 hero keyvisual bg (PNG, full top), 6885:8980 keyvisual overlay (PNG)
- I6885:8984;65:1590 ROOT FURTHER (PNG, already have as root-further.png)
- I6885:9057;88:1827;65:1760 SAA logo (PNG, have as logo-saa.png)
- VN flag / down arrow: null (vector) → reuse src/assets/login/flags + dropdown.png
- I6885:9057;88:1869 search icon (SVG), I6885:9057;88:1830 bell icon (SVG)
- I6885:9026;28:1997 / I6885:9027 arrow icon (SVG, shared) — ABOUT buttons + Chi tiết arrows
- Award card BG I6885:9033;72:2115 (PNG gold badge), award name images Top Talent/Top Project (PNG)
- 6885:9043 Kudos banner bg (PNG), 6885:9045 Kudos logo (SVG)
- I6885:9058;75:2164 Pen icon (null/vector), I6885:9058;75:2166 Kudos FAB icon (null/vector)
- Nav bar icons I6885:9056;75:2010/2013/2016/2019 (SVG x4: home/trophy/heart/person)

## Notes
- Countdown event date already past (26/12/2025 vs today 2026-06-22) → use configurable EVENT_DATE + "Event Ended".
- Supabase schema NOT defined by design — must be invented in blueprint.
