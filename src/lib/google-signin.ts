import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { ENV } from '../config/env';

let configured = false;

/**
 * Configure Google Sign-In once at app boot.
 * webClientId is required for the Supabase idToken flow even on iOS.
 * Idempotent + guarded so a re-render or hot reload cannot double-configure.
 */
export function configureGoogleSignin(): void {
  if (configured) {
    return;
  }
  try {
    GoogleSignin.configure({
      webClientId: ENV.GOOGLE_WEB_CLIENT_ID,
      iosClientId: ENV.GOOGLE_IOS_CLIENT_ID,
      offlineAccess: true,
    });
    configured = true;
  } catch (error) {
    if (__DEV__) {
      console.warn('[google-signin] configure failed', error);
    }
  }
}
