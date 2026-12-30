import { useTranslation } from 'react-i18next';

import { SettingsSection, SettingsSwitch } from '@/components/system/settings-form';
import { app, features } from '@/config/app';
import { useAge } from '@/lib/age';
import { usePreferences } from '@/lib/storage/preferences';

import { resolveConsent } from './consent';

export function PrivacySection() {
  const { t } = useTranslation();
  const prefs = usePreferences();
  const child = useAge((age) => age.group === 'child');
  if (child || app.privacy.consentMode === 'none' || (!features.analytics && !features.crashReporting)) return null;
  // Shows what the user chose (or the mode's default), not the E2E override.
  const consent = resolveConsent(prefs, app.privacy.consentMode, false);
  return (
    <SettingsSection
      title={t('settings.privacy.section')}
      footer={`${t('settings.privacy.analyticsHint')} ${t('settings.privacy.crashReportsHint')}`}
    >
      {features.analytics ? (
        <SettingsSwitch
          testID="settings-analytics"
          title={t('settings.privacy.analytics')}
          value={consent.analytics}
          onValueChange={(on) => prefs.set({ analyticsEnabled: on, consentAnswered: true })}
        />
      ) : null}
      {features.crashReporting ? (
        <SettingsSwitch
          testID="settings-crash-reports"
          title={t('settings.privacy.crashReports')}
          value={consent.crashReports}
          onValueChange={(on) => prefs.set({ crashReportsEnabled: on, consentAnswered: true })}
        />
      ) : null}
    </SettingsSection>
  );
}
