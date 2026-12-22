// pnpm app:rename --name "Hair Notes" --bundle com.yourname.hairnotes [--dir <path>]
// Turns the starter into a new app: config, package name, slug, scheme, bundle ids, locale strings, store and legal text,
// tests. Removes what belongs to the starter project (website, screenshots, changelog, issue template) and writes a short
// README. Replaces icons and splash with generated placeholders (initials on the brand color) so no starter branding
// ships, then prints the manual steps. Runs once. `--dir` runs it on a copy (how it is tested).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import {
  OLD,
  SKIP_DIRS,
  SKIP_FILES,
  STARTER_MENTIONS,
  STARTER_ONLY,
  TEXT_EXTENSIONS,
  appReadme,
  deriveNames,
  dropNameKeywords,
  renameText,
  type Names,
} from './lib/rename';

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}
function stop(message: string): never {
  console.error(`✗ ${message}\nNothing was changed.`);
  process.exit(1);
}

const root = path.resolve(arg('--dir') ?? path.join(__dirname, '..'));
const at = (file: string) => path.join(root, file);
const read = (file: string) => fs.readFileSync(at(file), 'utf8');

const config = read('src/config/app.ts');
// A second run would replace real icons with placeholders.
if (!config.includes(`'${OLD.bundle}'`)) {
  stop(
    `src/config/app.ts no longer has the starter's bundle id (${OLD.bundle}), so this project was renamed already. ` +
      'To change a name or an id now, edit src/config/app.ts and the name in package.json and store/<language>/listing.json, then run pnpm store:build.',
  );
}
let names: Names;
try {
  names = deriveNames(arg('--name') ?? '', arg('--bundle') ?? '');
} catch (error) {
  stop((error as Error).message);
}
const starterVersion = (JSON.parse(read('package.json')) as { version: string }).version;

for (const entry of STARTER_ONLY) fs.rmSync(at(entry), { recursive: true, force: true });
console.log(`Removed what belongs to the starter project: ${STARTER_ONLY.join(', ')}.`);
for (const { file, from, to } of STARTER_MENTIONS) {
  const before = read(file);
  if (from.test(before)) fs.writeFileSync(at(file), before.replace(from, () => to(starterVersion)));
  else console.warn(`! ${file}: ${from} was not found, so check this file for mentions of the starter yourself.`);
}

function* files(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* files(full);
    } else if (TEXT_EXTENSIONS.has(path.extname(entry.name)) && !SKIP_FILES.has(path.relative(root, full))) {
      yield full;
    }
  }
}

let changed = 0;
for (const file of files(root)) {
  const before = fs.readFileSync(file, 'utf8');
  const after = renameText(before, names, path.extname(file));
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed++;
  }
}
console.log(`Renamed ${changed} files: "${names.name}" (slug ${names.slug}, scheme ${names.scheme}, bundle id ${names.bundle}).`);

fs.writeFileSync(at('README.md'), appReadme(names, starterVersion));
const pkg = JSON.parse(read('package.json')) as { version: string; scripts: Record<string, string> };
pkg.version = '1.0.0';
delete pkg.scripts['site:build'];
fs.writeFileSync(at('package.json'), JSON.stringify(pkg, null, 2) + '\n');

for (const language of fs.readdirSync(at('store'))) {
  const file = `store/${language}/keywords.json`;
  if (fs.existsSync(at(file))) fs.writeFileSync(at(file), JSON.stringify(dropNameKeywords(JSON.parse(read(file)), names.name), null, 2) + '\n');
}

// Placeholder icons: initials on the brand color, never the starter artwork.
const color = (key: string) => new RegExp(`${key}:\\s*'(#[0-9A-Fa-f]{6})'`).exec(config)?.[1] ?? '#2F5BEA';
try {
  execFileSync('xcrun', ['swift', path.join(__dirname, 'lib', 'placeholder-icons.swift'), names.initials, color('brand'), color('brandDark'), at('assets/images')], { stdio: 'inherit' });
  console.log(`Replaced icon and splash with placeholders (${names.initials}).`);
} catch {
  console.warn('! Could not render placeholder icons (needs macOS with Xcode). Replace assets/images/* yourself: the starter artwork must not ship.');
}

try {
  execFileSync(process.execPath, [require.resolve('tsx/cli'), at('scripts/store-check.ts'), '--write'], { cwd: root, stdio: 'inherit' });
} catch {
  console.warn('! Could not rebuild store.config.json: fix the problems above, then run pnpm store:build.');
}

console.log(`
Manual steps for ${names.name}:
  1. RevenueCat: new project, entitlement "pro", products, offering, placements; set the public SDK keys. Paywalls in the
     dashboard only if you set features.paywallUi to 'revenuecat'.
  2. App Store Connect: create the app with bundle id ${names.bundle} (and the .dev / .preview variants for testing), subscriptions, every store locale.
  3. EAS: \`eas init\` and put the project id into src/config/app.ts (easProjectId; appleTeamId and expoOwner if you use more than one team or account); set the EAS environment variables.
  4. Real icons and splash (assets/images), real screenshots (pnpm screenshots), brand colors in src/config/app.ts and src/theme/tokens.ts
     (App Store guideline 4.3: the app must look like its own app).
  5. Your own home screen: src/app/(main)/index.tsx shows the example from src/features/items/. Put your screen there and delete the folder
     (the comment at the top of ItemsScreen.tsx says what goes with it).
  6. Legal: business info and legalBase in src/config/app.ts, review legal/ and remove the TEMPLATE marker lines, pnpm legal:build, deploy legal-site/.
  7. Translations of the app name per language (app.displayName, store/<language>/listing.json), the store texts and the keywords.
  8. Supabase project in an EU region if features.auth is on (supabase/README.md), Apple provider client IDs for every bundle id variant.
  9. docs/DECISIONS.md describes the starter itself: reset it for your app.
 10. Keep LICENSE and THIRD_PARTY_NOTICES.md: MIT asks you to keep the notice with the starter's code. Your own code can have
     another license: "license" in package.json still says MIT.
 11. pnpm install, pnpm check, pnpm e2e:build:ios, pnpm e2e:gate.`);
