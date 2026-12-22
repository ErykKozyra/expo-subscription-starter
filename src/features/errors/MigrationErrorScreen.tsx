import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useBackupActions } from '@/features/backup/use-backup-actions';
import { contactSupport } from '@/lib/support';

/** Shown instead of the app when a database migration fails. Never a crash loop. */
export function MigrationErrorScreen({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const { exportData } = useBackupActions();
  return (
    <Screen
      testID="migration-error-screen"
      className="justify-center"
      footer={
        <>
          <Button testID="migration-error-retry" size="lg" onPress={onRetry}>
            <Text>{t('errors.tryAgain')}</Text>
          </Button>
          <Button testID="migration-error-export" size="lg" variant="outline" onPress={exportData}>
            <Text>{t('errors.exportData')}</Text>
          </Button>
          <Button testID="migration-error-support" size="lg" variant="outline" onPress={contactSupport}>
            <Text>{t('errors.contactSupport')}</Text>
          </Button>
        </>
      }
    >
      <Text variant="h3">{t('errors.migrationTitle')}</Text>
      <Text className="text-muted-foreground">{t('errors.migrationBody')}</Text>
    </Screen>
  );
}
