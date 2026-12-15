import { expect, test } from './fixtures';
import { buyMockPlan, completeOnboarding, openSettings } from './helpers';

test('mock purchase unlocks home, shows Pro in settings and survives a relaunch', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await buyMockPlan({ screen });
  await expect(screen.getByTestId('home-badge-pro')).toBeVisible();

  await openSettings({ screen });
  await expect(screen.getByTestId('settings-subscription-status')).toBeVisible();
  await expect(screen.getByTestId('settings-cancel-subscription')).toBeVisible(); // a renewing trial can be cancelled

  await app.restart();
  await expect(screen.getByTestId('home-screen')).toBeVisible(); // the entitlement is stored
});

test('restore on the paywall grants access', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await screen.getByTestId('paywall-mock-restore').tap();
  await expect(screen.getByTestId('home-screen')).toBeVisible();
});
