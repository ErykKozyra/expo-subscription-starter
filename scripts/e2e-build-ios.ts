// pnpm e2e:build:ios: a Release simulator build in E2E mode, without EAS.
// Prebuilds the preview variant with EXPO_PUBLIC_E2E=1 (mock purchases, analytics and Sentry off),
// builds with xcodebuild into build/e2e and prints the .app path that e2e.config.ts expects.
// Note: `expo prebuild --clean` replaces ios/. For the development client run
// `npx expo prebuild -p ios --clean` (default variant) and `pnpm ios` again afterwards.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(__dirname, '..');
const env = { ...process.env, APP_VARIANT: 'preview', EXPO_PUBLIC_E2E: '1', SENTRY_DISABLE_AUTO_UPLOAD: 'true', CI: '1' };
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: root, env, stdio: 'inherit' });

run('npx', ['expo', 'prebuild', '-p', 'ios', '--clean']);
// Expo derives the Xcode name from the app name, so it is read back instead of derived a second time here.
const name = fs.readdirSync(path.join(root, 'ios')).find((f) => f.endsWith('.xcworkspace'))?.replace(/\.xcworkspace$/, '');
if (!name) throw new Error('expo prebuild left no .xcworkspace in ios/.');
const products = path.join(root, 'build', 'e2e', 'Build', 'Products', 'Release-iphonesimulator');
// e2e.config.ts takes the only .app here: one left over from before a rename must not win.
if (fs.existsSync(products)) for (const f of fs.readdirSync(products)) if (f.endsWith('.app')) fs.rmSync(path.join(products, f), { recursive: true });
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

const built = fs.readdirSync(products).find((f) => f.endsWith('.app'));
if (!built) throw new Error(`No .app found in ${products}`);
console.log(`\nBuilt: ${path.join(products, built)}`);
