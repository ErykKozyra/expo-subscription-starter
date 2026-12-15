import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { formatDate } from '@/lib/i18n/format';

import { applyBackup, exportBackup, lastExportBackup, pickBackup } from './backup';
import type { Backup } from './format';
import { BackupError } from './format';

export function useBackupActions() {
  const { t } = useTranslation();

  const exportData = async () => {
    try {
      await exportBackup();
    } catch {
      Alert.alert(t('common.errorGeneric'));
    }
  };

  // Validation, upgraders, confirmation and replace are shared by the picker and the E2E debug action.
  const importFrom = async (load: () => Promise<Backup | null>) => {
    try {
      const backup = await load();
      if (!backup) return;
      Alert.alert(t('backup.importConfirmTitle'), t('backup.importConfirmBody', { date: formatDate(new Date(backup.exportedAt)) }), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('backup.importConfirm'),
          style: 'destructive',
          onPress: () => {
            applyBackup(backup)
              .then(() => Alert.alert(t('backup.importDone')))
              .catch(() => Alert.alert(t('common.errorGeneric')));
          },
        },
      ]);
    } catch (error) {
      const code = error instanceof BackupError ? error.code : null;
      const message = code === 'wrongApp' ? t('backup.errorWrongApp') : code === 'newer' ? t('backup.errorNewer') : t('backup.errorInvalid');
      Alert.alert(message);
    }
  };

  return { exportData, importData: () => importFrom(pickBackup), importLastExport: () => importFrom(lastExportBackup) };
}
