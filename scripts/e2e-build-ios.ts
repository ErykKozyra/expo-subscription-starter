// pnpm e2e:build:ios: a Release simulator build in E2E mode, without EAS.
// Prebuilds the preview variant with EXPO_PUBLIC_E2E=1 (mock purchases, analytics and Sentry off),
// builds with xcodebuild into build/e2e and prints the .app path that e2e.config.ts expects.
// Note: `expo prebuild --clean` replaces ios/. For the development client run
// `npx expo prebuild -p ios --clean` (default variant) and `pnpm ios` again afterwards.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { iosProjectName } from '../src/config/app';

const root = path.join(__dirname, '..');
const name = iosProjectName('preview');
const env = { ...process.env, APP_VARIANT: 'preview', EXPO_PUBLIC_E2E: '1', SENTRY_DISABLE_AUTO_UPLOAD: 'true', CI: '1' };
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: root, env, stdio: 'inherit' });

run('npx', ['expo', 'prebuild', '-p', 'ios', '--clean']);
run('xcodebuild', [
  '-workspace', `ios/${name}.xcworkspace`,
  '-scheme', name,
  '-configuration', 'Release',
  '-sdk', 'iphonesimulator',
  '-destination', 'generic/platform=iOS Simulator',
  '-derivedDataPath', 'build/e2e',
  'CODE_SIGNING_ALLOWED=NO',
  'build',
]);

const products = path.join(root, 'build', 'e2e', 'Build', 'Products', 'Release-iphonesimulator');
const built = fs.readdirSync(products).find((f) => f.endsWith('.app'));
if (!built) throw new Error(`No .app found in ${products}`);
console.log(`\nBuilt: ${path.join(products, built)}`);
