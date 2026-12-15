// Optional remote push (features.remotePush, requires auth). Opt-in registration: the Expo push token is stored in
// `push_tokens` for the signed-in user with the current app language, and removed on sign-out. Notification taps
// open an in-app route from `data.url`. Local notifications (reminders) do not need any of this: see README.md.
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { app } from '@/config/app';
import { currentLanguage, i18n } from '@/lib/i18n';
import { requestNotificationPermission } from '@/lib/notifications';
import { usePreferences } from '@/lib/storage/preferences';
import { getSupabase } from '@/modules/auth/supabase';

import { pushTargetFromData } from './link';

export type PushResult = 'registered' | 'denied' | 'blocked' | 'unavailable';

async function expoToken(): Promise<string | null> {
  if (!app.easProjectId) return null; // `eas init` writes the project id; without it Expo cannot issue a token
  return (await Notifications.getExpoPushTokenAsync({ projectId: app.easProjectId })).data;
}

async function upsertToken(token: string): Promise<void> {
  const supabase = getSupabase();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!supabase || !data.user) throw new Error('Not signed in.');
  const { error } = await supabase
    .from('push_tokens')
    .upsert({ user_id: data.user.id, token, platform: Platform.OS, language: currentLanguage() }, { onConflict: 'token' });
  if (error) throw error;
}

/** From an explicit user action (the Settings switch). Asks for permission, then registers the token. */
export async function registerPush(): Promise<PushResult> {
  const permission = await requestNotificationPermission();
  if (permission !== 'granted') return permission;
  const token = await expoToken();
  if (!token) return 'unavailable';
  await upsertToken(token);
  usePreferences.getState().set({ pushEnabled: true });
  return 'registered';
}

/**
 * Removes this device's token (switch off, or before sign-out while the session still allows it). Throws when the
 * delete fails: a token left on the server keeps notifying a device that may change hands, so the flag only
 * goes off once the row is really gone.
 */
export async function unregisterPush(): Promise<void> {
  const supabase = getSupabase();
  const token = supabase ? await expoToken().catch(() => null) : null;
  if (supabase && token) {
    const { error } = await supabase.from('push_tokens').delete().eq('token', token);
    if (error) throw error;
  }
  usePreferences.getState().set({ pushEnabled: false });
}

let navigating = false;

/** Notification taps open `data.url`. Called once the navigator is mounted and the gate is home (see AppStack). */
export function startPushNavigation() {
  if (navigating) return;
  navigating = true;
  const open = (response: Notifications.NotificationResponse | null) => {
    const target = pushTargetFromData(response?.notification.request.content.data);
    if (target) router.push(target as never);
  };
  open(Notifications.getLastNotificationResponse()); // the tap that launched the app
  Notifications.addNotificationResponseReceivedListener(open);
}

let started = false;

/** Once at startup: keep the stored language current. */
export function startPush() {
  if (started) return;
  started = true;
  i18n.on('languageChanged', () => {
    if (!usePreferences.getState().pushEnabled) return;
    void expoToken()
      .then((token) => (token ? upsertToken(token) : undefined))
      .catch(() => undefined);
  });
}
