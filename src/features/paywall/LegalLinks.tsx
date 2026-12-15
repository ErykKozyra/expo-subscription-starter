import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import { openLegal, restorePurchases } from './actions';

/** Restore, Terms of Use and Privacy Policy: visible on every paywall (App Review 3.1.2). */
export function LegalLinks({ testIDPrefix, onRestored, restoreDisabled }: { testIDPrefix: string; onRestored?: () => void; restoreDisabled?: boolean }) {
  const { t } = useTranslation();
  return (
    <View className="flex-row flex-wrap items-center justify-center">
      <Button
        variant="link"
        size="sm"
        testID={`${testIDPrefix}-restore`}
        disabled={restoreDisabled}
        onPress={async () => {
          if (await restorePurchases()) onRestored?.();
        }}
      >
        <Text>{t('paywall.restore')}</Text>
      </Button>
      <Button variant="link" size="sm" testID={`${testIDPrefix}-terms`} accessibilityHint={t('a11y.externalLink')} onPress={() => openLegal('terms')}>
        <Text>{t('paywall.terms')}</Text>
      </Button>
      <Button variant="link" size="sm" testID={`${testIDPrefix}-privacy`} accessibilityHint={t('a11y.externalLink')} onPress={() => openLegal('privacy')}>
        <Text>{t('paywall.privacy')}</Text>
      </Button>
    </View>
  );
}
