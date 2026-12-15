// Pseudo-locale (dev only): brackets plus 40 percent padding reveal truncation and hardcoded text.
const ACCENTS: Record<string, string> = {
  a: 'à', b: 'ƀ', c: 'ç', d: 'ď', e: 'é', f: 'ƒ', g: 'ĝ', h: 'ĥ', i: 'î', j: 'ĵ', k: 'ķ', l: 'ľ', m: 'ɱ',
  n: 'ñ', o: 'ö', p: 'þ', r: 'ŕ', s: 'š', t: 'ţ', u: 'ü', w: 'ŵ', y: 'ý', z: 'ž',
  A: 'Å', C: 'Ç', D: 'Ð', E: 'É', G: 'Ĝ', I: 'Î', L: 'Ľ', N: 'Ñ', O: 'Ö', S: 'Š', U: 'Ü', Y: 'Ý', Z: 'Ž',
};

export function pseudoize(value: string): string {
  const accented = value.replace(/[A-Za-z]/g, (c) => ACCENTS[c] ?? c);
  const padding = '~'.repeat(Math.ceil(value.length * 0.4));
  return `[${accented}${padding}]`;
}

export const pseudoPostProcessor = {
  type: 'postProcessor' as const,
  name: 'pseudo',
  process: (value: string) => pseudoize(value),
};
