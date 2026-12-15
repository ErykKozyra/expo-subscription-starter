// Worked example of a local notification: a reminder 2 days before a free trial ends.
// Scheduled when the user opted in and the entitlement is in a trial; cancelled on conversion
// (no longer a trial) or expiry.
import { Alert } from 'react-native';

import { features } from '@/config/app';
import { analytics } from '@/lib/analytics';
import { i18n } from '@/lib/i18n';
import { cancelNotification, openNotificationSettings, requestNotificationPermission, scheduleNotification } from '@/lib/notifications';
import { refreshSubscription, useSubscriptionStore } from '@/lib/purchases';
import type { Subscription } from '@/lib/purchases/types';
import { usePreferences } from '@/lib/storage/preferences';

export const TRIAL_REMINDER_ID = 'trial-reminder';
export const REMINDER_DAYS_BEFORE = 2;
const DAY = 24 * 60 * 60 * 1000;

/** When the reminder should fire, or null when there is nothing to remind about. */
export function trialReminderAt(subscription: Subscription, now: number): number | null {
  // A trial the user already cancelled (willRenew false) ends quietly: no "cancel now" reminder.
  if (!subscription.active || !subscription.trial || !subscription.willRenew || subscription.expiresAt === null) return null;
  const at = subscription.expiresAt - REMINDER_DAYS_BEFORE * DAY;
  return at > now ? at : null;
}

export function syncTrialReminder(): Promise<void> {
  const enabled = features.trialReminder && usePreferences.getState().trialReminderEnabled;
  const at = enabled ? trialReminderAt(useSubscriptionStore.getState().subscription, Date.now()) : null;
  if (at === null) return cancelNotification(TRIAL_REMINDER_ID);
  return scheduleNotification({
    id: TRIAL_REMINDER_ID,
    title: 'notifications.trialTitle',
    body: 'notifications.trialBody',
    params: { count: REMINDER_DAYS_BEFORE },
    trigger: { type: 'date', at },
  });
}

/** From the paywall or settings toggle. Asks for permission, then schedules once a trial exists. */
export async function enableTrialReminder(): Promise<boolean> {
  const permission = await requestNotificationPermission();
  if (permission !== 'granted') {
    if (permission === 'blocked') {
      Alert.alert(i18n.t('settings.reminders.denied'), undefined, [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        { text: i18n.t('common.openSettings'), onPress: () => void openNotificationSettings() },
      ]);
    }
    return false;
  }
  usePreferences.getState().set({ trialReminderEnabled: true });
  analytics.track('trial_reminder_opt_in');
  await syncTrialReminder();
  return true;
}

export function disableTrialReminder(): Promise<void> {
  usePreferences.getState().set({ trialReminderEnabled: false });
  return syncTrialReminder();
}

let started = false;

/** Keeps the reminder in step with the subscription (trial started, converted, expired). */
export function startTrialReminder() {
  if (started || !features.trialReminder || !features.localNotifications) return;
  started = true;
  useSubscriptionStore.subscribe((state, prev) => {
    if (state.subscription !== prev.subscription) void syncTrialReminder();
  });
}

/**
 * Dashboard (RevenueCat) paywalls are native, so the reminder switch cannot sit on them. After a trial
 * purchase this asks once; the answer is a tap, so the permission prompt is a user action.
 */
export async function offerTrialReminder(): Promise<void> {
  if (!features.trialReminder || !features.localNotifications || usePreferences.getState().trialReminderEnabled) return;
  await refreshSubscription();
  if (trialReminderAt(useSubscriptionStore.getState().subscription, Date.now()) === null) return;
  Alert.alert(i18n.t('paywall.remindMe'), undefined, [
    { text: i18n.t('common.notNow'), style: 'cancel' },
    { text: i18n.t('common.continue'), onPress: () => void enableTrialReminder() },
  ]);
}
