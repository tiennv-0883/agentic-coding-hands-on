import { translations } from '../translations';
import { Language, TranslationKey } from '../types';

const LANGUAGES: Language[] = ['VN', 'EN', 'JA'];
const KEYS: TranslationKey[] = [
  'login.description',
  'login.copyright',
  'login.button',
  'error.auth_failed',
  'error.network',
  'error.account_disabled',
  'error.cancelled',
  'error.unknown',
];

describe('translations', () => {
  it.each(LANGUAGES)('provides every key for %s (TC_FUN_002/003)', lang => {
    KEYS.forEach(key => {
      expect(translations[lang][key as keyof typeof translations[typeof lang]]).toBeDefined();
    });
  });

  it('uses the exact VN design strings for the login screen', () => {
    expect(translations.VN['login.description']).toBe(
      'Bắt đầu hành trình của bạn cùng SAA 2025.\nĐăng nhập để khám phá!',
    );
    expect(translations.VN['login.copyright']).toBe(
      'Bản quyền thuộc về Sun* © 2025',
    );
  });

  it('localizes the description differently per language (TC_FUN_004)', () => {
    expect(translations.EN['login.description']).toBe(
      'Start your journey with SAA 2025.\nLog in to explore!',
    );
    expect(translations.JA['login.description']).not.toBe(
      translations.VN['login.description'],
    );
  });

  it('keeps error.cancelled empty (no inline message on cancel)', () => {
    LANGUAGES.forEach(lang => {
      expect(translations[lang]['error.cancelled']).toBe('');
    });
  });
});
