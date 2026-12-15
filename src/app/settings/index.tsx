import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { SettingsForm, SettingsPicker, SettingsRow, SettingsSection } from '@/components/system/settings-form';
import { features, languages } from '@/config/app';
import { DEBUG_TOOLS } from '@/config/env';
import { useBackupActions } from '@/features/backup/use-backup-actions';
import { PrivacySection } from '@/features/privacy/PrivacySection';
import { RemindersSection } from '@/features/reminders/RemindersSection';
import { SubscriptionSection } from '@/features/settings/SubscriptionSection';
import { SupportSection } from '@/features/settings/SupportSection';
import { usePreferences, type ThemePreference } from '@/lib/storage/preferences';

// Required lazily so the auth module's code never runs while features.auth is off.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
const AccountSection: React.ComponentType | null = features.auth ? require('@/modules/auth/AccountSection').AccountSection : null;

export default function Settings() {
  const { t } = useTranslation();
  const prefs = usePreferences();
  const backup = useBackupActions();
  const themes: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: t('settings.preferences.system') },
    { value: 'light', label: t('settings.preferences.themeLight') },
    { value: 'dark', label: t('settings.preferences.themeDark') },
  ];

  return (
    <SettingsForm testID="settings-screen">
      {features.paywallMode !== 'off' ? <SubscriptionSection /> : null}
      <SettingsSection title={t('settings.preferences.section')}>
        <SettingsRow
          testID="settings-language"
          title={t('settings.preferences.language')}
          value={prefs.language === 'system' ? t('settings.preferences.system') : languages[prefs.language].nativeName}
          onPress={() => router.push('/settings/language')}
        />
        <SettingsPicker testID="settings-theme" title={t('settings.preferences.theme')} value={prefs.theme} options={themes} onChange={(theme) => prefs.set({ theme })} />
      </SettingsSection>
      <RemindersSection />
      <PrivacySection />
      {AccountSection ? <AccountSection /> : null}
      <SettingsSection title={t('settings.data.section')}>
        <SettingsRow testID="settings-export" title={t('settings.data.export')} onPress={backup.exportData} />
        <SettingsRow testID="settings-import" title={t('settings.data.import')} onPress={backup.importData} />
      </SettingsSection>
      <SupportSection />
      {DEBUG_TOOLS ? (
        <SettingsSection>
          <SettingsRow testID="settings-debug" title={t('settings.debug')} onPress={() => router.push('/debug')} />
        </SettingsSection>
      ) : null}
    </SettingsForm>
  );
}
