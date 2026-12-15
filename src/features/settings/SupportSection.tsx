import * as Application from 'expo-application';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';

import { SettingsRow, SettingsSection } from '@/components/system/settings-form';
import { app } from '@/config/app';
import { contactSupport } from '@/lib/support';

export function SupportSection() {
  const { t } = useTranslation();
  return (
    <SettingsSection title={t('settings.support.section')}>
      {app.appStoreId ? (
        // Opens the App Store review page directly; the system rating prompt is only used by the review helper.
        <SettingsRow
          testID="settings-rate"
          title={t('settings.support.rate')}
          external
          onPress={() => void Linking.openURL(`https://apps.apple.com/app/id${app.appStoreId}?action=write-review`)}
        />
      ) : null}
      <SettingsRow testID="settings-contact" title={t('settings.support.contact')} external onPress={() => void contactSupport()} />
      <SettingsRow testID="settings-legal" title={t('settings.support.legal')} onPress={() => router.push('/legal')} />
      <SettingsRow
        testID="settings-version"
        title={t('settings.support.version', { version: Application.nativeApplicationVersion ?? '?', build: Application.nativeBuildVersion ?? '?' })}
      />
    </SettingsSection>
  );
}
