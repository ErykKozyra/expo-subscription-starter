import { useTranslation } from 'react-i18next';

import { SettingsSection, SettingsSwitch } from '@/components/system/settings-form';
import { features } from '@/config/app';
import { useSubscription } from '@/lib/purchases';
import { usePreferences } from '@/lib/storage/preferences';

import { disableTrialReminder, enableTrialReminder } from './trial-reminder';

export function RemindersSection() {
  const { t } = useTranslation();
  const enabled = usePreferences((s) => s.trialReminderEnabled);
  const { subscription } = useSubscription();
  // Only relevant during a store trial. Add an app's own reminders to this section.
  const showTrial = features.trialReminder && subscription.active && subscription.trial;
  if (!features.localNotifications || !showTrial) return null;
  return (
    <SettingsSection title={t('settings.reminders.section')}>
      <SettingsSwitch
        testID="settings-trial-reminder"
        title={t('settings.reminders.trialReminder')}
        value={enabled}
        onValueChange={(on) => void (on ? enableTrialReminder() : disableTrialReminder())}
      />
    </SettingsSection>
  );
}
