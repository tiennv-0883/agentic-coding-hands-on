import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { I18nProvider, useTranslation } from '../i18n-context';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <I18nProvider>{children}</I18nProvider>
);

describe('I18nProvider / useTranslation', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('defaults to VN on first launch (TC_FUN_002)', async () => {
    const { result } = await renderHook(() => useTranslation(), { wrapper });
    expect(result.current.language).toBe('VN');
    expect(result.current.t('login.copyright')).toBe(
      'Bản quyền thuộc về Sun* © 2025',
    );
  });

  it('setLanguage switches language and re-resolves t (TC_FUN_003/004)', async () => {
    const { result } = await renderHook(() => useTranslation(), { wrapper });

    await act(async () => {
      result.current.setLanguage('EN');
    });

    expect(result.current.language).toBe('EN');
    expect(result.current.t('login.description')).toBe(
      'Start your journey with SAA 2025.\nLog in to explore!',
    );
  });

  it('persists the selected language (TC_FUN_004 persistence)', async () => {
    const { result } = await renderHook(() => useTranslation(), { wrapper });

    await act(async () => {
      result.current.setLanguage('EN');
    });

    await waitFor(async () => {
      expect(await AsyncStorage.getItem('@app/language')).toBe('EN');
    });
  });

  it('loads a persisted language on mount', async () => {
    await AsyncStorage.setItem('@app/language', 'EN');
    const { result } = await renderHook(() => useTranslation(), { wrapper });

    await waitFor(() => expect(result.current.language).toBe('EN'));
  });

  it('falls back to VN when the stored value is invalid', async () => {
    await AsyncStorage.setItem('@app/language', 'XX');
    const { result } = await renderHook(() => useTranslation(), { wrapper });

    await waitFor(() => expect(result.current.language).toBe('VN'));
  });
});
