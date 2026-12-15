import { expect, test } from './fixtures';
import { buyMockPlan, completeOnboarding, openSettings } from './helpers';

// `device.setPermission('notifications', ...)` is not supported on this simulator runtime, so the test answers the
// system permission prompt like a user would (`device.alert('accept')`, whatever the language of the prompt).
test('trial reminder opt-in schedules a local notification', async ({ app, device, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });

  // Opt in on the paywall (the timeline offers the reminder), then buy the trial.
  // The paywall has a tall fixed footer, so the content scrolls inside the upper part of the screen.
  await screen.swipe({ from: { x: '50%', y: '50%' }, to: { x: '50%', y: '15%' } });
  await screen.getByTestId('paywall-trial-reminder').tap();
  // The system prompt only shows while the permission is undetermined, and a simulator keeps it between runs.
  await device.alert('accept').catch(() => undefined);
  await expect(screen.getByTestId('paywall-trial-reminder')).toHaveValue('1');
  await buyMockPlan({ screen });

  // The reminder is scheduled for the trial: the debug screen lists what the OS holds.
  await openSettings({ screen });
  await expect(screen.getByTestId('settings-trial-reminder')).toHaveValue('1');
  await screen.scrollUntilVisible(screen.getByTestId('settings-debug'));
  await screen.getByTestId('settings-debug').tap();
  await screen.scrollUntilVisible(screen.getByTestId('debug-pending-notifications'));
  await screen.getByTestId('debug-pending-notifications').tap();
  await expect(screen.getByLabel(/trial-reminder @ /).first()).toBeVisible();
});
