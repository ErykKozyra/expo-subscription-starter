// Flows shared by several tests. Tests never assert on translated text: only testIDs, states and values,
// so every test runs unchanged on every language target.
import type { Screen } from 'e2e';

import { expect } from './fixtures';

type Page = Screen;

/** Onboarding: skip nothing, answer the question, end on the paywall. */
export async function completeOnboarding({ screen }: { screen: Page }) {
  await expect(screen.getByTestId('onboarding-screen')).toBeVisible();
  await screen.getByTestId('onboarding-next').tap(); // value step 1
  await screen.getByTestId('onboarding-next').tap(); // value step 2
  await screen.getByTestId('onboarding-option-organize').tap();
  await screen.getByTestId('onboarding-next').tap();
  await expect(screen.getByTestId('paywall-code')).toBeVisible();
}

/** The default paywall is soft: closing it opens home on the free plan. */
export async function closePaywall({ screen }: { screen: Page }) {
  await screen.getByTestId('paywall-close').tap();
  await expect(screen.getByTestId('home-badge-free')).toBeVisible();
}

/** Mock purchase of the preselected (yearly, trial) plan. */
export async function buyMockPlan({ screen }: { screen: Page }) {
  await screen.getByTestId('paywall-purchase').tap();
  await expect(screen.getByTestId('home-screen')).toBeVisible();
}

export async function openSettings({ screen }: { screen: Page }) {
  await screen.getByTestId('home-settings').tap();
  await expect(screen.getByTestId('settings-screen')).toBeVisible();
}

export async function openDebug({ screen }: { screen: Page }) {
  await openSettings({ screen });
  await screen.scrollUntilVisible(screen.getByTestId('settings-debug'));
  await screen.getByTestId('settings-debug').tap();
  await expect(screen.getByTestId('debug-screen')).toBeVisible();
}

// Native alerts and system dialogs show app strings in the app language. A test never hard-codes one language:
// it matches the string of every shipped language, so it runs unchanged on every target.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { languageCodes } from '../src/config/app';

export function anyLanguage(key: string): RegExp {
  const values = languageCodes.map((code) => {
    const locale = JSON.parse(fs.readFileSync(fileURLToPath(new URL(`../src/locales/${code}.json`, import.meta.url)), 'utf8'));
    return key.split('.').reduce((node: any, part) => node?.[part], locale) as string;
  });
  return new RegExp(`^(?:${values.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})$`);
}
