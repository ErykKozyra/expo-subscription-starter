import { expect, test } from './fixtures';
import { completeOnboarding } from './helpers';

test('first launch: onboarding with a question leads to a compliant paywall', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });

  await expect(screen.getByTestId('paywall-close')).toBeVisible(); // soft paywall
  // What the paywall must show without scrolling away from the purchase button: plans, renewal terms, legal links.
  await expect(screen.getByTestId('paywall-headline')).toBeVisible();
  await expect(screen.getByTestId('paywall-plan-year')).toBeChecked();
  await expect(screen.getByTestId('paywall-plan-month')).toBeVisible();
  await expect(screen.getByTestId('paywall-renewal-terms')).toBeVisible();
  await expect(screen.getByTestId('paywall-restore')).toBeVisible();
  await expect(screen.getByTestId('paywall-terms')).toBeVisible();
  await expect(screen.getByTestId('paywall-privacy')).toBeVisible();
  await expect(screen.getByTestId('paywall-timeline')).toBeVisible();

  // Switching the plan moves the selection (and drops the trial timeline: the monthly plan has no trial).
  await screen.getByTestId('paywall-plan-month').tap();
  await expect(screen.getByTestId('paywall-plan-month')).toBeChecked();
});

test('onboarding can be skipped step by step and walked back', async ({ app, screen }) => {
  await app.clearState();
  await expect(screen.getByTestId('onboarding-step-welcome')).toBeVisible();
  await screen.getByTestId('onboarding-next').tap();
  await screen.getByTestId('onboarding-back').tap();
  await expect(screen.getByTestId('onboarding-step-welcome')).toBeVisible();
  await screen.getByTestId('onboarding-skip').tap();
  await expect(screen.getByTestId('onboarding-step-goal')).toBeVisible(); // skip jumps to the question
});
