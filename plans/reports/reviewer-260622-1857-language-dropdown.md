---
date: 2026-06-22
slug: language-dropdown
scope: language-selector component + i18n trim (JA removal) + SVG infra
tsc: clean
tests: 28 passing
---

## Code Review Summary

### Scope
- `src/screens/login/components/language-selector.tsx` (149 lines)
- `src/assets/login/flags/vn.svg`, `uk.svg`
- `src/i18n/types.ts`, `translations.ts`, `storage.ts`, `i18n-context.tsx`
- `src/screens/login/login-screen.tsx` (DEFAULT_TEXTS)
- `metro.config.js`, `src/svg.d.ts`, `jest.config.js`, `__mocks__/svg-mock.tsx`
- `src/i18n/__tests__/i18n-context.test.tsx`, `translations.test.ts`

### Overall Assessment
Solid implementation. JA is cleanly removed with no stragglers. Design tokens match spec. SVG infrastructure is correctly wired (metro + jest mock + type declaration). Three issues worth addressing before ship: a hardcoded dropdown position that breaks on notched devices, a duplicate `Language` type declaration, and a DRY violation (strings defined twice). No security or data-leak issues.

---

### Critical Issues

None.

---

### High Priority

#### H1 — Hardcoded dropdown `top: 96` breaks on notched devices
**File:** `src/screens/login/components/language-selector.tsx:119`  
**Problem:** The dropdown is rendered inside a full-screen `Modal`. Its position is absolute relative to the viewport. `top: 96` is calibrated for a non-notched device (safe area ≈ 0). On iPhone 14 Pro (`insets.top ≈ 59`), the header `paddingTop` is `71 + 12 = 83`, pill height ~32 px → pill bottom ≈ 115 px. The dropdown (`top: 96`) renders 19 px above the pill bottom and visually overlaps the trigger. On iPhone SE (no notch), `top: 96` clears fine.

**Fix:** Pass the pill's measured `pageY` to the Modal, or use `onLayout`/`measure` to compute position dynamically.
```tsx
// Option A: measure the pill ref and store its bottom Y
const pillRef = useRef<View>(null);
const [dropdownTop, setDropdownTop] = useState(96); // safe fallback

const openDropdown = () => {
  pillRef.current?.measure((_x, _y, _w, h, _px, py) => {
    setDropdownTop(py + h + 4); // 4px gap
    setOpen(true);
  });
};
```
Then replace `top: 96` with `top: dropdownTop` in the dropdown style.

---

### Medium Priority

#### M1 — Duplicate `Language` type declaration
**Files:** `src/i18n/types.ts:2` and `src/screens/login/components/language-selector.tsx:15`

Both export `type Language = 'VN' | 'EN'`. They're structurally identical today so tsc is happy. If they ever diverge (e.g. someone adds `'KO'` to one), TypeScript would still compile without error because structural matching — but behavior would silently break.

`login-screen.tsx` imports `Language` from `language-selector.tsx`, while `i18n-context` / `storage` / `translations` use the one from `i18n/types.ts`. These are two independent type aliases that happen to match.

**Fix:** Remove the re-declaration in `language-selector.tsx`, import from `i18n/types`:
```tsx
// language-selector.tsx
import type { Language } from '../../../i18n/types';
// remove: export type Language = 'VN' | 'EN';
```
`login-screen.tsx` would then import from `i18n/types` (or re-export via `language-selector` — either is fine, but single source of truth is better).

#### M2 — DEFAULT_TEXTS in `login-screen.tsx` duplicates `translations.ts`
**File:** `src/screens/login/login-screen.tsx:13–25`

`DEFAULT_TEXTS` hardcodes the same VN/EN strings already in `translations.ts`. This is a DRY violation: a string change requires two edits. The `texts` prop / `DEFAULT_TEXTS` path exists to allow prop-driven overrides (Storybook, tests), but the fallback values should come from the i18n system, not a parallel copy.

**Fix (minimal):** Remove `DEFAULT_TEXTS` and have `LoginContainer` always supply `texts` via `useLogin`. `LoginScreen` can still accept optional `texts` prop for test overrides but shouldn't need a hardcoded fallback map.

Alternatively: import from `translations.ts` directly rather than re-declaring:
```ts
import { translations } from '../../i18n/translations';
const DEFAULT_TEXTS = {
  VN: { description: translations.VN['login.description'], ... },
  ...
};
```
This is less ideal — the cleaner path is the container-always-provides approach.

#### M3 — No component test for `LanguageSelector`
The component's open/close toggle, `onLanguageChange` callback, `accessibilityState`, and flag rendering have no test coverage. `use-login.test.ts` exercises the hook layer but not the UI. `i18n-context.test.tsx` covers persistence. The dropdown interaction (tap item → calls handler + closes) is untested.

**Recommendation:** Add `src/screens/login/__tests__/language-selector.test.tsx` covering at minimum:
- Renders pill with current language label
- Tap pill → dropdown visible
- Tap option → `onLanguageChange` called + dropdown closes
- Selected item has `accessibilityState.selected = true`

---

### Minor Issues

#### N1 — Flag SVG aspect ratios will letterbox at 24×24
**Files:** `vn.svg` (viewBox 30×20, 3:2), `uk.svg` (viewBox 60×30, 2:1)

`react-native-svg` defaults to `preserveAspectRatio="xMidYMid meet"`, so both flags will render smaller than 24×24 with transparent padding (VN ≈ 24×16, UK ≈ 24×12). Functionally harmless but the flags will appear smaller than the design's 24×24 spec and won't fill the full icon frame. To match spec exactly, either use square viewBox SVGs or add `preserveAspectRatio="none"` (will stretch slightly but fills the frame).

#### N2 — `react-native-svg-transformer` in `devDependencies` only
**File:** `package.json`

`react-native-svg-transformer` is a devDependency. Metro's transformer runs at bundle time, so this is technically correct for development builds. However, EAS Build (production) and CI bare-workflow builds need it present. If your `package.json`'s `devDependencies` are pruned in production (`npm install --production`), the Metro config would fail to resolve `babelTransformerPath`. Confirm your build pipeline does NOT prune devDeps for the RN bundler step — if it does, move to `dependencies`.

---

### Positive Observations
- JA removal is complete: zero `'JA'` or `'ja'` references anywhere in `src/`.
- Design tokens match spec precisely: `#00070C` bg, `#998C5F` border, `borderRadius: 8`, `padding: 6`, `rgba(255, 234, 158, 0.2)` active highlight, VN-first order, exactly 2 options.
- Font (`Montserrat 500/14`) and white color on both pill and dropdown labels are correct.
- `handleSelect` correctly calls `setOpen(false)` before `onLanguageChange` — no state ordering issue.
- `accessibilityState={{ selected: isSelected }}` is present on each menu item — correct.
- `onRequestClose` on the Modal handles Android back button.
- `i18n-context.tsx` cancellation guard (`active` flag on `useEffect`) prevents setState-after-unmount.
- SVG infrastructure (`metro.config.js` + `svg.d.ts` + jest mock) is textbook-correct and will not cause New Arch issues (transformer is build-time only).
- `storage.ts` input validation: rejects stored value not in `SUPPORTED` array, falls back to `'VN'` — defensive.
- `error.cancelled` empty-string → `null` pipeline in `useLogin` is tested explicitly.

---

### Recommended Actions (priority order)
1. **[H1]** Fix `top: 96` hardcode — use dynamic `measure()` to position dropdown below pill regardless of safe area.
2. **[M1]** Remove the duplicate `Language` type from `language-selector.tsx`; import from `i18n/types`.
3. **[M2]** Eliminate `DEFAULT_TEXTS` duplication in `login-screen.tsx` — source strings from i18n, not parallel constants.
4. **[M3]** Add `language-selector.test.tsx` for toggle/select/accessibility behavior.
5. **[N1]** Decide on flag rendering: square viewBox or `preserveAspectRatio="none"` to avoid letterboxing.
6. **[N2]** Confirm EAS/CI build pipeline doesn't prune devDeps before Metro bundling.

---

### Metrics
- Type Coverage: Clean (tsc --noEmit passes)
- Test Coverage: 28 tests passing; `LanguageSelector` UI has 0 direct tests
- Linting Issues: Not run (reviewer scope)

### Unresolved Questions
- Is the dropdown expected to appear flush below the pill on all device sizes? If so, H1 is blocking.
- Was `DEFAULT_TEXTS` in `login-screen.tsx` intentionally retained as a Storybook/snapshot escape hatch, or is it a leftover from before `useLogin` was wired?

---

**Status:** DONE_WITH_CONCERNS  
**Summary:** Language dropdown is functionally correct and design-token-accurate. Two concerns may affect production quality: the hardcoded `top:96` will visually mis-position the dropdown on notched devices (iPhone 14/15 Pro), and the duplicate `Language` type is a future divergence trap. Remaining findings are medium/nit severity.  
**Score:** 7.5/10  
**Verdict:** APPROVE_WITH_NITS (ship after H1 fix; M1/M2 can follow in cleanup PR)
