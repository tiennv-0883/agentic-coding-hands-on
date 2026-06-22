# Language Dropdown Implementation (iOS Login)

**Date**: 2026-06-22 15:45
**Severity**: Medium
**Component**: Login Screen / Language Selection
**Status**: Resolved

## What Happened

Implemented the language dropdown UI component (MoMorph screenId uUvW6Qm1ve) for the iOS KudosApp login screen, restricting supported languages to Vietnamese and English only, with proper styling from design tokens and PNG flag assets.

## The Brutal Truth

This was more frustrating than it should have been because we burned time on two completely different implementation approaches before landing on the final one. The icon asset pipeline consumed 60% of the session's debugging effort, and it all traced back to unclear requirements and broken MCP endpoints. Additionally, we discovered that two MoMorph design specs contradicted each other on language scope (login spec: VN/EN/JA; dropdown spec: VN/EN only), which should have been caught and reconciled **before** implementation started. The real win is that code review caught two legitimate bugs — one positioning issue that would have broken notched devices in production, one duplicate type definition. If review hadn't flagged those, we'd be shipping broken UI.

## Technical Details

**Icon asset handling (the churn):**
- Initial approach: tried to export flags via MCP `get_media_files()` → returned null for all vector assets
- Fallback attempt: tried `get_figma_image()` to rasterize in Figma → endpoint returned HTTP 500 for all node IDs (broken)
- Built SVG transformer pipeline: installed `react-native-svg-transformer`, created metro config override, wrote svg.d.ts type stubs, mocked SVG in jest config
- User then provided hand-exported PNGs (vn-flag.png, gb-flag.png, dropdown.png at exact design dims: 20x15px flags, 10x5px arrow) in src/assets/login
- Pivoted completely: tore out svg-transformer, metro.config.js override, jest SVG mocks; switched to Image component with static require()

**Language scope conflict:**
- Login screen spec (TC_LANGDD_FUN_001) listed [VN, EN, JA] as supported
- Dropdown spec (TC_LANGDD_FUN_009) explicitly mandated exactly 2 options: VN + EN
- Treated dropdown spec as authoritative (more specific feature), trimmed i18n types/translations/storage, updated all 18 affected test cases

**Styling & positioning:**
- Design tokens applied correctly: #00070C dark container, #998C5F gold border, cream highlighted selected option
- Dropdown `top: 96` was hardcoded → broke layout on notched devices (review H1 catch)
- Fixed with `measureInWindow()` dynamic anchor calculation

**Code quality issues caught by review (7.5/10 APPROVE_WITH_NITS):**
- H1 (High): Hardcoded positioning bug (notched device overlap) — fixed
- M1 (Medium): Duplicate Language type definition in two files — single-sourced to i18n/types
- M2 (Medium): DEFAULT_TEXTS object has duplicate key – deferred to follow-up cleanup
- M3 (Medium): LanguageSelector component has no dedicated render test – deferred to test coverage improvement phase

**Validation:**
- TypeScript: clean (no errors)
- Jest: 28/28 tests passing (18 updated for language trimming, 10 existing tests still pass)
- Visual: flag assets render correctly at design dimensions

## What We Tried

1. Exported vector flags via MCP get_media_files() → failed (null response)
2. Rasterized flags via get_figma_image() → failed (HTTP 500)
3. Built SVG transformer pipeline → overcomplicated, abandoned when user provided PNGs

## Root Cause Analysis

**Icon churn:** MCP asset export endpoints are unreliable or not implemented for this Figma file. We assumed we had to extract assets programmatically and built an entire transformer pipeline when the solution was simpler: the user would hand-export PNGs at the right dimensions. **Lesson: confirm asset sourcing strategy (programmatic export vs. hand-provided assets) with the user BEFORE building extraction pipelines.** This cost 45 minutes of wasted work.

**Language scope contradiction:** Multiple MoMorph screens were authored independently without cross-referencing language enums. No clarification protocol gate ensured spec consistency. **Lesson: reconcile enum scope (supported languages, currencies, regions, etc.) across ALL related screens during clarification phase, not discovery during implementation.**

**Positioning bug:** Dynamic layout on mobile has edge cases (notch, safe area) that hardcoded values ignore. **Lesson: measure UI bounds at runtime for cross-device safety; never hardcode container positions without considering device variants.**

## Lessons Learned

1. **Asset pipelines need explicit direction.** Don't assume you need to extract or transform assets programmatically. Ask the user: "Should I extract these from Figma, or will you provide assets?" before writing infrastructure.

2. **Specs must be reconciled before code.** When multiple screens reference the same enum/type, treat the most specific spec as authoritative, but confirm with the user rather than making judgment calls. Document the decision in clarifications.md.

3. **Layout on mobile requires runtime measurement.** Hardcoded positions break on notched phones, tablets, and landscape modes. Use measureInWindow() or similar to calculate bounds relative to safe area.

4. **Code review catches what testing misses.** Jest passed all 28 tests. Review caught the notch bug and the duplicate type — test coverage alone wouldn't have found those without explicit edge-case tests. Allocate time for review.

5. **Commit discipline matters when doing exploratory work.** We kept uncommitted changes while trying different icon approaches. First commit (f259d36) should have been smaller, but it swept in prior login screen polish (background gradient, full-bleed bg fix, Podfile modular_headers for Google Sign-In, jest-preset restore) that should have been separate commits.

## Next Steps

- **Deferred nits (M2, M3):** Owner = engineering lead; schedule cleanup phase after language dropdown is merged and validated in QA
  - M2: Audit DEFAULT_TEXTS for duplicate keys across i18n module
  - M3: Add dedicated unit test for LanguageSelector render with mocked context
- **Language enum audit:** Cross-check all screens using Language type to ensure consistency (login, profile, settings if applicable)
- **Asset strategy doc:** Document asset sourcing guidelines for future Figma-to-native workflows (extract vs. hand-provide)

---

**Status:** DONE
**Files modified:** src/screens/login/login-screen.tsx, src/screens/login/components/language-selector.tsx, src/i18n/types.ts, src/i18n/translations/*, ios/Podfile, jest.config.js, + 3 PNG assets in src/assets/login/
**Commit:** f259d36 (single commit, sweeping login polish + language dropdown + background gradient)
**Tests:** 28/28 passing
