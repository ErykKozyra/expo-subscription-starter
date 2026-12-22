// Local notifications (no server). The app keeps its own list of wanted notifications in MMKV
// and hands the OS a queue of at most 64 (see queue.ts). Text is stored as translation keys and
// resolved in the app language every time the queue is rebuilt: on foreground and on language change.
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import type { ParseKeys } from 'i18next';
import { AppState, Linking, Platform } from 'react-native';

import { features } from '@/config/app';
import { i18n } from '@/lib/i18n';
import { storage } from '@/lib/storage/mmkv';

import { planQueue } from './queue';

export type NotificationTrigger =
  | { type: 'date'; at: number }
  | { type: 'daily'; hour: number; minute: number }
  /** weekday: 1 = Sunday ... 7 = Saturday. */
  | { type: 'weekly'; weekday: number; hour: number; minute: number }
  /** day: 1 to 31. A month without that day is skipped, so use 28 or less to fire every month. */
  | { type: 'monthly'; day: number; hour: number; minute: number };

export type LocalNotification = {
  id: string;
  title: ParseKeys;
  body: ParseKeys;
  params?: Record<string, string | number>;
  trigger: NotificationTrigger;
};

const KEY = 'local-notifications';
const CHANNEL_ID = 'reminders';

function readWanted(): LocalNotification[] {
  try {
    return JSON.parse(storage.getString(KEY) ?? '[]') as LocalNotification[];
  } catch {
    return [];
  }
}

function writeWanted(list: LocalNotification[]) {
  storage.set(KEY, JSON.stringify(list));
}

function toOsTrigger(trigger: NotificationTrigger): Notifications.SchedulableNotificationTriggerInput {
  const channelId = CHANNEL_ID;
  switch (trigger.type) {
    case 'date':
      return { type: Notifications.SchedulableTriggerInputTypes.DATE, date: trigger.at, channelId };
    case 'daily':
      return { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: trigger.hour, minute: trigger.minute, channelId };
    case 'weekly':
      return { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: trigger.weekday, hour: trigger.hour, minute: trigger.minute, channelId };
    case 'monthly':
      return { type: Notifications.SchedulableTriggerInputTypes.MONTHLY, day: trigger.day, hour: trigger.hour, minute: trigger.minute, channelId };
  }
}

let syncing: Promise<void> = Promise.resolve();

/** Rebuilds the OS queue from the wanted list, in the current app language. */
export function syncNotifications(): Promise<void> {
  syncing = syncing.then(async () => {
    const now = Date.now();
    const wanted = readWanted().filter((n) => n.trigger.type !== 'date' || n.trigger.at > now);
    writeWanted(wanted);
    const planned = planQueue(
      wanted.map((n) => ({ ...n, repeats: n.trigger.type !== 'date', at: n.trigger.type === 'date' ? n.trigger.at : 0 })),
      now,
    );
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const n of planned) {
      if (n.trigger.type === 'date' && n.trigger.at <= Date.now()) continue; // passed while we were rebuilding
      try {
        await Notifications.scheduleNotificationAsync({
          identifier: n.id,
          content: { title: i18n.t(n.title, n.params ?? {}), body: i18n.t(n.body, n.params ?? {}) },
          trigger: toOsTrigger(n.trigger),
        });
      } catch (error) {
        console.warn(`[notifications] could not schedule ${n.id}`, error); // one bad item must not drop the rest
      }
    }
  }).catch((error: unknown) => console.warn('[notifications] sync failed', error));
  return syncing;
}

/** Adds or replaces a notification by id. Does not ask for permission. */
export function scheduleNotification(notification: LocalNotification): Promise<void> {
  writeWanted([...readWanted().filter((n) => n.id !== notification.id), notification]);
  return syncNotifications();
}

export function cancelNotification(id: string): Promise<void> {
  const wanted = readWanted();
  if (!wanted.some((n) => n.id === id)) return Promise.resolve();
  writeWanted(wanted.filter((n) => n.id !== id));
  return syncNotifications();
}

/** Debug: what the OS currently holds, as "id @ ISO date" lines. */
export async function describePending(): Promise<string> {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const lines = await Promise.all(
    pending.map(async (n) => {
      const next = await Notifications.getNextTriggerDateAsync(n.trigger as Notifications.SchedulableNotificationTriggerInput).catch(() => null);
      return `${n.identifier} @ ${next ? new Date(next).toISOString() : '?'}`;
    }),
  );
  return lines.join('\n') || 'none';
}

export function isScheduled(id: string): boolean {
  return readWanted().some((n) => n.id === id);
}

// Android 13+ shows the permission prompt only after a channel exists.
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: i18n.t('notifications.channelName'),
    importance: AndroidImportance.DEFAULT,
  });
}

export type PermissionResult = 'granted' | 'denied' | 'blocked';

/** Call only from an explicit user action, never at launch. */
export async function requestNotificationPermission(): Promise<PermissionResult> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return 'granted';
  if (!current.canAskAgain) return 'blocked';
  const next = await Notifications.requestPermissionsAsync();
  return next.granted ? 'granted' : next.canAskAgain ? 'denied' : 'blocked';
}

export const openNotificationSettings = () => Linking.openSettings();

let started = false;

/** Sets the foreground handler and keeps the queue topped up. Call once at startup. */
export function startNotifications() {
  if (started || !features.localNotifications) return;
  started = true;
  // SDK 58 presents foreground notifications with sound and badge unless a handler says otherwise.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void syncNotifications();
  });
  void syncNotifications();
  i18n.on('languageChanged', () => {
    void ensureChannel();
    void syncNotifications();
  });
}
