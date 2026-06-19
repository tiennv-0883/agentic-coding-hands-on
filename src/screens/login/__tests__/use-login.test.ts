import { renderHook } from '@testing-library/react-native';
import { useLogin } from '../use-login';
import { useAuth } from '../../../auth/auth-context';
import { useTranslation } from '../../../i18n/i18n-context';

jest.mock('../../../auth/auth-context');
jest.mock('../../../i18n/i18n-context');

const mockUseAuth = useAuth as jest.Mock;
const mockUseTranslation = useTranslation as jest.Mock;

const STRINGS: Record<string, string> = {
  'login.description': 'Desc',
  'login.copyright': 'Copy',
  'login.button': 'Button',
  'error.auth_failed': 'Login failed.',
  'error.cancelled': '',
};

function setup(authOverrides: Record<string, unknown> = {}) {
  const setLanguage = jest.fn();
  const signInWithGoogle = jest.fn();
  mockUseTranslation.mockReturnValue({
    language: 'EN',
    setLanguage,
    t: (key: string) => STRINGS[key] ?? key,
  });
  mockUseAuth.mockReturnValue({
    isLoading: false,
    errorCode: null,
    signInWithGoogle,
    ...authOverrides,
  });
  return { setLanguage, signInWithGoogle };
}

describe('useLogin', () => {
  it('maps i18n + auth state into LoginScreenProps (TC_FUN_004)', async () => {
    const { signInWithGoogle, setLanguage } = setup();
    const { result } = await renderHook(() => useLogin());

    expect(result.current.selectedLanguage).toBe('EN');
    expect(result.current.onLanguageChange).toBe(setLanguage);
    expect(result.current.onGoogleLogin).toBe(signInWithGoogle);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.texts).toEqual({
      description: 'Desc',
      copyright: 'Copy',
      buttonLabel: 'Button',
    });
  });

  it('localizes a present error code into errorMessage (TC_FUN_010)', async () => {
    setup({ errorCode: 'error.auth_failed' });
    const { result } = await renderHook(() => useLogin());
    expect(result.current.errorMessage).toBe('Login failed.');
  });

  it('passes errorMessage=null when there is no error', async () => {
    setup({ errorCode: null });
    const { result } = await renderHook(() => useLogin());
    expect(result.current.errorMessage).toBeNull();
  });

  it('passes errorMessage=null when the localized string is empty (cancel path)', async () => {
    setup({ errorCode: 'error.cancelled' });
    const { result } = await renderHook(() => useLogin());
    expect(result.current.errorMessage).toBeNull();
  });
});
