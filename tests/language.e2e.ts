import { expect, test } from './fixtures';
import { buyMockPlan, completeOnboarding, openDebug, openSettings } from './helpers';

// Switch the in-app language and read it back from the debug screen, whose text is English on purpose.
test('settings language switch changes the app language and survives a relaunch', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await buyMockPlan({ screen });
  await openSettings({ screen });

  await screen.getByTestId('settings-language').tap();
  await screen.getByTestId('language-option-fr').tap(); // fr is never a gate language, so the switch is always visible
  await expect(screen.getByTestId('language-option-fr')).toBeSelected();
  await screen.getByTestId('BackButton').tap(); // language screen
  await screen.getByTestId('BackButton').tap(); // settings
  await expect(screen.getByTestId('home-screen')).toBeVisible();

  await openDebug({ screen });
  await screen.scrollUntilVisible(screen.getByTestId('debug-language'));
  await expect(screen.getByTestId('debug-language')).toHaveAccessibleName(/^App language, fr /);
  await screen.scrollUntilVisible(screen.getByTestId('debug-missing-keys')); // the next row can still be below the fold
  await expect(screen.getByTestId('debug-missing-keys')).toHaveAccessibleName(/, 0$/);

  await app.restart();
  await openDebug({ screen });
  await screen.scrollUntilVisible(screen.getByTestId('debug-language'));
  await expect(screen.getByTestId('debug-language')).toHaveAccessibleName(/^App language, fr /);
});
