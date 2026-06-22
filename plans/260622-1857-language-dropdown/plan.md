---
title: "[iOS] Language Dropdown — restyle selector + restrict to VN/EN"
status: completed
priority: P2
branch: feat/login-screen
created: 2026-06-22
---

# [iOS] Language Dropdown

Refine the existing `LanguageSelector` dropdown to match the dedicated MoMorph
design, and restrict supported languages to **VN + EN** (drop JA). Backend i18n
already exists — this trims it. No auth/nav changes.

## Locked decisions (clarifications.md)
- VN + EN only — remove JA everywhere.
- PNG flag assets (VN + UK) in `src/assets/login/`; render via `<Image>` component; replace emoji.
- Dropdown tokens: bg #00070C, border 1px #998C5F, radius 8, padding 6; selected option bg rgba(255,234,158,0.2) radius 2; text Montserrat 500/14 #FFF; order VN, EN.

## Phases (single track — UI refinement + i18n trim)

| # | Phase | Files | Status |
|---|-------|-------|--------|
| 1 | Drop JA from i18n | `src/i18n/types.ts`, `translations.ts`, `storage.ts` | ✓ |
| 2 | PNG flag assets | `src/assets/login/vn-flag.png`, `gb-flag.png`, `dropdown.png` | ✓ |
| 3 | Restyle dropdown | `src/screens/login/components/language-selector.tsx` (+ styles, `<Image>` render) | ✓ |
| 4 | Reconcile types | `login-screen.tsx` (DEFAULT_TEXTS drop JA), `use-login.ts` if needed | ✓ |
| 5 | Update tests | i18n + use-login tests: JA→EN; flags render | ✓ |

## Success criteria (test cases)
- Dropdown shows exactly VN + EN, VN first → TC_LANGDD_FUN_009/010, GUI_001.
- Default VN with flag → TC_LANGDD_GUI_002.
- Open/close toggle → TC_LANGDD_FUN_001/002.
- Select VN/EN updates pill + closes + re-renders UI text instantly → TC_LANGDD_FUN_003/004/007/008.
- Selected option has distinct (cream) background → TC_LANGDD_FUN_005/006.
- tsc clean + all jest tests green (JA cases migrated to EN).

## Out of scope
Auth, navigation, JA language, backend. Login screen layout unchanged except DEFAULT_TEXTS JA removal.

## Risk

- `Language` type is used across i18n + UI + use-login + tests → must change in lockstep (tsc catches drift).
- Existing committed tests reference JA → must migrate (else suite breaks).

## Implementation Outcome

**Shipped:** VN/EN languages only (JA removed from i18n union). PNG flag assets (`vn-flag.png`, `gb-flag.png`, `dropdown.png`) in `src/assets/login/` rendered via `<Image>` component in `language-selector.tsx`. Dropdown restyled to design tokens: bg #00070C, border #998C5F, selected option cream-selected (rgba(255,234,158,0.2)). Dropdown position dynamically calculated via measure callback. i18n `Language` type ('VN'|'EN') is single source of truth; language-selector re-exports it.

**Removed:** react-native-svg-transformer, metro svg config, `src/svg.d.ts`, jest svg mock — not required for PNG-based implementation.

**Test Results:** 28/28 jest tests pass. **Code Review:** 7.5/10 APPROVE_WITH_NITS. H1 (dropdown position crash) + M1 (duplicate Language type in login-screen) fixed. **Deferred nits:** M2 (DEFAULT_TEXTS redundancy), M3 (no LanguageSelector render test).

**Files Modified:** `src/i18n/types.ts` (Language union), `src/i18n/translations.ts`, `src/i18n/storage.ts`, `src/screens/login/components/language-selector.tsx`, `src/screens/login/login-screen.tsx`, test files (28 passing). PNG assets created in `src/assets/login/`.
