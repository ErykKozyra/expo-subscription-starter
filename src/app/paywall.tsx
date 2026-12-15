import { features } from '@/config/app';
import { PaywallScreen } from '@/features/paywall/PaywallScreen';
import { useAppState } from '@/lib/storage/app-state';

// The paywall the access gate shows after onboarding. Hard mode has no close button; the gate
// opens home by itself once the entitlement is active.
export default function GatePaywall() {
  return (
    <PaywallScreen
      placement="onboarding"
      onClose={features.paywallMode === 'soft' ? () => useAppState.getState().set({ paywallDismissed: true }) : null}
      onUnlocked={() => {}}
    />
  );
}
