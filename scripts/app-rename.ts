// pnpm app:rename --name "Hair Notes" --bundle com.yourname.hairnotes [--dir <path>]
// Renames the starter into a new app: config, package name, slug, scheme, bundle ids, locale strings, store and legal
// text, tests. Replaces icons and splash with generated placeholders (initials on the brand color) so no starter
// branding ships, then prints the manual steps. `--dir` runs it on a copy (how it is tested).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { SKIP_DIRS, SKIP_FILES, TEXT_EXTENSIONS, deriveNames, renameText } from './lib/rename';

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}

const root = path.resolve(arg('--dir') ?? path.join(__dirname, '..'));
const names = deriveNames(arg('--name') ?? '', arg('--bundle') ?? '');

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
  const after = renameText(before, names);
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed++;
  }
}
console.log(`Renamed ${changed} files: "${names.name}" (${names.slug}, ${names.bundle}).`);

// Placeholder icons: initials on the brand color, never the starter artwork.
const config = fs.readFileSync(path.join(root, 'src/config/app.ts'), 'utf8');
const color = (key: string) => new RegExp(`${key}:\\s*'(#[0-9A-Fa-f]{6})'`).exec(config)?.[1] ?? '#2F5BEA';
try {
  execFileSync('xcrun', ['swift', path.join(__dirname, 'lib', 'placeholder-icons.swift'), names.initials, color('brand'), color('brandDark'), path.join(root, 'assets', 'images')], { stdio: 'inherit' });
  console.log(`Replaced icon and splash with placeholders (${names.initials}).`);
} catch {
  console.warn('! Could not render placeholder icons (needs macOS with Xcode). Replace assets/images/* yourself: the starter artwork must not ship.');
}

console.log(`
Manual steps for ${names.name}:
  1. RevenueCat: new project, entitlement "pro", placements, offerings, paywalls; set the public SDK keys.
  2. App Store Connect: create the app with bundle id ${names.bundle} (and the .dev / .preview variants for testing), subscriptions, every store locale.
  3. EAS: \`eas init\` and put the project id into src/config/app.ts (easProjectId); set the EAS environment variables.
  4. Real icons and splash (assets/images), real screenshots (pnpm screenshots), brand colors in src/config/app.ts and src/theme/tokens.ts
     (App Store guideline 4.3: the app must look like its own app).
  5. Legal: business info and legalBase in src/config/app.ts, review legal/ and remove the TEMPLATE marker lines, pnpm legal:build, deploy legal-site/.
  6. Translations of the app name per language (app.displayName, store/<language>/listing.json) and the store texts.
  7. Supabase project in an EU region if features.auth is on (supabase/README.md), Apple provider client IDs for every bundle id variant.
  8. docs/DECISIONS.md describes the starter itself: reset it for your app.
  9. pnpm install, pnpm check, pnpm e2e:build:ios, pnpm e2e:gate.`);
