/**
 * Map a Supabase / PostgREST error to a stable category used by the QueryCache
 * error router to trigger auth-layer actions.
 *
 * Status mapping (documented here so deviations surface in tests):
 *   401  — JWT expired, missing, or invalid → session must be refreshed / user signed out.
 *   403  — RLS denied access or account disabled → navigate to AccessDenied.
 *   PGRST301 — PostgREST JWT expired code (maps to 401 category).
 *   "account_disabled" / "user_disabled" message hints → 403 category.
 *
 * Supabase-js surfaces HTTP status in `error.status` (number) and a PostgREST
 * error code in `error.code` (string). Both are checked for defence-in-depth.
 */

export type ApiErrorCategory = 'unauthorized' | 'forbidden' | 'unknown';

export function mapApiError(error: unknown): ApiErrorCategory {
  const status = readNumber(error, 'status');
  const code = readString(error, 'code');
  const message = readString(error, 'message').toLowerCase();

  // ── 401 / JWT expired ──────────────────────────────────────────────────────
  if (
    status === 401 ||
    code === 'PGRST301' ||   // PostgREST: JWT expired
    code === '401'
  ) {
    return 'unauthorized';
  }

  // ── 403 / account disabled / RLS explicit deny ─────────────────────────────
  if (
    status === 403 ||
    code === '403' ||
    message.includes('disabled') ||
    message.includes('account_disabled') ||
    message.includes('user_disabled')
  ) {
    return 'forbidden';
  }

  return 'unknown';
}

// ── helpers ────────────────────────────────────────────────────────────────────

function readString(error: unknown, key: string): string {
  if (error && typeof error === 'object' && key in error) {
    const val = (error as Record<string, unknown>)[key];
    return typeof val === 'string' ? val : '';
  }
  return '';
}

function readNumber(error: unknown, key: string): number | undefined {
  if (error && typeof error === 'object' && key in error) {
    const val = (error as Record<string, unknown>)[key];
    return typeof val === 'number' ? val : undefined;
  }
  return undefined;
}
