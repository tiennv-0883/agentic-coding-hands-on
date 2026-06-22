import React from 'react';
import { Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackgroundGradient } from './components/background-gradient';
import { GoogleLoginButton } from './components/google-login-button';
import {
  Language,
  LanguageSelector,
} from './components/language-selector';
import { loginStyles } from './login-screen.styles';

// ── Localized defaults ────────────────────────────────────────────────────────
const DEFAULT_TEXTS: Record<Language, LoginScreenTexts> = {
  VN: {
    description:
      'Bắt đầu hành trình của bạn cùng SAA 2025.\nĐăng nhập để khám phá!',
    copyright: 'Bản quyền thuộc về Sun* © 2025',
    buttonLabel: 'LOGIN With Google',
  },
  EN: {
    description: 'Start your journey with SAA 2025.\nLog in to explore!',
    copyright: 'Copyright belongs to Sun* © 2025',
    buttonLabel: 'LOGIN With Google',
  },
};

// ── Public types ──────────────────────────────────────────────────────────────
export interface LoginScreenTexts {
  description: string;
  copyright: string;
  buttonLabel: string;
}

export interface LoginScreenProps {
  onGoogleLogin: () => void;
  isLoading?: boolean;
  selectedLanguage?: Language;
  onLanguageChange?: (lang: Language) => void;
  texts?: LoginScreenTexts;
  errorMessage?: string | null;
}

// ── Component ─────────────────────────────────────────────────────────────────
export function LoginScreen({
  onGoogleLogin,
  isLoading = false,
  selectedLanguage = 'VN',
  onLanguageChange,
  texts,
  errorMessage,
}: LoginScreenProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const resolvedTexts = texts ?? DEFAULT_TEXTS[selectedLanguage];

  return (
    <View style={loginStyles.root}>
      {/* Full-screen background */}
      <Image
        source={require('../../assets/login/bg-keyvisual.png')}
        style={loginStyles.background}
        resizeMode="cover"
        accessibilityElementsHidden
      />

      {/* Dark left→right gradient overlay for text legibility (matches design) */}
      <BackgroundGradient />

      {/* Header: logo + language selector — offset by safe area top */}
      <View
        style={[loginStyles.header, { paddingTop: insets.top + 12 }]}>
        <Image
          source={require('../../assets/login/logo-saa.png')}
          style={loginStyles.logo}
          resizeMode="contain"
          accessibilityLabel="Sun* Annual Awards logo"
        />
        <LanguageSelector
          selectedLanguage={selectedLanguage}
          onLanguageChange={onLanguageChange}
        />
      </View>

      {/* ROOT FURTHER tagline */}
      <Image
        source={require('../../assets/login/root-further.png')}
        style={loginStyles.tagline}
        resizeMode="contain"
        accessibilityLabel="Root Further"
      />

      {/* Description */}
      <Text style={loginStyles.description}>{resolvedTexts.description}</Text>

      {/* Login button */}
      <View style={loginStyles.buttonWrapper}>
        <GoogleLoginButton
          label={resolvedTexts.buttonLabel}
          onPress={onGoogleLogin}
          isLoading={isLoading}
        />
      </View>

      {/* Inline error (shown only when errorMessage is non-empty) */}
      {!!errorMessage && (
        <View style={loginStyles.errorWrapper}>
          <Text style={loginStyles.errorText}>{errorMessage}</Text>
        </View>
      )}

      {/* Copyright — anchored 16px above the safe-area bottom */}
      <Text style={[loginStyles.copyright, { bottom: insets.bottom + 16 }]}>
        {resolvedTexts.copyright}
      </Text>
    </View>
  );
}
