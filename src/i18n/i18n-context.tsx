import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { translations } from './translations';
import { loadLanguage, saveLanguage } from './storage';
import { I18nContextValue, Language, TranslationKey } from './types';

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * Provides the active language + translator. Defaults to VN immediately,
 * then loads the persisted language on mount (no flash of wrong language
 * because VN is the design default anyway).
 */
export function I18nProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [language, setLanguageState] = useState<Language>('VN');

  useEffect(() => {
    let active = true;
    loadLanguage().then(lang => {
      if (active) {
        setLanguageState(lang);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    void saveLanguage(lang);
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translations[language][key],
    [language],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return ctx;
}
