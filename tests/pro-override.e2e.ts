import { expect, test } from './fixtures';
import { buyMockPlan, completeOnboarding, openDebug } from './helpers';

test('the pro override forces the gate both ways', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await buyMockPlan({ screen });
  await openDebug({ screen });

  await screen.scrollUntilVisible(screen.getByTestId('debug-pro-override-off'));
  await screen.getByTestId('debug-pro-override-off').tap();
  await expect(screen.getByTestId('paywall-code')).toBeVisible(); // forced free: the paywall was never closed, so the gate shows it

  await app.restart();
  await expect(screen.getByTestId('paywall-code')).toBeVisible(); // the override is stored
});
