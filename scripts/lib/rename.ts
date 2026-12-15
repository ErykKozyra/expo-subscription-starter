// Pure helpers of `pnpm app:rename`, tested in scripts/__tests__/rename.test.ts.
export const OLD = { name: 'Project Starter', slug: 'project-starter', scheme: 'projectstarter', pascal: 'ProjectStarter', bundle: 'com.example.projectstarter' } as const;

export type Names = { name: string; slug: string; scheme: string; pascal: string; bundle: string; initials: string };

const words = (name: string) => name.normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu, '').split(/[\s-]+/).filter(Boolean);
const ascii = (s: string) => s.normalize('NFKD').replace(/[^\x00-\x7F]/g, '');

export function deriveNames(name: string, bundle: string): Names {
  const trimmed = name.trim();
  if (!trimmed) throw new Error('--name must not be empty.');
  if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/i.test(bundle)) throw new Error(`--bundle "${bundle}" must look like com.company.app (letters and digits, at least 3 parts).`);
  const parts = words(trimmed).map(ascii).filter(Boolean);
  if (!parts.length) throw new Error('--name needs at least one letter or digit in the basic Latin alphabet.');
  return {
    name: trimmed,
    slug: parts.join('-').toLowerCase(),
    scheme: parts.join('').toLowerCase(),
    pascal: parts.map((p) => p[0].toUpperCase() + p.slice(1)).join(''),
    bundle,
    initials: parts.slice(0, 2).map((p) => p[0].toUpperCase()).join(''),
  };
}

/** Longest and most specific first, so the bundle id is replaced before the bare scheme inside it. */
export function renameText(text: string, n: Names): string {
  return text
    .split(OLD.bundle).join(n.bundle)
    .split(OLD.name).join(n.name)
    .split(OLD.slug).join(n.slug)
    .split(OLD.pascal).join(n.pascal)
    .split(OLD.scheme).join(n.scheme);
}

export const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.json', '.md', '.html', '.toml', '.sql', '.yml', '.yaml', '.swift', '.txt', '.css']);
export const SKIP_DIRS = new Set(['node_modules', '.git', 'ios', 'android', 'build', '.e2e', 'legal-site', '.expo', 'dist', 'screenshots']);
/** History of the starter itself: not part of a cloned app. */
export const SKIP_FILES = new Set(['docs/DECISIONS.md', 'docs/UPGRADING.md', 'pnpm-lock.yaml', 'scripts/lib/rename.ts', 'scripts/__tests__/rename.test.ts']);
