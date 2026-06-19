import AsyncStorage from '@react-native-async-storage/async-storage';
import { Language } from './types';

const LANGUAGE_KEY = '@app/language';
const DEFAULT_LANGUAGE: Language = 'VN';
const SUPPORTED: Language[] = ['VN', 'EN', 'JA'];

/** Load the persisted language. Always resolves — falls back to VN on miss/error. */
export async function loadLanguage(): Promise<Language> {
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (stored && SUPPORTED.includes(stored as Language)) {
      return stored as Language;
    }
  } catch (error) {
    if (__DEV__) {
      console.warn('[i18n] loadLanguage failed', error);
    }
  }
  return DEFAULT_LANGUAGE;
}

/** Persist the selected language. Swallows errors — never throws to the UI. */
export async function saveLanguage(lang: Language): Promise<void> {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, lang);
  } catch (error) {
    if (__DEV__) {
      console.warn('[i18n] saveLanguage failed', error);
    }
  }
}
