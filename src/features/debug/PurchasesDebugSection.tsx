import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ListItem, ListSection } from '@/components/ui/list-item';
import { Text } from '@/components/ui/text';
import { refreshSubscription, purchases, useSubscription } from '@/lib/purchases';
import { mockPurchases } from '@/lib/purchases/mock';
import { useAppState } from '@/lib/storage/app-state';

const overrides = [
  { value: null, label: 'None' },
  { value: 'on', label: 'Force Pro' },
  { value: 'off', label: 'Force Free' },
] as const;

// English on purpose: debug and E2E builds only.
export function PurchasesDebugSection() {
  const { subscription, status, error, override } = useSubscription();
  return (
    <>
      <ListSection title="Purchases">
        <ListItem kind="info" testID="debug-purchases-adapter" title="Adapter" value={purchases.kind} />
        <ListItem
          kind="info"
          testID="debug-purchases-status"
          title="Status"
          subtitle={JSON.stringify({ status, error, ...subscription })}
        />
        {overrides.map((o) => (
          <ListItem
            key={String(o.value)}
            kind="option"
            testID={`debug-pro-override-${o.value ?? 'none'}`}
            title={`Pro override: ${o.label}`}
            selected={override === o.value}
            onPress={() => useAppState.getState().set({ proOverride: o.value })}
          />
        ))}
        {purchases.kind === 'mock' ? (
          <ListItem
            kind="switch"
            testID="debug-mock-offline"
            title="Mock store offline"
            value={mockPurchases.isOffline()}
            onValueChange={(on) => {
              mockPurchases.setOffline(on);
              void refreshSubscription();
            }}
          />
        ) : null}
      </ListSection>
      <View className="flex-row flex-wrap gap-2">
        {purchases.kind === 'mock' ? (
          <Button testID="debug-mock-reset" variant="secondary" size="sm" onPress={() => mockPurchases.reset()}>
            <Text>Reset mock purchase</Text>
          </Button>
        ) : null}
        <Button testID="debug-reset-onboarding" variant="secondary" size="sm" onPress={() => useAppState.getState().resetOnboarding()}>
          <Text>Reset onboarding</Text>
        </Button>
      </View>
    </>
  );
}
