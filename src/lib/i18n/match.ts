import { languageCodes, sourceLanguage, type Language } from '@/config/app';

/** Picks the best app language for the device's preferred locale tags (e.g. ["pt-PT", "en-US"]). */
export function matchLanguage(tags: readonly string[], available: readonly string[] = languageCodes): Language {
  for (const tag of tags) {
    const exact = available.find((code) => code.toLowerCase() === tag.toLowerCase());
    if (exact) return exact as Language;
    const lang = tag.split('-')[0].toLowerCase();
    const byLanguage = available.find((code) => code.split('-')[0].toLowerCase() === lang);
    if (byLanguage) return byLanguage as Language;
  }
  return sourceLanguage;
}
