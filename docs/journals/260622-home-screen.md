# Home Screen Implementation at Scale

**Date**: 2026-06-22 11:45
**Severity**: Medium
**Component**: Home Screen (iOS), Data Layer, Navigation
**Status**: Resolved

## What Happened

Implemented the full iOS Home screen (MoMorph OuH1BUTYT0) as a large, parallel-track feature: Supabase schema + data hooks + react-query + tabbed navigation + countdown timer + feature-flagged UI. Three concurrent implementer agents built disjoint subsystems (data/schema, navigation, UI) under strict file-ownership boundaries, orchestrator handled integration + auth-error routing. Shipped 81/81 tests, tsc clean, single commit f61a8cf.

## The Brutal Truth

This was **exhausting and fragile**. Orchestrating three independent agents at scale required obsessive governance of file boundaries — one slip and we had merge conflicts mid-stream. The subagents couldn't access MoMorph (MCP limitation), so the orchestrator had to pre-fetch and hand-export assets, turning us into a data courier service. Review caught **five real bugs** that should have been prevented earlier: stale queryClient state on logout, wrong i18n keys, retry loops doubling 401/403 requests, floating async promises, dead props. The feeling: shipping something large and it *barely* held together.

## Technical Details

**Supabase schema** (migrations + RLS + seed):
- `awards`, `feature_flags`, `notifications` tables
- RLS policies tied to `auth.uid()`
- Seed data for dev/test
- Root cause later: design had no schema spec → invented schema wholesale (risk)

**Data layer** (@tanstack/react-query):
- `useAwards`, `useKudosFlag`, `useUnreadCount` hooks
- Central `QueryCache.onError` router: 401 → signOut, 403 → AccessDenied
- Wired via `setAuthActions()` to decouple from navigation (avoided import cycles, but felt like a workaround)

**Navigation** (bottom-tabs + native stack):
- Replaced Login/Home single-stack with `@react-navigation/bottom-tabs` (SAA2025 / Awards / Kudos / Profile)
- 9 placeholder destinations + real AccessDenied screen
- `navigationRef` for 403 route dispatch

**UI hardening**:
- Configurable `EVENT_DATE` (set 2026-12-26, future; design's 26/12/2025 already passed)
- Per-second countdown with "Event Ended" state
- Awards section: loading/empty/error/retry horizontal scroll
- Feature-flagged Kudos section with fallback banner
- FAB with double-tap guard
- Full i18n (home.* keys, VN/EN)

**Failed assumptions / bugs caught in review**:
1. `queryClient.clear()` missing on `signOut` → stale data visible after logout on shared device
2. Wrong i18n key for Kudos description (`home.theme` instead of `home.kudos_description`)
3. Retry logic re-firing on 401/403 instead of early-exit → doubled requests
4. Floating async promise in useEffect (no await/catch)
5. Dead `isLoading` prop on Awards component (unused, never cleaned)

**Integration blocker**: UI agent hardcoded `EVENT_DATE` instead of importing shared const. Caught at integration, fixed with the right import, but it broke DRY.

**git edge case**: test-support file `src/test/` was untracked; git-manager staged only test files, not the imported helper. Would have committed broken code. Amended and restaged.

## What We Tried

1. **Parallel subagent execution** — worked, but required explicit file-ownership boundaries in each prompt and continuous orchestrator awareness.
2. **Central QueryCache error router** — effective for 401/403 handling, but adding `setAuthActions()` as a decoupling layer felt like architecture debt to avoid circular imports.
3. **Pre-fetch + hand-export assets** — workaround for subagents' lack of MoMorph MCP access; added friction but avoided agent re-spawning for every asset.
4. **Configurable EVENT_DATE** — correct decision (design date was already in the past); countdown logic is solid.

## Root Cause Analysis

**Scale governance failure**: Running three agents in parallel on a single feature revealed we have no formal pre-integration checklist. Review caught bugs because we have a good reviewer, not because our process prevented them.

**Assumption bugs**: Two bugs (queryClient clear, i18n key) came from simple oversights — not complexity, just lack of thoroughness in implementation. The countdown worked perfectly, the retry logic was conceptually sound but tactically broken (didn't early-exit on auth errors).

**Schema invention**: Design gave us "awards section" but no schema. We invented `awards`, `feature_flags`, `notifications` tables. This worked, but it's a risk — if the backend API (once real) defines these differently, we're rewriting migrations.

**Subagent MCP limits**: Can't do much here, but it means orchestrators should pre-stage assets and avoid delegating anything that needs live Figma/MCP access.

## Lessons Learned

1. **Explicit file ownership for parallel agents is non-negotiable.** Each agent needs a clear list of "these files are yours, don't touch anything else." The three-agent split here (data-agent: supabase/, data-hooks; nav-agent: navigation/; ui-agent: screens/home/) worked because ownership was explicit upfront.

2. **Integration checklist before review.** Before calling the reviewer, the orchestrator should walk through: are all imports correct? Are shared consts imported, not redefined? Is every async promise handled? Review should catch logic errors, not missing `await` statements.

3. **Decoupling auth handling has a cost.** Using `setAuthActions()` to decouple QueryCache errors from navigation avoided circular imports but added a new concept. If we scale to 10+ screens, we need a real auth-action bus or middleware, not scattered setters.

4. **Test-support files are easy to miss in staged-file reviews.** `src/test/` was written but not staged. Always audit import statements in test files before commit.

5. **Hardcoded values are tech debt the moment they're typed.** The UI agent hardcoded `EVENT_DATE` instead of importing the constant. Lesson: when delegating to agents, spell out imports: "import { EVENT_DATE } from ../config/event-config.ts" — don't just say "use the date."

6. **react-query's refetchOnWindowFocus needs RN wiring.** We configured it for web; iOS needs AppState + focusManager. Deferred, but it's a gap between React and React Native that's easy to miss.

## Next Steps

- **Immediate**: Deploy Supabase migrations to hosted project; cd ios && pod install (new native modules)
- **Before pushing**: Apply any platform-specific fixes (refetchOnWindowFocus AppState wiring if needed)
- **Design debt**: Top Project badge art still using gold-ring fallback; refine once badge design is finalized
- **Process improvement**: Document parallel-agent file-ownership template; add integration checklist before review

---

**Status:** DONE

All tests passing (81/81), tsc clean, code reviewed and integrated, commit ready. Remaining tasks are deployment (Supabase, pod install) and optional design refinement (badge art).
