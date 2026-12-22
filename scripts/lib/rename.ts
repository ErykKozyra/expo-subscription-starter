// Pure helpers of `pnpm app:rename`, tested in scripts/__tests__/rename.test.ts.
import { LIMITS, repeatsName, type Keywords } from './store-rules';

export const OLD = { name: 'Project Starter', slug: 'project-starter', scheme: 'projectstarter', bundle: 'com.example.projectstarter' } as const;

export type Names = { name: string; slug: string; scheme: string; bundle: string; initials: string };

const words = (name: string) => name.normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu, '').split(/[\s-]+/).filter(Boolean);
/** Letters that Unicode does not decompose into a basic letter plus an accent. Without this "Łódź" would become "odz". */
const LETTERS: Record<string, string> = { ł: 'l', ß: 'ss', ø: 'o', đ: 'd', æ: 'ae', œ: 'oe' };
const ascii = (s: string) =>
  s.replace(/[łßøđæœ]/giu, (c) => (c === c.toLowerCase() ? LETTERS[c] : LETTERS[c.toLowerCase()].toUpperCase())).replace(/[^\x00-\x7F]/g, '');

export function deriveNames(name: string, bundle: string): Names {
  const trimmed = name.trim();
  if (!trimmed) throw new Error('--name must not be empty.');
  if ([...trimmed].length > LIMITS.name) throw new Error(`--name has ${[...trimmed].length} characters, the App Store takes at most ${LIMITS.name}.`);
  if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/i.test(bundle)) throw new Error(`--bundle "${bundle}" must look like com.company.app (letters and digits, at least 3 parts).`);
  const parts = words(trimmed).map(ascii).filter(Boolean);
  if (!parts.length) throw new Error('--name needs at least one letter or digit in the basic Latin alphabet.');
  const joined = parts.join('').toLowerCase();
  return {
    name: trimmed,
    slug: parts.join('-').toLowerCase(),
    scheme: /^\d/.test(joined) ? `app${joined}` : joined, // a URL scheme must start with a letter
    bundle,
    initials: parts.slice(0, 2).map((p) => p[0].toUpperCase()).join(''),
  };
}

const jsString = (s: string) => s.replace(/[\\'"`$]/g, '\\$&'); // valid inside '...', "..." and `...`
const jsonString = (s: string) => JSON.stringify(s).slice(1, -1);
const html = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
/** How the app name is written in each file type. Other files get it as it is; slug, scheme and bundle id never need escaping. */
const ESCAPE: Record<string, (s: string) => string> = { '.ts': jsString, '.tsx': jsString, '.js': jsString, '.json': jsonString, '.html': html };

/** Longest and most specific first, so the bundle id is replaced before the bare scheme inside it. */
export function renameText(text: string, n: Names, extension: string): string {
  return text
    .split(OLD.bundle).join(n.bundle)
    .split(OLD.name).join((ESCAPE[extension] ?? String)(n.name))
    .split(OLD.slug).join(n.slug)
    .split(OLD.scheme).join(n.scheme);
}

/** Keyword lists without the words of the new app name: `pnpm store:check` rejects them, and Apple indexes the name anyway. */
export function dropNameKeywords(lists: Keywords, name: string): Keywords {
  return Object.fromEntries(Object.entries(lists).map(([locale, list]) => [locale, list.split(',').filter((k) => !repeatsName(k, name)).join(',')]));
}

/** What belongs to the starter project, not to an app made from it. Relative to the repo root. */
export const STARTER_ONLY = [
  'site',
  'scripts/build-site.mjs',
  '.github/workflows/pages.yml',
  '.github/ISSUE_TEMPLATE',
  'docs/media',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CHANGELOG.md',
];

const REPO = 'https://github.com/ErykKozyra/expo-subscription-starter';

/** Takes the mentions of the files above out of the files that stay, and says what the repo is now. */
export const STARTER_MENTIONS: { file: string; from: RegExp; to: (starterVersion: string) => string }[] = [
  { file: '.gitignore', from: /\n# website build output\nsite\/dist\/\n/, to: () => '' },
  { file: 'THIRD_PARTY_NOTICES.md', from: /## Website fonts\n[\s\S]*?(?=## MIT License text)/, to: () => '' },
  {
    file: 'THIRD_PARTY_NOTICES.md',
    from: /This repository is released under the MIT License \(see \[LICENSE\]\(LICENSE\)\)\. A few files in it/,
    to: () => `This app was built from [expo-subscription-starter](${REPO}), which is released under the MIT License (see [LICENSE](LICENSE)). A few files of the starter`,
  },
  { file: 'AGENTS.md', from: /This repo is a starter for subscription apps\./, to: (version) => `This app was built from expo-subscription-starter ${version}.` },
];

export const appReadme = (n: Names, starterVersion: string) => `# ${n.name}

Built from [expo-subscription-starter](${REPO}) ${starterVersion}. Fixes made there later are listed in its [CHANGELOG](${REPO}/blob/main/CHANGELOG.md).

## Commands

Needs a Mac with Xcode, Node 24.8 or newer and pnpm 12.

\`\`\`bash
pnpm install
pnpm ios            # development build in the simulator
pnpm check          # types, lint, unit tests, translations, store metadata, privacy manifest, Expo config
pnpm e2e:build:ios  # simulator build for the E2E tests
pnpm e2e:gate       # E2E tests in English, German and Polish
\`\`\`

## Documentation

- [docs/SETUP.md](docs/SETUP.md): the steps that need your accounts, in order
- [docs/PAYWALL-CHECKLIST.md](docs/PAYWALL-CHECKLIST.md), [docs/PRIVACY-LABELS.md](docs/PRIVACY-LABELS.md) and [docs/APP-REVIEW.md](docs/APP-REVIEW.md): before a submission
- [docs/LEGAL.md](docs/LEGAL.md): the legal pages
- [docs/TRANSLATION.md](docs/TRANSLATION.md): languages
- [docs/UPGRADING.md](docs/UPGRADING.md): Expo SDK upgrades
- [docs/DECISIONS.md](docs/DECISIONS.md): why things are the way they are
- [AGENTS.md](AGENTS.md): conventions, also for coding agents

[LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) are the notices of the starter's code.
`;

export const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.json', '.md', '.html', '.toml', '.sql', '.yml', '.yaml', '.swift', '.txt', '.css']);
export const SKIP_DIRS = new Set(['node_modules', '.git', 'ios', 'android', 'build', '.e2e', 'legal-site', '.expo', 'dist', 'screenshots']);
/** History of the starter itself: not part of a cloned app. */
export const SKIP_FILES = new Set(['docs/DECISIONS.md', 'docs/UPGRADING.md', 'pnpm-lock.yaml', 'scripts/lib/rename.ts', 'scripts/__tests__/rename.test.ts']);
