// pnpm store:check: enforces the store metadata rules and that store.config.json is up to date.
// pnpm store:build: regenerates store.config.json from store/<language>/*.json.
import fs from 'node:fs';
import path from 'node:path';

import { app, languages, languageCodes, resolvePerLanguage, sourceLanguage, type Language } from '../src/config/app';
import { buildStoreConfig } from './lib/store-config';
import { findStoreProblems, type LanguageStore } from './lib/store-rules';

const root = path.join(__dirname, '..');
const readJson = <T>(file: string): T | undefined => (fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as T) : undefined);

const stores: LanguageStore[] = languageCodes.map((language) => ({
  language,
  storeLocales: languages[language].storeLocales,
  listing: readJson(path.join(root, 'store', language, 'listing.json')),
  keywords: readJson(path.join(root, 'store', language, 'keywords.json')),
  appName: resolvePerLanguage(app.displayName, language),
  termsUrl: resolvePerLanguage(app.legal.termsUrl, language),
  privacyUrl: resolvePerLanguage(app.legal.privacyUrl, language),
}));

const problems = findStoreProblems(stores, app.marketingVersion);
for (const folder of fs.readdirSync(path.join(root, 'store'), { withFileTypes: true })) {
  if (folder.isDirectory() && folder.name !== 'screenshots' && !languageCodes.includes(folder.name as Language)) problems.push(`store/${folder.name}/ is not a language in src/config/app.ts.`);
}
const review = readJson<{ firstName: string; lastName: string; email: string; phone: string }>(path.join(root, 'store', 'review-contact.json'));
if (!review) problems.push('store/review-contact.json is missing (firstName, lastName, email, phone for App Review).');
const placeholders = JSON.stringify([app.legal.businessInfo, review]).match(/TEMPLATE|example\.com|Business Name/g);
if (placeholders) console.warn('! Placeholder business info or review contact is still set; replace it before `eas metadata:push`.');
if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}

const generated =
  JSON.stringify(
    buildStoreConfig({
      stores,
      version: app.marketingVersion,
      review: review!,
      sourceLanguage,
      urls: (language) => ({
        marketing: resolvePerLanguage(app.legal.marketingUrl, language as Language),
        support: resolvePerLanguage(app.legal.supportUrl, language as Language),
      }),
    }),
    null,
    2,
  ) + '\n';
const target = path.join(root, 'store.config.json');
if (process.argv.includes('--write')) {
  fs.writeFileSync(target, generated);
  console.log('Wrote store.config.json');
} else if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== generated) {
  console.error('✗ store.config.json is out of date: run pnpm store:build');
  process.exit(1);
} else {
  console.log(`store metadata ok: ${stores.reduce((n, s) => n + s.storeLocales.length, 0)} store locales in ${stores.length} languages`);
}
