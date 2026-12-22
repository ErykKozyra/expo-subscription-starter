import { WifiOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { DEBUG_TOOLS } from '@/config/env';
import type { PurchasesErrorKind } from '@/lib/purchases';
import { useAppState } from '@/lib/storage/app-state';

import { LegalLinks } from './LegalLinks';
import { CloseButton } from './CloseButton';

/** No offering to show: offline without cache, store unavailable, or no API key in this build. */
export function PaywallUnavailable({ reason, onRetry, onClose }: { reason: PurchasesErrorKind; onRetry: () => void; onClose?: () => void }) {
  const { t } = useTranslation();
  const title = reason === 'network' ? t('paywall.offlineTitle') : reason === 'notConfigured' ? t('paywall.notConfigured') : t('paywall.unavailableTitle');
  const body = reason === 'network' ? t('paywall.offlineBody') : reason === 'notConfigured' ? null : t('paywall.unavailableBody');
  return (
    <Screen
      testID="paywall-unavailable"
      footer={
        <>
          {reason !== 'notConfigured' ? (
            <Button size="lg" testID="paywall-retry" onPress={onRetry}>
              <Text>{t('common.retry')}</Text>
            </Button>
          ) : null}
          <LegalLinks testIDPrefix="paywall-unavailable" restoreDisabled={reason === 'notConfigured'} />
        </>
      }
    >
      {onClose ? <CloseButton testID="paywall-close" onPress={onClose} /> : null}
      <View className="flex-1 items-center justify-center gap-3 px-2">
        <Icon as={WifiOff} className="text-muted-foreground size-10" />
        <Text variant="h3" className="text-center" testID="paywall-unavailable-title">
          {title}
        </Text>
        {body ? <Text className="text-muted-foreground text-center">{body}</Text> : null}
        {DEBUG_TOOLS ? (
          // Dev and E2E builds only: get past a hard paywall without store keys. English on purpose.
          <Button variant="outline" testID="paywall-dev-override" onPress={() => useAppState.getState().set({ proOverride: 'on' })}>
            <Text>Dev: unlock Pro (override)</Text>
          </Button>
        ) : null}
      </View>
    </Screen>
  );
}
