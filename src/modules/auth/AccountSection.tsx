import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { SettingsRow, SettingsSection, SettingsSwitch } from '@/components/system/settings-form';
import { features } from '@/config/app';
import { usePreferences } from '@/lib/storage/preferences';

import { useAccountActions } from './actions';
import { useAuth } from '.';

/** Settings, Account. Rendered only when features.auth is on. */
export function AccountSection() {
  const { t } = useTranslation();
  const { status, user } = useAuth();
  const actions = useAccountActions();
  const pushEnabled = usePreferences((s) => s.pushEnabled);

  if (status === 'loading') return null;
  if (status === 'signedOut') {
    return (
      <SettingsSection title={t('settings.account.section')} footer={t('account.signInBody')}>
        <SettingsRow testID="settings-sign-in" title={t('settings.account.signIn')} onPress={() => router.push('/account/sign-in')} />
      </SettingsSection>
    );
  }
  return (
    <SettingsSection title={t('settings.account.section')}>
      <SettingsRow testID="settings-account-email" title={t('settings.account.signedInAs', { email: user?.email ?? '' })} />
      {features.remotePush ? (
        <SettingsSwitch testID="settings-push" title={t('settings.account.pushNotifications')} value={pushEnabled} onValueChange={(on) => void actions.setPush(on)} />
      ) : null}
      <SettingsRow testID="settings-backup-now" title={t('settings.account.backupNow')} onPress={() => void actions.backupNow()} />
      <SettingsRow testID="settings-restore-cloud" title={t('settings.account.restoreFromCloud')} onPress={() => void actions.restoreFromCloud()} />
      <SettingsRow testID="settings-sign-out" title={t('settings.account.signOut')} onPress={actions.signOut} />
      <SettingsRow testID="settings-delete-account" title={t('settings.account.delete')} destructive onPress={actions.confirmDelete} />
    </SettingsSection>
  );
}
