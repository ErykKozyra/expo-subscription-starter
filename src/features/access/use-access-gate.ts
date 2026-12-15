import { features } from '@/config/app';
import { useSubscription } from '@/lib/purchases';
import { useAppState } from '@/lib/storage/app-state';
import { usePreferences } from '@/lib/storage/preferences';
import { consentNeeded } from '@/features/privacy/consent';

import { evaluateGate } from './gate';

export function useAccessGate() {
  const { active, status } = useSubscription();
  const onboardingCompleted = useAppState((s) => s.onboardingCompleted);
  const paywallDismissed = useAppState((s) => s.paywallDismissed);
  const needsConsent = usePreferences((s) => consentNeeded(s));
  return evaluateGate({ consentNeeded: needsConsent, mode: features.paywallMode, onboardingCompleted, paywallDismissed, active, status });
}
