# Phase 02 — i18n (Translations, Context/Hook, Persistence)

## Context
- Plan: `plan.md` · Clarifications: `clarifications.md`
- Lightweight custom i18n (no i18next). Default VN. Persist selection in AsyncStorage.
- Parallel-runnable with phase-01. Feeds phase-05.

## Overview
- **Priority:** P1 · **Status:** completed
- Typed translations for VN/EN/JA, `I18nProvider` + `useTranslation` hook, AsyncStorage persistence, default VN. KISS — only the strings needed now, structured to extend.

## Key insights
- UI's `Language` type = `'VN'|'EN'|'JA'` (from `src/screens/login/components/language-selector.tsx`). i18n MUST align to it (single source of truth — re-export UI's type OR define in i18n and have container map). To avoid Track A coupling, **define `Language` in i18n** and ensure values match; container reconciles.
- UI already has DEFAULT_TEXTS hardcoded; container will instead supply `texts` from i18n so language switching re-renders (TC_FUN_004).
- Strings needed now: `login.description`, `login.copyright`, `login.button`, plus error keys (`error.auth_failed`, `error.network`, `error.account_disabled`, `error.cancelled`, `error.unknown`).

## Data flow
AsyncStorage `@app/language` → `I18nProvider` (load on mount, default VN) → context `{ language, setLanguage, t }` → `useTranslation()` consumers (container) → on `setLanguage`: update state + persist.

## Related code files
**Create:**
- `src/i18n/types.ts` (`Language`, `TranslationKeys`, `Translations`)
- `src/i18n/translations.ts` (VN/EN/JA objects, typed)
- `src/i18n/i18n-context.tsx` (`I18nProvider`, `useTranslation`)
- `src/i18n/storage.ts` (get/set persisted language)
**Modify:** none (App.tsx wiring happens in phase-04/05).

## Implementation steps
1. `types.ts`: `export type Language='VN'|'EN'|'JA'`; define nested keys type for login + error namespaces.
2. `translations.ts`: typed `Record<Language, Translations>`; reuse exact VN/EN/JA strings already in UI's DEFAULT_TEXTS for description/copyright/button; add error strings per language.
3. `storage.ts`: `loadLanguage(): Promise<Language>` (fallback VN on miss/parse error), `saveLanguage(lang)`. try/catch, never throw to UI.
4. `i18n-context.tsx`: state `language` (init VN), `useEffect` load persisted on mount, `setLanguage` persists + sets state, `t(key)` resolver (dot-path or flat). Export `useTranslation()` throwing if outside provider.
5. `npx tsc --noEmit`.

## Todo
- [x] `types.ts` Language + key types
- [x] `translations.ts` VN/EN/JA (match existing UI strings)
- [x] `storage.ts` load/save w/ VN fallback
- [x] `i18n-context.tsx` provider + hook + `t`
- [x] `tsc --noEmit` clean

## Success criteria
- `useTranslation().t('login.description')` returns correct string per active language → supports **TC_FUN_002/003/004** (dropdown lists VN/EN/JA; selecting re-renders description + copyright).
- Selected language persists across app restart (manual: switch JA, reload, still JA).
- Default VN on first launch (TC_FUN_002 baseline).
- Typo-safe: unknown key fails TS compile.

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| `Language` type drift vs UI | Med×Med | Keep values identical; container is the only mapping point; phase-05 asserts compatibility |
| AsyncStorage read race on boot | Low×Low | Default VN until loaded; provider exposes ready state if needed |

## Security notes
- Language is non-sensitive. No PII in storage key.

## Next steps
Feeds phase-05 container. No blocker on 01/03/04.
