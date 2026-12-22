import { findStoreProblems, utf8Bytes, type LanguageStore } from '../lib/store-rules';
import { buildStoreConfig } from '../lib/store-config';

const terms = 'https://terms.example/';
const privacy = 'https://example.com/app/en/privacy/';
const good = (patch: Partial<LanguageStore> = {}): LanguageStore => ({
  language: 'en',
  storeLocales: ['en-US', 'en-GB'],
  appName: 'Hair Notes',
  termsUrl: terms,
  privacyUrl: privacy,
  listing: {
    name: 'Hair Notes',
    subtitle: 'Notes for your salon',
    description: `Text.\n\nTerms of Use: ${terms}\nPrivacy Policy: ${privacy}`,
    promotionalText: 'Promo',
    releaseNotes: { '1.0.0': 'First release.' },
    overrides: { 'en-GB': { subtitle: 'Notes for your salon' } },
  },
  keywords: { 'en-US': 'salon,color,stylist', 'en-GB': 'barber,colour,coiffure' },
  ...patch,
});
const problems = (s: LanguageStore) => findStoreProblems([s], '1.0.0');

describe('findStoreProblems', () => {
  it('accepts valid metadata', () => expect(problems(good())).toEqual([]));

  it('counts keyword bytes in UTF-8, so accented letters count double', () => {
    expect(utf8Bytes('żółć')).toBe(8);
    const ascii = Array.from({ length: 10 }, (_, i) => `abcdefgh${i}`).join(','); // 99 bytes
    expect(problems(good({ keywords: { 'en-US': ascii, 'en-GB': 'x' } }))).toEqual([]);
    const accented = Array.from({ length: 10 }, (_, i) => `ąąąąąąąą${i}`).join(','); // 10 x (16+1) + 9 commas
    expect(problems(good({ keywords: { 'en-US': accented, 'en-GB': 'x' } })).join()).toMatch(/en-US is 179 bytes/);
  });

  it('rejects spaces after commas and the app name', () => {
    const p = problems(good({ keywords: { 'en-US': 'salon, color,hair notes', 'en-GB': 'salon,notes' } })).join('\n');
    expect(p).toMatch(/en-US has whitespace next to a comma/);
    expect(p).toMatch(/"hair notes" repeats the app name/);
    expect(p).toMatch(/"notes" repeats the app name/);
    // prefixes and trailing whitespace
    const q = problems(good({ keywords: { 'en-US': 'notesheet,color ', 'en-GB': 'barber' } })).join('\n');
    expect(q).toMatch(/"notesheet" repeats the app name/);
    expect(q).toMatch(/en-US has whitespace next to a comma or at the ends/);
  });

  it('lets countries repeat core keywords, but not two lists that one storefront reads', () => {
    expect(problems(good({ keywords: { 'en-US': 'salon,color', 'en-GB': 'salon,colour' } }))).toEqual([]);
    const au = good({ storeLocales: ['en-US', 'en-GB', 'en-AU'], keywords: { 'en-US': 'salon', 'en-GB': 'salon', 'en-AU': 'salon' } });
    expect(problems(au)).toEqual([expect.stringMatching(/keyword "salon" is in both en-GB and en-AU/)]);
    expect(problems(good({ keywords: { 'en-US': 'salon,salon', 'en-GB': 'barber' } }))).toEqual([expect.stringMatching(/en-US has the keyword "salon" twice/)]);
  });

  it('checks empty overrides and the last non-blank lines of the description', () => {
    const base = good().listing!;
    expect(problems(good({ listing: { ...base, overrides: { 'en-GB': { subtitle: '' } } } })).join('\n')).toMatch(/en-GB subtitle is empty/);
    expect(problems(good({ listing: { ...base, description: `Text.\n${terms}\n${privacy}\n   \n` } }))).toEqual([]);
  });

  it('enforces name, subtitle, override, promo and description limits and the legal links at the end', () => {
    const base = good().listing!;
    const p = problems(
      good({
        listing: {
          ...base,
          name: 'Hair Notes',
          subtitle: 'x'.repeat(31),
          overrides: { 'en-GB': { name: 'y'.repeat(31) } },
          promotionalText: 'p'.repeat(171),
          description: `${'d'.repeat(4001)}\n\nTerms of Use: ${terms}`,
        },
      }),
    ).join('\n');
    expect(p).toMatch(/subtitle has 31 characters/);
    expect(p).toMatch(/en-GB name has 31 characters/);
    expect(p).toMatch(/promotionalText has 171 characters/);
    expect(p).toMatch(/description is longer than 4000/);
    expect(p).toMatch(/Privacy Policy link .* must be at the end/);
    expect(p).not.toMatch(/Terms of Use link/);
  });

  it('needs release notes for the current version, a keyword list per store locale and the display name', () => {
    const base = good().listing!;
    const p = problems(good({ listing: { ...base, name: 'Other', releaseNotes: { '0.9.0': 'old' } }, keywords: { 'en-US': 'a' } })).join('\n');
    expect(p).toMatch(/no entry for version 1.0.0/);
    expect(p).toMatch(/no keywords for store locale en-GB/);
    expect(p).toMatch(/name "Other" differs from the app display name/);
    expect(problems(good({ listing: undefined, keywords: undefined })).join('\n')).toMatch(/listing.json is missing[\s\S]*keywords.json is missing/);
  });
});

describe('buildStoreConfig', () => {
  const build = (version: string, store = good()) =>
    buildStoreConfig({
      stores: [store],
      version,
      review: { firstName: 'A', lastName: 'B', email: 'a@b.c', phone: '+1' },
      sourceLanguage: 'en',
      urls: () => ({ marketing: 'https://m/', support: 'https://s/' }),
    });

  it('writes one info entry per store locale with the override and array keywords', () => {
    const config = build('1.0.0');
    expect(Object.keys(config.apple.info)).toEqual(['en-US', 'en-GB']);
    expect(config.apple.info['en-GB']).toMatchObject({ title: 'Hair Notes', keywords: ['barber', 'colour', 'coiffure'], privacyPolicyUrl: privacy });
    expect(config.apple.info['en-US']).not.toHaveProperty('releaseNotes'); // the first version takes no "What's New"
  });

  it('sends release notes for later versions', () => {
    const base = good();
    const config = build('1.1.0', { ...base, listing: { ...base.listing!, releaseNotes: { '1.1.0': 'Fixes.' } } });
    expect(config.apple.info['en-US']).toMatchObject({ releaseNotes: 'Fixes.' });
  });
});
