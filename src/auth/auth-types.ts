import { Session } from '@supabase/supabase-js';

/**
 * Auth error codes. Values are i18n translation keys (see Translations) so the
 * container can localize directly via t(errorCode). The auth layer stays
 * language-agnostic and never surfaces raw backend messages.
 * `null` = no error to show (e.g. user cancelled the Google flow).
 */
export type AuthErrorCode =
  | 'error.auth_failed'
  | 'error.network'
  | 'error.account_disabled'
  | 'error.unknown';

export interface AuthContextValue {
  session: Session | null;
  /** True during the initial session bootstrap AND during an active sign-in. */
  isLoading: boolean;
  errorCode: AuthErrorCode | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}
