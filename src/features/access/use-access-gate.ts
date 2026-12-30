import { useEffect } from 'react';
import { create } from 'zustand';

import { features } from '@/config/app';
import { consentNeeded } from '@/features/privacy/consent';
import { ageSoon, checkAge, useAge } from '@/lib/age';
import { useSubscription } from '@/lib/purchases';
import { useAppState } from '@/lib/storage/app-state';
import { usePreferences } from '@/lib/storage/preferences';

import { evaluateGate } from './gate';

/** known: the phone has said what it knows without asking anybody. asked: where iOS has to ask the user first, it has. */
const useAgeSteps = create(() => ({ known: false, asked: false }));

/** Before the first screen, because a child gets another one. */
export async function waitForAge() {
  await ageSoon();
  useAgeSteps.setState({ known: true });
}
/** The introduction is over. In some countries iOS shows a window of its own here, once, and no paywall opens under it. */
export async function askAge() {
  void checkAge(true);
  await ageSoon();
  useAgeSteps.setState({ asked: true });
}

export function useAccessGate() {
  const { active, status } = useSubscription();
  const onboardingCompleted = useAppState((s) => s.onboardingCompleted);
  const paywallDismissed = useAppState((s) => s.paywallDismissed);
  const child = useAge((age) => age.group === 'child');
  const needsConsent = usePreferences((s) => consentNeeded(s, undefined, undefined, child));
  const { known, asked } = useAgeSteps();
  const gate = evaluateGate({ consentNeeded: needsConsent, mode: features.paywallMode, onboardingCompleted, paywallDismissed, child, active, status });
  const introduced = gate === 'paywall' || gate === 'home';
  useEffect(() => {
    if (known && introduced && !asked) void askAge();
  }, [known, introduced, asked]);
  if (!known || (gate === 'paywall' && !asked)) return 'loading';
  return gate;
}
