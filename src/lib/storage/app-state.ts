import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from './mmkv';

export type OnboardingAnswers = Record<string, string | string[]>;

export type AppState = {
  firstLaunchAt: number | null;
  onboardingCompleted: boolean;
  onboardingAnswers: OnboardingAnswers;
  /** Soft paywall mode: the paywall was shown once and dismissed. */
  paywallDismissed: boolean;
  coreActionsCount: number;
  lastReviewRequestAt: number | null;
  /** Debug and E2E only, see useAccessGate. */
  proOverride: 'on' | 'off' | null;
  /** Dev only: wraps every string to reveal hardcoded text and truncation. */
  pseudoLocale: boolean;
};

type Actions = {
  set: (patch: Partial<AppState>) => void;
  answer: (questionId: string, value: string | string[]) => void;
  incrementCoreActions: () => void;
  resetOnboarding: () => void;
};

export const defaultAppState: AppState = {
  firstLaunchAt: null,
  onboardingCompleted: false,
  onboardingAnswers: {},
  paywallDismissed: false,
  coreActionsCount: 0,
  lastReviewRequestAt: null,
  proOverride: null,
  pseudoLocale: false,
};

export const APP_STATE_VERSION = 1;

export const useAppState = create<AppState & Actions>()(
  persist(
    (set) => ({
      ...defaultAppState,
      set: (patch) => set(patch),
      answer: (questionId, value) => set((s) => ({ onboardingAnswers: { ...s.onboardingAnswers, [questionId]: value } })),
      incrementCoreActions: () => set((s) => ({ coreActionsCount: s.coreActionsCount + 1 })),
      resetOnboarding: () => set({ onboardingCompleted: false, onboardingAnswers: {}, paywallDismissed: false }),
    }),
    {
      name: 'app-state',
      version: APP_STATE_VERSION,
      storage: persistStorage,
      migrate: (persisted) => ({ ...defaultAppState, ...(persisted as Partial<AppState>) }),
      partialize: ({ set: _s, answer: _a, incrementCoreActions: _i, resetOnboarding: _r, ...state }) => state,
    },
  ),
);

/** True for the whole first session after install (the review prompt never shows then). */
export const isFirstSession = useAppState.getState().firstLaunchAt === null;
if (isFirstSession) useAppState.getState().set({ firstLaunchAt: Date.now() });
