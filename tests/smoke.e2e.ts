import { expect, test } from './fixtures';
import { buyMockPlan, completeOnboarding, openDebug } from './helpers';

// Runs on every language target (`pnpm e2e:smoke`; the gate runs it on en, de and pl too): the app launches, onboarding and the paywall render,
// and the debug screen reports zero missing translation keys.
test('smoke: launch, onboarding, paywall and no missing translation keys', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await expect(screen.getByTestId('paywall-headline')).toBeVisible();
  await expect(screen.getByTestId('paywall-renewal-terms')).toBeVisible();
  await buyMockPlan({ screen });
  await openDebug({ screen });
  // `pnpm e2e:smoke` says which language the target must apply, so a launch argument that is ignored fails here.
  const expected = process.env.E2E_EXPECT_LANGUAGE;
  if (expected) {
    await screen.scrollUntilVisible(screen.getByTestId('debug-language'));
    await expect(screen.getByTestId('debug-language')).toHaveAccessibleName(new RegExp(`^App language, ${expected} `));
  }
  await screen.scrollUntilVisible(screen.getByTestId('debug-missing-keys'));
  await expect(screen.getByTestId('debug-missing-keys')).toHaveAccessibleName(/, 0$/);
});
