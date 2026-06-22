import { mapApiError } from '../map-api-error';

describe('mapApiError (TC_ACC_003/004)', () => {
  describe('401 / unauthorized (TC_ACC_003)', () => {
    it('maps HTTP 401 status to unauthorized', () => {
      expect(mapApiError({ status: 401, message: 'Unauthorized' })).toBe(
        'unauthorized'
      );
    });

    it('maps PostgREST JWT expired (PGRST301) to unauthorized', () => {
      expect(mapApiError({ code: 'PGRST301', message: 'JWT expired' })).toBe(
        'unauthorized'
      );
    });

    it('maps string code "401" to unauthorized', () => {
      expect(mapApiError({ code: '401', message: 'Invalid token' })).toBe(
        'unauthorized'
      );
    });

    it('prioritizes status 401 over other fields', () => {
      expect(
        mapApiError({
          status: 401,
          code: '403',
          message: 'account disabled'
        })
      ).toBe('unauthorized');
    });
  });

  describe('403 / forbidden (TC_ACC_004)', () => {
    it('maps HTTP 403 status to forbidden', () => {
      expect(mapApiError({ status: 403, message: 'Forbidden' })).toBe(
        'forbidden'
      );
    });

    it('maps string code "403" to forbidden', () => {
      expect(mapApiError({ code: '403', message: 'Access denied' })).toBe(
        'forbidden'
      );
    });

    it('maps account_disabled message hint to forbidden', () => {
      expect(
        mapApiError({ message: 'account_disabled', status: 400 })
      ).toBe('forbidden');
    });

    it('maps user_disabled message hint to forbidden', () => {
      expect(mapApiError({ message: 'user_disabled' })).toBe('forbidden');
    });

    it('maps generic "disabled" message hint to forbidden', () => {
      expect(mapApiError({ message: 'User account is disabled' })).toBe(
        'forbidden'
      );
    });

    it('case-insensitive matching for "disabled" hint', () => {
      expect(mapApiError({ message: 'ACCOUNT DISABLED' })).toBe('forbidden');
      expect(mapApiError({ message: 'Account Disabled' })).toBe('forbidden');
    });
  });

  describe('unknown / other errors', () => {
    it('maps HTTP 5xx errors to unknown', () => {
      expect(mapApiError({ status: 500, message: 'Internal Server Error' })).toBe(
        'unknown'
      );
      expect(mapApiError({ status: 502, message: 'Bad Gateway' })).toBe(
        'unknown'
      );
      expect(mapApiError({ status: 503, message: 'Service Unavailable' })).toBe(
        'unknown'
      );
    });

    it('maps HTTP 4xx non-401/403 errors to unknown', () => {
      expect(mapApiError({ status: 400, message: 'Bad Request' })).toBe(
        'unknown'
      );
      expect(mapApiError({ status: 404, message: 'Not Found' })).toBe(
        'unknown'
      );
    });

    it('maps network errors to unknown', () => {
      expect(mapApiError({ message: 'Network request failed' })).toBe(
        'unknown'
      );
      expect(mapApiError(new Error('Network timeout'))).toBe('unknown');
    });

    it('maps undefined/null to unknown', () => {
      expect(mapApiError(undefined)).toBe('unknown');
      expect(mapApiError(null)).toBe('unknown');
    });

    it('maps non-object errors to unknown', () => {
      expect(mapApiError('string error')).toBe('unknown');
      expect(mapApiError(123)).toBe('unknown');
      expect(mapApiError(true)).toBe('unknown');
    });

    it('maps objects with no matching fields to unknown', () => {
      expect(mapApiError({ foo: 'bar' })).toBe('unknown');
      expect(mapApiError({ message: 'some other error' })).toBe('unknown');
    });
  });

  describe('edge cases', () => {
    it('ignores extra fields, checks only status/code/message', () => {
      expect(
        mapApiError({
          status: 401,
          code: 'CUSTOM_CODE',
          message: 'error message',
          extra: 'field'
        })
      ).toBe('unauthorized');
    });

    it('handles empty message gracefully', () => {
      expect(mapApiError({ status: 401, message: '' })).toBe('unauthorized');
      expect(mapApiError({ status: 500, message: '' })).toBe('unknown');
    });

    it('handles null status/code gracefully', () => {
      expect(mapApiError({ status: null, code: null, message: 'error' })).toBe(
        'unknown'
      );
    });

    it('handles mixed case in message hints', () => {
      expect(mapApiError({ message: 'Account_Disabled' })).toBe('forbidden');
      expect(mapApiError({ message: 'USER DISABLED' })).toBe('forbidden');
    });
  });
});
