// Pure helpers shared by scripts/check-i18n.ts and the debug screen. No react-native imports.

export type Json = { [key: string]: string | Json };

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

export function flatten(obj: Json, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else Object.assign(out, flatten(v, key));
  }
  return out;
}

export function pluralBase(key: string): string {
  return key.replace(PLURAL_SUFFIX, '');
}

export function pluralCategories(language: string): string[] {
  return new Intl.PluralRules(language).resolvedOptions().pluralCategories as string[];
}

export function variables(value: string): string[] {
  return [...value.matchAll(/\{\{\s*-?\s*([\w.]+)[^}]*\}\}/g)].map((m) => m[1]).sort();
}

/**
 * Strings that may stay identical to English: brand names, and words that are the same
 * in a given language. "key" applies to every language, "lang:key" to one language.
 */
export const IDENTICAL_ALLOWLIST = new Set([
  'home.title',
  'home.badgePro',
  'settings.subscription.pro',
  'common.ok',
  'settings.debug',
  'settings.support.version',
  'de:legal.name',
  'de:settings.preferences.system',
  'fr:legal.documents',
  'it:account.emailLabel',
  'it:legal.email',
  'it:settings.account.section',
  'it:settings.privacy.section',
  'nl:paywall.billed',
  'nl:paywall.periodUnit.week',
  'nl:settings.account.section',
  'nl:settings.privacy.section',
  'nl:settings.support.mailSubject',
]);

const allowedIdentical = (language: string, key: string) =>
  IDENTICAL_ALLOWLIST.has(key) || IDENTICAL_ALLOWLIST.has(`${language}:${key}`);

export type LocaleProblem = { key: string; problem: string };

export function findLocaleProblems(source: Json, target: Json, language: string, sourceLanguage = 'en'): LocaleProblem[] {
  const src = flatten(source);
  const tgt = flatten(target);
  const problems: LocaleProblem[] = [];
  const srcBases = new Map<string, string[]>();
  for (const key of Object.keys(src)) {
    const base = pluralBase(key);
    srcBases.set(base, [...(srcBases.get(base) ?? []), key]);
  }
  const tgtBases = new Set(Object.keys(tgt).map(pluralBase));
  const categories = pluralCategories(language);

  for (const [base, keys] of srcBases) {
    const isPlural = keys.some((k) => PLURAL_SUFFIX.test(k));
    if (!tgtBases.has(base)) {
      problems.push({ key: base, problem: 'missing' });
      continue;
    }
    if (isPlural) {
      for (const cat of categories) {
        if (!(`${base}_${cat}` in tgt)) problems.push({ key: `${base}_${cat}`, problem: `missing plural category "${cat}"` });
      }
    }
    const srcVars = [...new Set(keys.flatMap((k) => variables(src[k])))].join(',');
    const tgtKeys = Object.keys(tgt).filter((k) => pluralBase(k) === base);
    for (const k of tgtKeys) {
      const tv = [...new Set(variables(tgt[k]))].join(',');
      // Plural forms may omit {{count}} (e.g. "one day"), so only check the other variables.
      const strip = (v: string) => v.split(',').filter((x) => x && x !== 'count').join(',');
      if (strip(tv) !== strip(srcVars)) problems.push({ key: k, problem: `variables {${tv}} differ from source {${srcVars}}` });
    }
    if (language !== sourceLanguage && !isPlural && !allowedIdentical(language, base) && tgt[base] === src[base]) {
      problems.push({ key: base, problem: 'identical to source, not translated' });
    }
  }
  for (const key of Object.keys(tgt)) {
    const base = pluralBase(key);
    if (!srcBases.has(base)) problems.push({ key, problem: 'extra key not in source' });
    else if (PLURAL_SUFFIX.test(key) && !categories.includes(key.match(PLURAL_SUFFIX)![1])) {
      problems.push({ key, problem: 'plural category not used by this language' });
    }
  }
  return problems;
}

/** Keys of the source that the target lacks entirely, for the debug screen. */
export function countMissingKeys(source: Json, target: Json, language: string): number {
  return findLocaleProblems(source, target, language).filter((p) => p.problem.startsWith('missing')).length;
}
