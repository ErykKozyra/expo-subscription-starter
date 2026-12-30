// System review prompt only (no "do you like the app?" pre-prompt). Call completeCoreAction()
// after a finished core action on a regular screen, never from onboarding, the paywall or mid-task.
import * as StoreReview from 'expo-store-review';

import { app } from '@/config/app';
import { IS_E2E } from '@/config/env';
import { useAge } from '@/lib/age';
import { analytics } from '@/lib/analytics';
import { isFirstSession, useAppState } from '@/lib/storage/app-state';

const DAY = 24 * 60 * 60 * 1000;

export function shouldRequestReview(
  input: { coreActionsCount: number; lastReviewRequestAt: number | null; onboardingCompleted: boolean; firstSession: boolean },
  now: number,
  rules = app.review,
): boolean {
  if (input.firstSession || !input.onboardingCompleted) return false;
  if (input.coreActionsCount < rules.minCoreActions) return false;
  return input.lastReviewRequestAt === null || now - input.lastReviewRequestAt >= rules.minDaysBetweenRequests * DAY;
}

export async function maybeRequestReview(): Promise<void> {
  const state = useAppState.getState();
  const now = Date.now();
  if (IS_E2E || useAge.getState().group === 'child' || !shouldRequestReview({ ...state, firstSession: isFirstSession }, now)) return;
  if (!(await StoreReview.isAvailableAsync())) return;
  state.set({ lastReviewRequestAt: now });
  analytics.track('review_prompt_requested');
  await StoreReview.requestReview();
}

/** Counts a completed core action, tracks activation on the first one, then maybe asks for a review. */
export function completeCoreAction(): Promise<void> {
  const state = useAppState.getState();
  if (state.coreActionsCount === 0) analytics.track('activation');
  state.incrementCoreActions();
  return maybeRequestReview();
}
