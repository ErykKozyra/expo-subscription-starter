// E2E targets for the Release simulator build made by `pnpm e2e:build:ios` (EXPO_PUBLIC_E2E=1, mock purchases).
// Bundle id, app path and languages come from src/config/app.ts, so a rename or a new language needs no change here.
// One target per shipped language (ios-<language>): `-AppleLanguages` works because supportedLocales is set.
// The gate is ios-en, ios-de and ios-pl (`pnpm e2e:gate`); `pnpm e2e:smoke` runs the smoke test on all of them.
import fs from 'node:fs';

import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

import { app, languageCodes, languages } from './src/config/app';

// Screenshot capture runs the same targets on other simulators: E2E_DEVICE="iPhone 18 Pro Max".
const device = process.env.E2E_DEVICE ?? 'iPhone 18 Pro';
const bundleId = `${app.iosBundleId}.preview`;
const products = './build/e2e/Build/Products/Release-iphonesimulator';
const built = fs.existsSync(products) ? fs.readdirSync(products).find((f) => f.endsWith('.app')) : undefined;
const appPath = `${products}/${built ?? 'run-pnpm-e2e-build-ios-first.app'}`;
const locale = (language: string) => languages[language as keyof typeof languages].storeLocales[0].replace('-', '_');
const languageArguments = (language: string) => ['-AppleLanguages', `(${language})`, '-AppleLocale', locale(language)];

const languageTargets = languageCodes.map((language) => ({
  name: `ios-${language}`,
  engine: mobile({ platform: 'ios', device }),
  app: { bundleId, appPath, launchArguments: languageArguments(language) },
}));

// The development client build against Metro. Documented in docs/SETUP.md, not part of the gate.
const devTarget = {
  name: 'ios-dev',
  engine: mobile({ platform: 'ios', device: 'iPhone 18 Pro' }),
  app: {
    bundleId: `${app.iosBundleId}.dev`,
    launchArguments: ['--initialUrl', 'http://localhost:8081', '-EXDevMenuShowsAtLaunch', 'NO', '-EXDevMenuIsOnboardingFinished', 'YES', '-EXDevMenuShowFloatingActionButton', 'NO'],
    command: { executable: 'npx', args: ['expo', 'start', '--dev-client', '--port', '8081'], env: { EXPO_PUBLIC_E2E: '1' }, startupTimeout: 120_000, reuseExisting: true },
    readyUrl: 'http://localhost:8081/status',
  },
};

export default {
  targets: [...languageTargets, devTarget],
  workers: 1,
  // The first screen waits for the phone's answer about the age. A phone needs a moment, a simulator up to three seconds.
  assertionTimeout: 15_000,
} satisfies E2EConfig;
