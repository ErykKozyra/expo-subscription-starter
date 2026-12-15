import { createInstance } from 'i18next';

import { resources } from '@/locales/resources';

import { findLocaleProblems, flatten } from '../keys';
import { matchLanguage } from '../match';
import { pseudoize } from '../pseudo';

const t = async (lng: string) => {
  const instance = createInstance();
  await instance.init({ lng, fallbackLng: 'en', resources: { [lng]: { translation: resources[lng] }, en: { translation: resources.en } } });
  return (key: string, options: Record<string, unknown>) => instance.t(key as never, options) as string;
};

describe('plural forms', () => {
  it('en uses one and other', async () => {
    const tr = await t('en');
    expect(tr('duration.day', { count: 1 })).toBe('1 day');
    expect(tr('duration.day', { count: 7 })).toBe('7 days');
  });

  it('pl uses one, few and many', async () => {
    const tr = await t('pl');
    expect(tr('duration.day', { count: 1 })).toBe('1 dzień');
    expect(tr('duration.week', { count: 2 })).toBe('2 tygodnie');
    expect(tr('duration.week', { count: 5 })).toBe('5 tygodni');
    expect(tr('duration.week', { count: 22 })).toBe('22 tygodnie');
    expect(tr('duration.month', { count: 12 })).toBe('12 miesięcy');
  });
});

describe('locale files', () => {
  it.each(Object.keys(resources))('%s has no problems against en.json', (lang) => {
    expect(findLocaleProblems(resources.en, resources[lang], lang)).toEqual([]);
  });

  it('detects missing keys, extra keys, changed variables and missing plural categories', () => {
    const problems = findLocaleProblems(
      { a: 'Hello {{name}}', b: 'Bye', n_one: '{{count}} x', n_other: '{{count}} xs' },
      { a: 'Hallo {{nombre}}', c: 'Extra', n_one: '{{count}} x' },
      'pl',
    ).map((p) => `${p.key}: ${p.problem}`);
    expect(problems).toEqual(
      expect.arrayContaining([
        'b: missing',
        'c: extra key not in source',
        expect.stringMatching(/^a: variables/),
        'n_few: missing plural category "few"',
        'n_many: missing plural category "many"',
      ]),
    );
  });

  it('flags untranslated English', () => {
    expect(findLocaleProblems({ a: 'Save' }, { a: 'Save' }, 'de')).toEqual([{ key: 'a', problem: 'identical to source, not translated' }]);
  });

  it('flattens nested keys', () => {
    expect(flatten({ a: { b: 'x' } })).toEqual({ 'a.b': 'x' });
  });
});

describe('matchLanguage', () => {
  it('matches exact tags, then the language code, then falls back to en', () => {
    expect(matchLanguage(['pt-BR'])).toBe('pt-BR');
    expect(matchLanguage(['pt-PT'])).toBe('pt-BR');
    expect(matchLanguage(['de-AT'])).toBe('de');
    expect(matchLanguage(['sv-SE', 'pl-PL'])).toBe('pl');
    expect(matchLanguage(['sv-SE'])).toBe('en');
  });
});

describe('pseudo-locale', () => {
  it('wraps in brackets and lengthens by 40 percent', () => {
    const out = pseudoize('Settings');
    expect(out.startsWith('[') && out.endsWith(']')).toBe(true);
    expect(out.length).toBeGreaterThanOrEqual(Math.ceil('Settings'.length * 1.4) + 2);
  });
});
