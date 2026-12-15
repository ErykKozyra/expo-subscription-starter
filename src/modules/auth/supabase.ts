import 'react-native-url-polyfill/auto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { features } from '@/config/app';
import { env, isConfigured } from '@/config/env';

import { authStorage } from './session-storage';

let client: SupabaseClient | null | undefined;

/** The app's only Supabase client (publishable key, user session). Null unless features.auth is on and both keys are set. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  if (!features.auth || !isConfigured.supabase) {
    client = null;
    return client;
  }
  const created = createClient(env.supabaseUrl, env.supabasePublishableKey, {
    auth: { storage: authStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  });
  // React Native has no page visibility, so refresh only runs while the app is in the foreground.
  // Registered once: the client is created once.
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void created.auth.startAutoRefresh();
    else void created.auth.stopAutoRefresh();
  });
  client = created;
  return client;
}
