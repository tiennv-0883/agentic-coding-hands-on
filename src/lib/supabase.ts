import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { ENV } from '../config/env';

/**
 * Supabase client configured for React Native:
 * - AsyncStorage persists the session across app restarts (auto-login).
 * - autoRefreshToken refreshes expired tokens transparently.
 * - detectSessionInUrl disabled: no deep-link token parsing on mobile.
 */
export const supabase = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
