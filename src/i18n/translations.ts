import { Language, Translations } from './types';

/**
 * VN/EN/JA strings. The login.* values match the design content exactly
 * (MoMorph [iOS] Login spec). error.* are user-facing, generic by design —
 * no raw backend error is ever surfaced.
 */
export const translations: Record<Language, Translations> = {
  VN: {
    'login.description':
      'Bắt đầu hành trình của bạn cùng SAA 2025.\nĐăng nhập để khám phá!',
    'login.copyright': 'Bản quyền thuộc về Sun* © 2025',
    'login.button': 'LOGIN With Google',
    'error.auth_failed': 'Đăng nhập thất bại. Vui lòng thử lại.',
    'error.network': 'Lỗi kết nối mạng. Vui lòng kiểm tra và thử lại.',
    'error.account_disabled':
      'Tài khoản của bạn không thể đăng nhập. Vui lòng liên hệ quản trị viên.',
    'error.cancelled': '',
    'error.unknown': 'Đã xảy ra lỗi. Vui lòng thử lại.',
  },
  EN: {
    'login.description': 'Start your journey with SAA 2025.\nLog in to explore!',
    'login.copyright': 'Copyright belongs to Sun* © 2025',
    'login.button': 'LOGIN With Google',
    'error.auth_failed': 'Login failed. Please try again.',
    'error.network': 'Network error. Please check your connection and retry.',
    'error.account_disabled':
      'Your account cannot sign in. Please contact your administrator.',
    'error.cancelled': '',
    'error.unknown': 'Something went wrong. Please try again.',
  },
  JA: {
    'login.description':
      'SAA 2025 の旅を始めましょう。\nログインして探索してください！',
    'login.copyright': 'Copyright belongs to Sun* © 2025',
    'login.button': 'LOGIN With Google',
    'error.auth_failed': 'ログインに失敗しました。もう一度お試しください。',
    'error.network':
      'ネットワークエラーです。接続を確認して再試行してください。',
    'error.account_disabled':
      'このアカウントはログインできません。管理者にお問い合わせください。',
    'error.cancelled': '',
    'error.unknown': 'エラーが発生しました。もう一度お試しください。',
  },
};
