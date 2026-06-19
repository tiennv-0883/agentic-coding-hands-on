import { statusCodes } from '@react-native-google-signin/google-signin';
import { mapAuthError } from '../map-auth-error';

describe('mapAuthError', () => {
  it('returns null when the user cancels the Google flow (TC_FUN_010 cancel path)', () => {
    expect(mapAuthError({ code: statusCodes.SIGN_IN_CANCELLED })).toBeNull();
  });

  it('returns null when a sign-in is already in progress', () => {
    expect(mapAuthError({ code: statusCodes.IN_PROGRESS })).toBeNull();
  });

  it('maps network failures to error.network (TC_FUN_010)', () => {
    expect(mapAuthError({ message: 'Network request failed' })).toBe(
      'error.network',
    );
    expect(mapAuthError({ code: 'NETWORK_ERROR' })).toBe('error.network');
  });

  it('maps disabled/banned/blocked accounts to error.account_disabled (TC_FUN_015)', () => {
    expect(mapAuthError({ message: 'User account is disabled' })).toBe(
      'error.account_disabled',
    );
    expect(mapAuthError({ message: 'User is banned' })).toBe(
      'error.account_disabled',
    );
    expect(mapAuthError({ status: 403, message: 'forbidden' })).toBe(
      'error.account_disabled',
    );
  });

  it('maps Play Services unavailable to error.unknown', () => {
    expect(
      mapAuthError({ code: statusCodes.PLAY_SERVICES_NOT_AVAILABLE }),
    ).toBe('error.unknown');
  });

  it('maps recognizable Supabase auth rejections to error.auth_failed (TC_FUN_010)', () => {
    expect(
      mapAuthError({ __isAuthError: true, message: 'Invalid token' }),
    ).toBe('error.auth_failed');
    // A numeric status (non-403) marks it as an auth error → auth_failed.
    expect(mapAuthError({ name: 'AuthApiError', status: 400 })).toBe(
      'error.auth_failed',
    );
  });

  it('falls back to error.unknown for unrecognized errors', () => {
    expect(mapAuthError(undefined)).toBe('error.unknown');
    expect(mapAuthError('a string')).toBe('error.unknown');
    expect(mapAuthError({ foo: 'bar' })).toBe('error.unknown');
    // A success-range status must NOT be treated as an auth error.
    expect(mapAuthError({ status: 200 })).toBe('error.unknown');
  });
});
