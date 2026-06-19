import React from 'react';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../auth-context';

// Use the global mockSupabaseInstance set up in jest.setup.ts
const mockSupabase = (globalThis as any).mockSupabaseInstance;

const googleSignIn = GoogleSignin.signIn as jest.Mock;
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

/** Fire the captured onAuthStateChange callback as Supabase would on success. */
async function emitAuthState(session: unknown) {
  const cb = mockSupabase.auth.onAuthStateChange.mock.calls[0][0];
  return act(async () => {
    cb('SIGNED_IN', session);
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } });
  mockSupabase.auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } },
  });
  mockSupabase.auth.signInWithIdToken.mockResolvedValue({ error: null });
});

describe('AuthProvider / useAuth', () => {
  it('auto-logs in from a persisted session (TC_ACC_002 / TC_FUN_012)', async () => {
    const session = { user: { email: 'a@sun.com' } };
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session } });

    const { result } = await renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.session).toEqual(session);
  });

  it('shows no session when none is persisted / expired (TC_FUN_013)', async () => {
    const { result } = await renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.session).toBeNull();
  });

  it('signs in with Google → exchanges idToken → sets session (TC_FUN_005/007/009/011)', async () => {
    googleSignIn.mockResolvedValue({ data: { idToken: 'id-token-123' } });
    const { result } = await renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signInWithGoogle();
    });

    expect(mockSupabase.auth.signInWithIdToken).toHaveBeenCalledWith({
      provider: 'google',
      token: 'id-token-123',
    });
    expect(result.current.errorCode).toBeNull();

    await emitAuthState({ user: { email: 'a@sun.com' } });
    expect(result.current.session).toEqual({ user: { email: 'a@sun.com' } });
  });

  it('sets an error code and no session on auth failure (TC_FUN_010/015)', async () => {
    googleSignIn.mockResolvedValue({ data: { idToken: 'id-token-123' } });
    mockSupabase.auth.signInWithIdToken.mockResolvedValue({
      error: { __isAuthError: true, message: 'invalid', status: 400 },
    });
    const { result } = await renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signInWithGoogle();
    });

    expect(result.current.errorCode).toBe('error.auth_failed');
    expect(result.current.session).toBeNull();
  });

  it('ignores a second tap while a sign-in is in progress (TC_FUN_008)', async () => {
    googleSignIn.mockImplementation(
      () =>
        new Promise(resolve =>
          setTimeout(() => resolve({ data: { idToken: 'id-token-123' } }), 10),
        ),
    );
    const { result } = await renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      const first = result.current.signInWithGoogle();
      const second = result.current.signInWithGoogle();
      await Promise.all([first, second]);
    });

    expect(googleSignIn).toHaveBeenCalledTimes(1);
  });

  it('treats a cancelled Google flow as silent (no error)', async () => {
    googleSignIn.mockResolvedValue({ type: 'cancelled' });
    const { result } = await renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.signInWithGoogle();
    });

    expect(result.current.errorCode).toBeNull();
    expect(mockSupabase.auth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('signs out of both Google and Supabase and clears the session (TC_FUN_014)', async () => {
    const session = { user: { email: 'a@sun.com' } };
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session } });
    const { result } = await renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.session).toEqual(session));

    await act(async () => {
      await result.current.signOut();
    });

    expect(GoogleSignin.signOut).toHaveBeenCalled();
    expect(mockSupabase.auth.signOut).toHaveBeenCalled();
    expect(result.current.session).toBeNull();
  });
});
