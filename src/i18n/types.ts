/** Supported UI languages. Must stay value-identical to the UI's Language union. */
export type Language = 'VN' | 'EN';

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
  // Home screen
  'home.awards.section_label': string;
  'home.awards.section_title': string;
  'home.awards.loading': string;
  'home.awards.empty': string;
  'home.awards.error': string;
  'home.awards.retry': string;
  'home.awards.detail': string;
  'home.kudos.section_label': string;
  'home.kudos.section_title': string;
  'home.kudos.new_badge': string;
  'home.kudos.description': string;
  'home.kudos.detail': string;
  'home.hero.coming_soon': string;
  'home.hero.event_ended': string;
  'home.hero.days': string;
  'home.hero.hours': string;
  'home.hero.minutes': string;
  'home.hero.time_label': string;
  'home.hero.time_value': string;
  'home.hero.venue_label': string;
  'home.hero.venue_value': string;
  'home.hero.livestream': string;
  'home.hero.about_award': string;
  'home.hero.about_kudos': string;
  'home.theme.description': string;
}

export type TranslationKey = keyof Translations;

export interface I18nContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}
