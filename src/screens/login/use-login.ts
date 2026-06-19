import { useMemo } from 'react';
import { useAuth } from '../../auth/auth-context';
import { useTranslation } from '../../i18n/i18n-context';
import { LoginScreenProps } from './login-screen';

/**
 * Single integration seam between the presentational <LoginScreen/> (Track A)
 * and the auth + i18n layers (Track B). Assembles the full LoginScreenProps:
 * - texts are derived from `t` every render so a language change re-renders them.
 * - errorCode (an i18n key) is localized here; null/empty → no inline error.
 */
export function useLogin(): LoginScreenProps {
  const { language, setLanguage, t } = useTranslation();
  const { isLoading, errorCode, signInWithGoogle } = useAuth();

  const texts = useMemo(
    () => ({
      description: t('login.description'),
      copyright: t('login.copyright'),
      buttonLabel: t('login.button'),
    }),
    [t],
  );

  const errorMessage = errorCode ? t(errorCode) || null : null;

  return {
    onGoogleLogin: signInWithGoogle,
    isLoading,
    selectedLanguage: language,
    onLanguageChange: setLanguage,
    texts,
    errorMessage,
  };
}
