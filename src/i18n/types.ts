/** Supported UI languages. Must stay value-identical to the UI's Language union. */
export type Language = 'VN' | 'EN' | 'JA';

/**
 * Flat, dot-namespaced translation keys. Flat (not nested) so the keys can
 * double as auth error codes (see AuthErrorCode) and resolve with zero traversal.
 * Adding a key here forces every language to provide it (typo-safe at compile time).
 */
export interface Translations {
  'login.description': string;
  'login.copyright': string;
  'login.button': string;
  'error.auth_failed': string;
  'error.network': string;
  'error.account_disabled': string;
  'error.cancelled': string;
  'error.unknown': string;
}

export type TranslationKey = keyof Translations;

export interface I18nContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}
