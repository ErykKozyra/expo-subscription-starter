// pnpm e2e:smoke: the smoke test on every language target, built from `languages` so adding or removing a language
// needs no change here. Each run tells the test which language the target must apply (E2E_EXPECT_LANGUAGE).
import { execFileSync } from 'node:child_process';
import path from 'node:path';

import { languageCodes } from '../src/config/app';

const root = path.join(__dirname, '..');
let failed = 0;
for (const language of languageCodes) {
  try {
    execFileSync('pnpm', ['exec', 'e2e', 'run', 'tests/smoke.e2e.ts', '--target', `ios-${language}`, ...process.argv.slice(2)], {
      cwd: root,
      env: { ...process.env, E2E_EXPECT_LANGUAGE: language },
      stdio: 'inherit',
    });
  } catch {
    failed++;
  }
}
process.exit(failed ? 1 : 0);
