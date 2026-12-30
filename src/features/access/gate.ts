// Where the app opens. Pure, so every paywall mode and the offline cases are unit-tested.
import type { Features } from '@/config/app';

export type Gate = 'loading' | 'consent' | 'onboarding' | 'paywall' | 'home';

export type GateInput = {
  /** optIn consent mode and the user has not chosen yet: the choice screen comes before anything else. */
  consentNeeded: boolean;
  mode: Features['paywallMode'];
  onboardingCompleted: boolean;
  /** Soft mode: the paywall was shown once and closed. */
  paywallDismissed: boolean;
  /** Under 13: no paywall opens by itself. From a button it works as always. */
  child: boolean;
  /** Entitlement after the debug override; from the SDK cache when offline. */
  active: boolean;
  status: 'loading' | 'ready' | 'error';
};

export function evaluateGate({ consentNeeded, mode, onboardingCompleted, paywallDismissed, child, active, status }: GateInput): Gate {
  if (consentNeeded) return 'consent';
  if (!onboardingCompleted) return 'onboarding';
  if (mode === 'off' || mode === 'feature' || active) return 'home';
  if (mode === 'soft' && (paywallDismissed || child)) return 'home';
  // Still loading the customer info (bounded by a timeout). Errors fall through: the paywall
  // screen shows the offline or unavailable state with Retry and Restore.
  if (status === 'loading') return 'loading';
  return 'paywall';
}
