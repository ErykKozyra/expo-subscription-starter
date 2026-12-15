// Files outside src/ that also list the shipped languages. A new language must show up in all of them, or with
// auth on the profile and push inserts fail on a CHECK constraint and the email and push texts fall back to English.
import fs from 'node:fs';
import path from 'node:path';

import { languageCodes } from '../../src/config/app';

const read = (file: string) => fs.readFileSync(path.join(__dirname, '..', '..', file), 'utf8');
const sorted = (list: string[]) => [...list].sort();

describe('language lists outside src', () => {
  it('the migration CHECK constraints list exactly the shipped languages', () => {
    const lists = [...read('supabase/migrations/20261128120000_auth_module.sql').matchAll(/check \(language in \(([^)]*)\)\)/g)].map((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
    expect(lists).toHaveLength(2);
    for (const list of lists) expect(sorted(list)).toEqual(sorted(languageCodes));
  });

  it('send-push has a text for every language', () => {
    const body = /const TEXT[^{]*\{([\s\S]*?)\n\};/.exec(read('supabase/functions/send-push/index.ts'))![1];
    const keys = [...body.matchAll(/^\s*'?([\w-]+)'?: \{ title/gm)].map((m) => m[1]);
    expect(sorted(keys)).toEqual(sorted(languageCodes));
  });

  it('the sign-in email template has a branch for every language except the English fallback', () => {
    const branches = [...read('supabase/templates/otp.html').matchAll(/eq \$lang "([\w-]+)"/g)].map((m) => m[1]);
    expect(sorted(branches)).toEqual(sorted(languageCodes.filter((c) => c !== 'en')));
  });
});
