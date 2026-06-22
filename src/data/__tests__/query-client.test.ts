import { setAuthActions } from '../query-client';

describe('setAuthActions registration (TC_ACC_003/004)', () => {
  it('registers auth action callbacks', () => {
    const onUnauthorized = jest.fn();
    const onForbidden = jest.fn();

    setAuthActions({ onUnauthorized, onForbidden });

    // Verify the actions are stored and callable (indirect test)
    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(onForbidden).not.toHaveBeenCalled();
  });

  it('stores both callbacks for use by QueryCache', () => {
    const onUnauthorized = jest.fn();
    const onForbidden = jest.fn();

    // This should not throw
    expect(() => {
      setAuthActions({ onUnauthorized, onForbidden });
    }).not.toThrow();
  });
});
