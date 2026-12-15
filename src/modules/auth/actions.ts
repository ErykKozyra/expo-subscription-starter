import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { applyBackup } from '@/features/backup/backup';
import { BackupError } from '@/features/backup/format';
import { analytics } from '@/lib/analytics';
import { formatDate } from '@/lib/i18n/format';
import { openNotificationSettings } from '@/lib/notifications';
import { purchases, useSubscription } from '@/lib/purchases';

import { backupToCloud, loadLatestCloudBackup } from './cloud-backup';
import { deleteAccount } from './delete-account';
import { signOut } from '.';

type PushModule = typeof import('@/modules/push');

/** Settings, Account: cloud backup, restore, sign out and account deletion, with translated feedback. */
export function useAccountActions() {
  const { t } = useTranslation();
  const { active: hasSubscription } = useSubscription();

  const backupNow = async () => {
    try {
      await backupToCloud();
      analytics.track('cloud_backup_completed');
      Alert.alert(t('account.backupDone'));
    } catch {
      Alert.alert(t('account.backupFailed'));
    }
  };

  const restoreFromCloud = async () => {
    try {
      const backup = await loadLatestCloudBackup();
      if (!backup) return Alert.alert(t('account.restoreNone'));
      Alert.alert(t('backup.importConfirmTitle'), t('backup.importConfirmBody', { date: formatDate(new Date(backup.exportedAt)) }), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('backup.importConfirm'),
          style: 'destructive',
          onPress: () =>
            applyBackup(backup)
              .then(() => Alert.alert(t('backup.importDone')))
              .catch(() => Alert.alert(t('account.restoreFailed'))),
        },
      ]);
    } catch (error) {
      Alert.alert(error instanceof BackupError ? t('backup.errorInvalid') : t('account.restoreFailed'));
    }
  };

  const confirmDelete = () => {
    const remove = async () => {
      try {
        await deleteAccount();
        router.replace('/account/deleted');
      } catch {
        Alert.alert(t('account.deleteFailed'));
      }
    };
    // Deleting the account does not cancel the store subscription: say so and offer subscription management.
    Alert.alert(t('account.deleteTitle'), hasSubscription ? `${t('account.deleteBody')}\n\n${t('account.deleteSubscriptionNotice')}` : t('account.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      ...(hasSubscription ? [{ text: t('settings.subscription.manage'), onPress: () => void purchases.cancel().catch(() => undefined) }] : []),
      { text: t('account.deleteConfirm'), style: 'destructive' as const, onPress: () => void remove() },
    ]);
  };

  const setPush = async (on: boolean) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
      const push = require('@/modules/push') as PushModule; // lazy: only loads while features.remotePush is on
      if (!on) return await push.unregisterPush();
      const result = await push.registerPush();
      if (result === 'blocked') {
        Alert.alert(t('settings.reminders.denied'), undefined, [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('common.openSettings'), onPress: () => void openNotificationSettings() },
        ]);
      }
    } catch {
      Alert.alert(t('common.errorGeneric'));
    }
  };

  return { setPush, backupNow, restoreFromCloud, signOut: () => signOut().catch(() => Alert.alert(t('account.signOutFailed'))), confirmDelete };
}
