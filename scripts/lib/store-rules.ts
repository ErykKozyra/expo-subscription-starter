// Store metadata rules. Pure functions over plain data, tested in scripts/__tests__/store.test.ts.
export type Listing = {
  name: string;
  subtitle: string;
  description: string;
  promotionalText: string;
  releaseNotes: Record<string, string>;
  overrides?: Record<string, { name?: string; subtitle?: string }>;
  reviewNotes?: string;
  ageRating?: Record<string, unknown>;
};
export type Keywords = Record<string, string>;

export type LanguageStore = {
  language: string;
  storeLocales: readonly string[];
  listing?: Listing;
  keywords?: Keywords;
  /** Display name the app uses in this language (config). */
  appName: string;
  termsUrl: string;
  privacyUrl: string;
};

export const LIMITS = { name: 30, subtitle: 30, keywordBytes: 100, promo: 170, description: 4000 } as const;

/**
 * Apple indexes keywords per storefront, and only the US one reads en-US: the UK reads en-GB, Canada en-CA and fr-CA. So
 * each list needs the core keywords itself. Only Australia and New Zealand read two lists of one language, where a repeat
 * is wasted. https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations/
 */
const SHARED_STOREFRONT = ['en-GB', 'en-AU'];

export const utf8Bytes = (s: string) => new TextEncoder().encode(s).length;
const tokens = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const nameWords = (name: string) => tokens(name).filter((w) => w.length >= 3);
/** Apple indexes the app name anyway, so a keyword with one of its words (or a word that starts with one) is wasted. */
export const repeatsName = (keyword: string, name: string) => nameWords(name).some((w) => tokens(keyword).some((t) => t.startsWith(w)));

export function findStoreProblems(stores: LanguageStore[], version: string): string[] {
  const problems: string[] = [];
  for (const s of stores) {
    const at = `store/${s.language}`;
    const { listing, keywords } = s;
    if (!listing) problems.push(`${at}/listing.json is missing.`);
    if (!keywords) problems.push(`${at}/keywords.json is missing.`);

    if (listing) {
      if (listing.name !== s.appName) problems.push(`${at}/listing.json: name "${listing.name}" differs from the app display name "${s.appName}".`);
      const texts: [string, string][] = [['name', listing.name], ['subtitle', listing.subtitle]];
      for (const [locale, o] of Object.entries(listing.overrides ?? {})) {
        if (!s.storeLocales.includes(locale)) problems.push(`${at}/listing.json: override for ${locale}, which is not a store locale of ${s.language}.`);
        if (o.name !== undefined) texts.push([`${locale} name`, o.name]);
        if (o.subtitle !== undefined) texts.push([`${locale} subtitle`, o.subtitle]);
      }
      for (const [field, text] of texts) {
        if (!text) problems.push(`${at}/listing.json: ${field} is empty.`);
        else if ([...text].length > LIMITS.name) problems.push(`${at}/listing.json: ${field} has ${[...text].length} characters, the limit is ${LIMITS.name}.`);
      }
      if (!listing.promotionalText) problems.push(`${at}/listing.json: promotionalText is empty.`);
      else if ([...listing.promotionalText].length > LIMITS.promo) problems.push(`${at}/listing.json: promotionalText has ${[...listing.promotionalText].length} characters, the limit is ${LIMITS.promo}.`);
      if (!listing.description) problems.push(`${at}/listing.json: description is empty.`);
      else {
        if ([...listing.description].length > LIMITS.description) problems.push(`${at}/listing.json: description is longer than ${LIMITS.description} characters.`);
        const tail = listing.description.split('\n').map((l) => l.trim()).filter(Boolean).slice(-2).join('\n');
        if (!tail.includes(s.termsUrl)) problems.push(`${at}/listing.json: the Terms of Use link (${s.termsUrl}) must be at the end of the description.`);
        if (!tail.includes(s.privacyUrl)) problems.push(`${at}/listing.json: the Privacy Policy link (${s.privacyUrl}) must be at the end of the description.`);
      }
      if (!listing.releaseNotes?.[version]) problems.push(`${at}/listing.json: releaseNotes has no entry for version ${version}.`);
    }

    if (keywords) {
      for (const locale of s.storeLocales) {
        const value = keywords[locale];
        if (value === undefined) problems.push(`${at}/keywords.json: no keywords for store locale ${locale}.`);
        else if (!value) problems.push(`${at}/keywords.json: ${locale} keywords are empty.`);
      }
      for (const locale of Object.keys(keywords)) {
        if (!s.storeLocales.includes(locale)) problems.push(`${at}/keywords.json: ${locale} is not a store locale of ${s.language}.`);
      }
      const owner = new Map<string, string>();
      for (const locale of s.storeLocales) {
        const value = keywords[locale];
        if (!value) continue;
        if (utf8Bytes(value) > LIMITS.keywordBytes) problems.push(`${at}/keywords.json: ${locale} is ${utf8Bytes(value)} bytes, the limit is ${LIMITS.keywordBytes}.`);
        if (/,\s|\s,/.test(value) || value !== value.trim()) problems.push(`${at}/keywords.json: ${locale} has whitespace next to a comma or at the ends.`);
        const names = `${s.appName} ${listing?.overrides?.[locale]?.name ?? ''}`;
        for (const keyword of value.split(',')) {
          const k = keyword.toLowerCase();
          if (!k) problems.push(`${at}/keywords.json: ${locale} has an empty keyword.`);
          if (repeatsName(keyword, names)) problems.push(`${at}/keywords.json: ${locale} keyword "${keyword}" repeats the app name, which is indexed anyway.`);
          const slot = `${SHARED_STOREFRONT.includes(locale) ? 'AU' : locale} ${k}`;
          const other = owner.get(slot);
          if (other === locale) problems.push(`${at}/keywords.json: ${locale} has the keyword "${keyword}" twice.`);
          else if (other) problems.push(`${at}/keywords.json: keyword "${keyword}" is in both ${other} and ${locale}, which the same storefront reads.`);
          else owner.set(slot, locale);
        }
      }
    }
  }
  return problems;
}
