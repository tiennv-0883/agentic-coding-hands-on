import { statusCodes } from '@react-native-google-signin/google-signin';
import { AuthErrorCode } from './auth-types';

/**
 * Normalize any thrown auth error into a stable AuthErrorCode (an i18n key),
 * or `null` when there is nothing to show the user (cancelled / in-progress).
 *
 * Pure & total: every input resolves to a code or null. Order matters —
 * most-specific signals first, generic auth failure last, unknown as the
 * safe fallback (user always stays on the Login screen).
 */
export function mapAuthError(error: unknown): AuthErrorCode | null {
  const code = readString(error, 'code');
  const message = readString(error, 'message').toLowerCase();

  // 1. User-initiated cancellation / already-in-progress → silent, no error UI.
  if (
    code === statusCodes.SIGN_IN_CANCELLED ||
    code === statusCodes.IN_PROGRESS
  ) {
    return null;
  }

  // 2. Network failures (fetch / connectivity).
  if (
    message.includes('network') ||
    message.includes('failed to fetch') ||
    code === 'NETWORK_ERROR'
  ) {
    return 'error.network';
  }

  // 3. Disabled / banned / blocked account.
  if (
    message.includes('disabled') ||
    message.includes('banned') ||
    message.includes('blocked') ||
    readNumber(error, 'status') === 403
  ) {
    return 'error.account_disabled';
  }

  // 4. Play services missing → treat as unknown (cannot complete sign-in).
  if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
    return 'error.unknown';
  }

  // 5. Recognizable Supabase / Google auth rejection.
  if (isAuthError(error)) {
    return 'error.auth_failed';
  }

  // 6. Anything else — safe fallback.
  return 'error.unknown';
}

function readString(error: unknown, key: string): string {
  if (error && typeof error === 'object' && key in error) {
    const value = (error as Record<string, unknown>)[key];
    return typeof value === 'string' ? value : '';
  }
  return '';
}

function readNumber(error: unknown, key: string): number | undefined {
  if (error && typeof error === 'object' && key in error) {
    const value = (error as Record<string, unknown>)[key];
    return typeof value === 'number' ? value : undefined;
  }
  return undefined;
}

function isAuthError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const record = error as Record<string, unknown>;
  const status = readNumber(error, 'status');
  return (
    record.__isAuthError === true ||
    (typeof status === 'number' && status >= 400) ||
    readString(error, 'name').includes('Auth')
  );
}
