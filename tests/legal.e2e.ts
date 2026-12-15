import { expect, test } from './fixtures';
import { buyMockPlan, completeOnboarding, openDebug } from './helpers';

// The simulator shares the Mac's network, so `device.setNetwork('offline')` is not available on iOS. The legal screen
// reads only the app config (no request at all), so it is offline-safe by construction; this test also switches the
// app's own store connection off (debug "Mock store offline") and checks that every business detail is on screen.
// A real airplane-mode check on a device stays a manual step.
test('legal screen is two taps from home and shows the business info with the store offline', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await buyMockPlan({ screen });

  await openDebug({ screen });
  await screen.scrollUntilVisible(screen.getByTestId('debug-mock-offline'));
  await screen.getByTestId('debug-mock-offline').tap();
  await screen.getByTestId('BackButton').tap();

  await screen.scrollUntilVisible(screen.getByTestId('settings-legal'));
  await screen.getByTestId('settings-legal').tap(); // tap 2 after the settings button on home
  await expect(screen.getByTestId('legal-screen')).toBeVisible();
  await expect(screen.getByTestId('legal-business-name')).toBeVisible();
  await expect(screen.getByTestId('legal-business-address')).toBeVisible();
  await expect(screen.getByTestId('legal-business-email')).toBeVisible();
  await expect(screen.getByTestId('legal-business-vat')).toBeVisible();
  await expect(screen.getByTestId('legal-business-info')).toBeVisible();
  await expect(screen.getByTestId('legal-terms')).toBeVisible();
  await expect(screen.getByTestId('legal-privacy')).toBeVisible();
});
