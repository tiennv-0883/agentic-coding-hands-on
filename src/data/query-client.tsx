/**
 * Configured react-query QueryClient + AppQueryProvider.
 *
 * 401/403 routing — decoupled from navigation (avoids import cycles):
 *   `authActions` is a module-level ref. RootNavigator calls `setAuthActions`
 *   on mount, supplying { onUnauthorized, onForbidden }. The QueryCache
 *   onError handler fires those callbacks; the data layer never imports navigation.
 *
 * Usage (orchestrator wires this):
 *   1. Wrap app: <AppQueryProvider> under <AuthProvider>.
 *   2. In RootNavigator (or wherever signOut + nav are available):
 *        import { setAuthActions } from '../data/query-client';
 *        setAuthActions({ onUnauthorized: signOut, onForbidden: navToAccessDenied });
 */
import React from 'react';
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { mapApiError } from './map-api-error';

// ── Auth-action callback types ────────────────────────────────────────────────

export interface AuthActions {
  /** Called on 401: session expired/invalid. Should sign the user out. */
  onUnauthorized: () => void;
  /** Called on 403: access denied / account disabled. Should navigate to AccessDenied. */
  onForbidden: () => void;
}

// Module-level ref — set once by the navigator layer at startup.
let authActions: AuthActions | null = null;

/**
 * Register auth-action callbacks.
 * Call from RootNavigator (or equivalent) after it has access to signOut + navigation.
 */
export function setAuthActions(actions: AuthActions): void {
  authActions = actions;
}

// ── QueryClient ───────────────────────────────────────────────────────────────

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't retry auth failures (401/403) — retrying just delays the
      // sign-out / access-denied routing and doubles the round-trip (M2).
      retry: (failureCount, error) => {
        const category = mapApiError(error);
        if (category === 'unauthorized' || category === 'forbidden') {
          return false;
        }
        return failureCount < 1;
      },
      staleTime: 30_000, // 30 s — avoids re-fetching on quick tab switches
    },
  },
  queryCache: new QueryCache({
    onError(error) {
      if (!authActions) {
        return; // actions not yet registered — skip (early-boot edge case)
      }
      const category = mapApiError(error);
      if (category === 'unauthorized') {
        authActions.onUnauthorized();
      } else if (category === 'forbidden') {
        authActions.onForbidden();
      }
      // 'unknown' errors: let individual hooks surface them via isError state.
    },
  }),
});

// ── Provider ──────────────────────────────────────────────────────────────────

interface AppQueryProviderProps {
  children: React.ReactNode;
}

/**
 * Mount under <AuthProvider> so all hooks have session context.
 * The orchestrator is responsible for adding this to App.tsx.
 */
export function AppQueryProvider({
  children,
}: AppQueryProviderProps): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
