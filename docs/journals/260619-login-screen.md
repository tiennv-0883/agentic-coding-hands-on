# iOS Login Screen Implementation — Subagent MCP Limitation Exposed

**Date**: 2026-06-19 02:15
**Severity**: Medium (shipped working, lesson caught early)
**Component**: Authentication / UI / Track A + Track B
**Status**: Resolved

## What Happened

Implemented the iOS login screen for KudosApp using the Takumi two-track MoMorph pipeline (UI + backend concurrent). Spawned background UI implementer subagent to code the LoginScreen from Figma (screenId 8HGlvYGJWq) while orchestrator handled i18n, Supabase/Google Sign-In integration, and react-navigation session gating. All 29 jest tests pass. One commit on feat/login-screen (8a4016f), ready for native env setup.

## The Brutal Truth

The fundamental assumption underlying the two-track parallel model — that subagents can fetch MCP design data independently — **does not hold**. Subagents have no MCP permissions. The orchestrator spent an hour discovering this: spawned the UI agent with a MoMorph URL, agent got blocked immediately trying to call `get_frame()`, had to be re-dispatched with pre-fetched node tree, styles, and downloaded asset paths instead.

This is frustrating because it undermines the claimed parallel independence of Track A and Track B. Track B had to yield to fetch Track A's dependencies. It breaks the mental model and adds a discovery tax every time a new subagent is spawned.

## Technical Details

**The Blocking Issue:**
```
UI Subagent Error: MCP tool 'momorph/get_frame' not accessible
  Root cause: MCP permissions bound to parent session, not inherited by spawned subagents
  Impact: Agent blocked after 2 minutes, no alternative path forward
```

**The Fix:**
- Orchestrator called `momorph.get_frame(screenId)` → retrieved full node tree
- Downloaded all referenced assets (logo.png, background.png) to `/assets/` locally
- Re-dispatched agent with concrete Figma specs + local file paths + explicit instruction: "do NOT call MCP — assets are local"
- Agent completed LoginScreen successfully with pixel-matched design

**Secondary Issues (Caught & Fixed):**
1. `react-native-svg` imported by UI but missing from `package.json` → tester caught at jest run, installed during backend phase
2. `StyleSheet.absoluteFillObject` not available on RN 0.86 types (it's RN 0.87+) → replaced with `{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }`
3. **High severity correctness bug (review 8.2/10):** `isLoading` state collapsed during Google sign-in — `getSession().finally()` fired while user was signing in, splash screen dismissed mid-auth. Fixed: added `signingInRef` gate that blocks `setIsLoading(false)` until post-sign-in.
4. **High severity validation bug:** `isAuthError` matched any numeric status ≥ 0, catching success (200) as errors → restricted to `status >= 400`

## What We Tried

1. **First approach:** Spawned UI subagent with MoMorph URL, expected it to fetch design autonomously
   - **Why it failed:** No MCP permissions on subagent
   - **Time lost:** ~60 minutes diagnosis + re-dispatch

2. **Corrected approach:** Orchestrator pre-fetches all design data, re-dispatches agent with concrete specs
   - **Why it worked:** No MCP dependencies, agent works offline from specs + local assets
   - **Lesson:** This is now the pattern for any MCP-dependent subagent work

3. **Review cycle:** Initial implementation had race condition + validation bug
   - **First fix:** Added `signingInRef` boolean to guard `setIsLoading(false)`
   - **Second fix:** Tightened `isAuthError` condition to `status >= 400`
   - **Result:** 29/29 tests pass post-fix

## Root Cause Analysis

**Primary:** Subagent MCP permission model was not documented in the two-track playbook. Assumption was wrong: "orchestrator spawns independent agents that fetch their own design data" does not work. MCP is tied to the parent session.

**Secondary:** The review feedback (8.2/10 with High bugs) suggests the initial implementation did not stress-test async state transitions adequately. `isLoading` state management in concurrent sign-in is non-trivial and needs explicit guards.

**Tertiary:** The `isAuthError` logic was overly broad — numeral status codes were treated as error indicators without range checking. Simple oversight.

## Lessons Learned

1. **MCP dependencies must be resolved in the main thread, not subagents.** For any feature that needs Figma/design-system MCP calls, the orchestrator must fetch first, then dispatch agents with concrete specs. Parallel doesn't mean independent — it means async execution with pre-fetched context.

2. **Async state collapse is insidious in auth flows.** Using `.finally()` blindly on Promise chains can dismiss loaders mid-transaction. Always guard state transitions with explicit reference bools (like `signingInRef`) or state machines. Never assume `.finally()` semantics are safe for UI state.

3. **Validation logic needs range thinking, not just presence.** `isAuthError` should have been `status && status >= 400` from day one, not `status` alone. Single-condition boolean guards are easy to miss during review.

4. **Two-track model needs explicit dependency mapping.** Document which Track A outputs are needed for Track B prereqs. Don't assume full parallel independence.

## Next Steps

1. **Immediate:** Real environment setup (Supabase project credentials, Google OAuth 2.0 keystore, Info.plist scheme registration, CocoaPods) — not automated, manual native ops. Owner: mobile infra / ops.

2. **Short-term:** Add a runbook to `.claude/rules/momorph/momorph-development.md` clarifying MCP pre-fetch in orchestrator before subagent dispatch. This prevents the same discovery tax in the next feature.

3. **Medium-term:** Extract the i18n error mapping (auth error codes → localized messages) into a shared const. Right now it lives in `use-login.ts` — as more auth flows emerge (reset password, signup), this should be a dedicated error-localization service.

4. **Testing:** Once native env is ready, manual testing of Google sign-in flow on iOS simulator + real device. Supabase idToken exchange can have subtle edge cases (token expiry, refresh, state persistence across app restarts).

---

**Status**: DONE
