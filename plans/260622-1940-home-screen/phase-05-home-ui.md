# Phase 5 — Home UI (Track A)

**Track:** A | **Priority:** P1 | **Status:** completed | **Depends on:** none (parallel to B)

## MoMorph refs
- [iOS] Home: https://momorph.ai/files/9ypp4enmFmdK3YAFJLIu6C/screens/OuH1BUTYT0
- Clarifications: plans/260622-1940-home-screen/clarifications.md
- Design notes: plans/260622-1940-home-screen/design/home-design-notes.md

## Goal
Code Home screen Ut from Figma as presentational components with **mock data from design content**
(Top Talent/Top Project, VN paragraphs, "Thời gian: 26/12/2025"). Run via `momorph-implement-design`.

## Out of scope (Track B / phase 6 owns)
- Real Supabase data, react-query hooks, live countdown, navigation actions, i18n key wiring.
- Icons: build `src/components/icons/` via SvgXml (R1) — search, bell, 4 nav, arrow, pen, kudos.
  Flags reuse `src/assets/login/` PNGs + dropdown.png. Reuse `language-selector.tsx`.

## Integration contract (props phase 6 fills)
- Sections expose props/callbacks: `awards[]+state`, `unreadCount`, `kudosEnabled`,
  `countdown{days,hours,minutes,ended}`, `on*` handlers (search/bell/aboutAward/aboutKudos/
  awardDetail/kudosDetail/fabPen/fabKudos). Awards renders loading/empty/error+Retry slots.
- File ownership: `src/screens/home/*`, `src/components/icons/*` (disjoint from Track B).
- Assets: download via MoMorph get_media_files at forge time (URLs expire ~600s); reuse existing
  root-further.png / logo-saa.png / bg-keyvisual.png. Banner/award-badge need fresh PNGs.

## Success criteria
Full layout renders with mock data (TC_GUI_001); awards states present (TC_GUI_002/003/004);
kudos section + fallback present; FAB + bottom nav styled (gold active). No real data/nav yet.
