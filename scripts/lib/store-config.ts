// Builds store.config.json for `eas metadata:push` (EAS Metadata: App Store only, beta).
// Schema: https://docs.expo.dev/eas/metadata/schema/ (keywords are an array, promoText, title 2..30).
import type { LanguageStore } from './store-rules';

type ReviewContact = { firstName: string; lastName: string; email: string; phone: string };

export function buildStoreConfig(input: {
  stores: LanguageStore[];
  version: string;
  review: ReviewContact;
  sourceLanguage: string;
  urls: (language: string) => { marketing: string; support: string };
}) {
  const info: Record<string, unknown> = {};
  for (const s of input.stores) {
    const listing = s.listing!;
    for (const locale of s.storeLocales) {
      const override = listing.overrides?.[locale] ?? {};
      const { marketing, support } = input.urls(s.language);
      info[locale] = {
        title: override.name ?? listing.name,
        subtitle: override.subtitle ?? listing.subtitle,
        description: listing.description,
        keywords: s.keywords![locale].split(','),
        // App Store Connect takes no "What's New" for the very first version, so 1.0.0 is sent without it.
        ...(input.version === '1.0.0' ? {} : { releaseNotes: listing.releaseNotes[input.version] }),
        promoText: listing.promotionalText,
        marketingUrl: marketing,
        supportUrl: support,
        privacyPolicyUrl: s.privacyUrl,
      };
    }
  }
  const source = input.stores.find((s) => s.language === input.sourceLanguage)?.listing;
  return {
    configVersion: 0,
    apple: {
      version: input.version,
      info,
      review: { ...input.review, demoRequired: false, notes: source?.reviewNotes ?? '' },
      ...(source?.ageRating ? { advisory: source.ageRating } : {}),
    },
  };
}
