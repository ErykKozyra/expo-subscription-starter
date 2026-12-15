import { router, useLocalSearchParams } from 'expo-router';

import { PaywallScreen } from '@/features/paywall/PaywallScreen';

// Paywall opened from inside the app: settings (settings_upgrade) or a locked feature (feature_gate).
export default function UpgradeScreen() {
  const { placement } = useLocalSearchParams<{ placement?: string }>();
  return (
    <PaywallScreen
      placement={placement === 'feature_gate' ? 'feature_gate' : 'settings_upgrade'}
      onClose={() => router.back()}
      onUnlocked={() => router.back()}
    />
  );
}
