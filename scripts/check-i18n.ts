// Fails when a locale misses keys, has extra keys, differs in interpolation variables,
// misses a plural category its language needs, or still holds untranslated English.
import fs from 'node:fs';
import path from 'node:path';

import { languageCodes, sourceLanguage } from '../src/config/app';
import { findLocaleProblems, type Json } from '../src/lib/i18n/keys';

const dir = path.join(__dirname, '..', 'src', 'locales');
const read = (code: string) => JSON.parse(fs.readFileSync(path.join(dir, `${code}.json`), 'utf8')) as Json;

const source = read(sourceLanguage);
let failures = 0;
for (const code of languageCodes) {
  const file = path.join(dir, `${code}.json`);
  if (!fs.existsSync(file)) {
    console.error(`✗ ${code}: src/locales/${code}.json is missing`);
    failures++;
    continue;
  }
  const problems = findLocaleProblems(source, read(code), code, sourceLanguage);
  for (const p of problems) console.error(`✗ ${code}: ${p.key}: ${p.problem}`);
  failures += problems.length;
  if (!problems.length) console.log(`✓ ${code}`);
}
if (failures) {
  console.error(`\ncheck-i18n: ${failures} problem(s).`);
  process.exit(1);
}
