// Captures the store screenshots of one language target. Tagged `screenshots`: the gate leaves it out. Run through `pnpm screenshots` (scripts/capture-screenshots.ts),
// which loops over languages and simulators and copies the files to store/screenshots/<language>/<device>/.
// Needs a build made with EXPO_PUBLIC_DEMO_DATA=1: `EXPO_PUBLIC_DEMO_DATA=1 pnpm e2e:build:ios`.
// e2e prefixes each file with the capture order; scripts/capture-screenshots.ts drops it, so the label sets the store order.
import { execFileSync } from 'node:child_process';

import { expect, test } from './fixtures';
import { buyMockPlan } from './helpers';

test('capture store screenshots', { tags: ['screenshots'] }, async ({ app, device, screen }) => {
  const simulator = process.env.E2E_DEVICE ?? 'iPhone 18 Pro';
  execFileSync('xcrun', ['simctl', 'status_bar', simulator, 'override', '--time', '9:41', '--batteryState', 'charged', '--batteryLevel', '100', '--cellularBars', '4', '--wifiBars', '3']);
  // app.screenshot keeps a point-sized evidence image; the store needs device pixels, so simctl overwrites the same file.
  const shoot = async (label: string) => execFileSync('xcrun', ['simctl', 'io', simulator, 'screenshot', '--type=png', '--mask=ignored', await app.screenshot(label)]);
  await device.setAppearance('light');
  await app.clearState();
  await expect(screen.getByTestId('onboarding-screen')).toBeVisible();
  await shoot('01-onboarding');
  await screen.getByTestId('onboarding-next').tap();
  await screen.getByTestId('onboarding-next').tap();
  await screen.getByTestId('onboarding-option-organize').tap();
  await shoot('02-onboarding-question');
  await screen.getByTestId('onboarding-next').tap();
  await expect(screen.getByTestId('paywall-mock')).toBeVisible();
  await shoot('03-paywall');
  await buyMockPlan({ screen });
  await shoot('04-home');
  await screen.getByTestId('home-settings').tap();
  await expect(screen.getByTestId('settings-screen')).toBeVisible();
  await shoot('05-settings');
});
