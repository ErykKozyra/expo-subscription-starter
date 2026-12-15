// Captures the store screenshots of one language target. Tagged `screenshots`: the gate leaves it out. Run through `pnpm screenshots` (scripts/capture-screenshots.ts),
// which loops over languages and simulators and copies the files to store/screenshots/<language>/<device>/.
// Needs a build made with EXPO_PUBLIC_DEMO_DATA=1: `EXPO_PUBLIC_DEMO_DATA=1 pnpm e2e:build:ios`.
import { expect, test } from './fixtures';
import { buyMockPlan } from './helpers';

test('capture store screenshots', { tags: ['screenshots'] }, async ({ app, screen }) => {
  await app.clearState();
  await expect(screen.getByTestId('onboarding-screen')).toBeVisible();
  await app.screenshot('01-onboarding');
  await screen.getByTestId('onboarding-next').tap();
  await screen.getByTestId('onboarding-next').tap();
  await screen.getByTestId('onboarding-option-organize').tap();
  await app.screenshot('02-onboarding-question');
  await screen.getByTestId('onboarding-next').tap();
  await expect(screen.getByTestId('paywall-mock')).toBeVisible();
  await app.screenshot('03-paywall');
  await buyMockPlan({ screen });
  await app.screenshot('04-home');
  await screen.getByTestId('home-settings').tap();
  await expect(screen.getByTestId('settings-screen')).toBeVisible();
  await app.screenshot('05-settings');
});
