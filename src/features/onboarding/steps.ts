// Onboarding is data: reorder, remove or add steps here. All copy is translation keys.
import type { ParseKeys } from 'i18next';
import { Lock, Sparkles, type LucideIcon } from 'lucide-react-native';

import type { Placement } from '@/lib/purchases';

type Key = ParseKeys;

export type OnboardingStep =
  | { kind: 'value'; id: string; title: Key; body: Key; icon: LucideIcon }
  /** Answers are stored and tracked as enum values only. A question with id `goal` picks the paywall headline. */
  | { kind: 'question'; id: string; title: Key; body: Key; options: { value: string; label: Key }[] }
  /** Explains a permission; the system prompt appears only when the user taps Allow. */
  | { kind: 'permission'; id: string; permission: 'notifications'; title: Key; body: Key; allow: Key; later: Key }
  /** Ends onboarding; the access gate then shows the paywall for this placement. */
  | { kind: 'paywall'; placement: Placement };

export const onboardingSteps: OnboardingStep[] = [
  { kind: 'value', id: 'welcome', title: 'onboarding.welcome.title', body: 'onboarding.welcome.body', icon: Sparkles },
  { kind: 'value', id: 'private', title: 'onboarding.private.title', body: 'onboarding.private.body', icon: Lock },
  {
    kind: 'question',
    id: 'goal',
    title: 'onboarding.goal.title',
    body: 'onboarding.goal.body',
    options: [
      { value: 'organize', label: 'onboarding.goal.organize' },
      { value: 'saveTime', label: 'onboarding.goal.saveTime' },
      { value: 'explore', label: 'onboarding.goal.explore' },
    ],
  },
  { kind: 'paywall', placement: 'onboarding' },
];

/** Example permission step (not in the default flow): add it before the paywall step to use it. */
export const notificationsStep: OnboardingStep = {
  kind: 'permission',
  id: 'notifications',
  permission: 'notifications',
  title: 'onboarding.notifications.title',
  body: 'onboarding.notifications.body',
  allow: 'onboarding.notifications.allow',
  later: 'onboarding.notifications.later',
};
