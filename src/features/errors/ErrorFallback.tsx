import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

/** Root error boundary fallback. "Try again" remounts the app tree. */
export function ErrorFallback({ resetError }: { resetError: () => void }) {
  const { t } = useTranslation();
  return (
    <Screen
      testID="error-boundary"
      className="justify-center"
      footer={
        <Button size="lg" testID="error-boundary-retry" onPress={resetError}>
          <Text>{t('errors.tryAgain')}</Text>
        </Button>
      }
    >
      <Text variant="h3">{t('errors.boundaryTitle')}</Text>
      <Text className="text-muted-foreground">{t('errors.boundaryBody')}</Text>
    </Screen>
  );
}
