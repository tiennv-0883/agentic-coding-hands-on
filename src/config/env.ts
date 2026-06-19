import Config from 'react-native-config';

/**
 * Typed, validated access to environment variables loaded by react-native-config.
 * Values originate from the platform `.env` file at build time.
 */
export interface AppEnv {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  GOOGLE_WEB_CLIENT_ID: string;
  GOOGLE_IOS_CLIENT_ID: string;
}

const REQUIRED_KEYS: (keyof AppEnv)[] = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'GOOGLE_WEB_CLIENT_ID',
  'GOOGLE_IOS_CLIENT_ID',
];

function readEnv(): AppEnv {
  const env = {
    SUPABASE_URL: Config.SUPABASE_URL ?? '',
    SUPABASE_ANON_KEY: Config.SUPABASE_ANON_KEY ?? '',
    GOOGLE_WEB_CLIENT_ID: Config.GOOGLE_WEB_CLIENT_ID ?? '',
    GOOGLE_IOS_CLIENT_ID: Config.GOOGLE_IOS_CLIENT_ID ?? '',
  };

  if (__DEV__) {
    const missing = REQUIRED_KEYS.filter(key => !env[key]);
    if (missing.length > 0) {
      // Loud in dev so misconfiguration is caught early; never throws in prod.
      console.warn(
        `[env] Missing required environment variables: ${missing.join(', ')}. ` +
          'Copy .env.example to .env and fill in the values.',
      );
    }
  }

  return env;
}

export const ENV: AppEnv = readEnv();
