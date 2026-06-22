import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { queryClient } from '../data/query-client';
import { mapAuthError } from './map-auth-error';
import { AuthContextValue, AuthErrorCode } from './auth-types';

const AuthContext = createContext<AuthContextValue | null>(null);

/** Pull an idToken out of the various GoogleSignin response shapes. */
function extractIdToken(response: unknown): string | null {
  if (!response || typeof response !== 'object') {
    return null;
  }
  const record = response as Record<string, any>;
  return record?.data?.idToken ?? record?.idToken ?? null;
}

function isCancelledResponse(response: unknown): boolean {
  return (
    !!response &&
    typeof response === 'object' &&
    (response as Record<string, unknown>).type === 'cancelled'
  );
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true); // initial session bootstrap
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(null);
  // Ref guard: prevents duplicate sign-in requests on rapid double-tap
  // (immune to stale isLoading state in the callback closure).
  const signingInRef = useRef(false);

  // Auto-login: read persisted session, then stay reactive to auth changes.
  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          setSession(data.session);
        }
      })
      .finally(() => {
        // Don't clear loading if a sign-in started during boot — that flow
        // owns isLoading until it settles (avoids a Login flash mid-sign-in).
        if (active && !signingInRef.current) {
          setIsLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (signingInRef.current) {
      return; // double-click prevention
    }
    signingInRef.current = true;
    setIsLoading(true);
    setErrorCode(null);

    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();

      if (isCancelledResponse(response)) {
        return; // silent — user backed out
      }

      const idToken = extractIdToken(response);
      if (!idToken) {
        setErrorCode('error.auth_failed');
        return;
      }

      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });
      if (error) {
        setErrorCode(mapAuthError(error));
      }
      // On success, onAuthStateChange updates the session → nav gate redirects.
    } catch (error) {
      setErrorCode(mapAuthError(error));
    } finally {
      signingInRef.current = false;
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await GoogleSignin.signOut();
    } catch {
      // Ignore Google sign-out errors; clearing the Supabase session is what matters.
    }
    await supabase.auth.signOut();
    // Drop all cached query data so the next user can't see the previous
    // user's awards/notifications on a shared device (H1).
    queryClient.clear();
    setSession(null);
    setErrorCode(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ session, isLoading, errorCode, signInWithGoogle, signOut }),
    [session, isLoading, errorCode, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
