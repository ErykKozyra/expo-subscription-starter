// pnpm screenshots: store screenshots for every language on the simulators in SCREENSHOT_DEVICES
// (comma separated, default "iPhone 18 Pro Max"). Needs the E2E build made with EXPO_PUBLIC_DEMO_DATA=1.
// Output: store/screenshots/<language>/<device>/<label>.png. Uploading is documented in docs/SETUP.md.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { languageCodes } from '../src/config/app';

const root = path.join(__dirname, '..');
const devices = (process.env.SCREENSHOT_DEVICES ?? 'iPhone 18 Pro Max').split(',').map((d) => d.trim());

for (const device of devices) {
  for (const language of languageCodes) {
    fs.rmSync(path.join(root, '.e2e', 'results'), { recursive: true, force: true });
    execFileSync('pnpm', ['exec', 'e2e', 'run', 'tests/screenshots.e2e.ts', '--tag', 'screenshots', '--target', `ios-${language}`], {
      cwd: root,
      env: { ...process.env, E2E_DEVICE: device },
      stdio: 'inherit',
    });
    const out = path.join(root, 'store', 'screenshots', language, device.replace(/\s+/g, '-'));
    fs.rmSync(out, { recursive: true, force: true }); // no files left over from an earlier set
    fs.mkdirSync(out, { recursive: true });
    const results = path.join(root, '.e2e', 'results');
    for (const dir of fs.readdirSync(results)) {
      const shots = path.join(results, dir, 'attempt-1', 'screenshots');
      if (!fs.existsSync(shots)) continue;
      // e2e prefixes the capture order (001-); the label alone (01-onboarding) sets the store order.
      for (const file of fs.readdirSync(shots)) fs.copyFileSync(path.join(shots, file), path.join(out, file.replace(/^\d+-/, '')));
    }
    console.log(`${language} on ${device}: ${fs.readdirSync(out).length} screenshots in ${path.relative(root, out)}`);
  }
  execFileSync('xcrun', ['simctl', 'status_bar', device, 'clear']); // the test set a fixed 9:41 status bar
}
