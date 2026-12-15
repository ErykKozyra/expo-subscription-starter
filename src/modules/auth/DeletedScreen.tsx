import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

/** Shown after the account was deleted and the local auth state cleared. */
export function DeletedScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      testID="account-deleted-screen"
      className="justify-center"
      footer={
        <Button size="lg" testID="account-deleted-done" onPress={() => router.replace('/')}>
          <Text>{t('common.done')}</Text>
        </Button>
      }
    >
      <Text variant="h2" className="border-b-0 pb-0">
        {t('account.deletedTitle')}
      </Text>
      <Text className="text-muted-foreground">{t('account.deletedBody')}</Text>
    </Screen>
  );
}
