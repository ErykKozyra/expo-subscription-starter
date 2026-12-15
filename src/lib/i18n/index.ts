import './polyfills';

import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { languageCodes, sourceLanguage, type Language } from '@/config/app';
import { resources } from '@/locales/resources';

import { matchLanguage } from './match';
import { pseudoPostProcessor } from './pseudo';

export const i18n = createInstance();

export function deviceLanguage(): Language {
  return matchLanguage(getLocales().map((l) => l.languageTag));
}

export function resolveLanguage(preference: Language | 'system'): Language {
  return preference === 'system' ? deviceLanguage() : preference;
}

export function initI18n(preference: Language | 'system', pseudo = false) {
  if (i18n.isInitialized) return i18n;
  i18n
    .use(initReactI18next)
    .use(pseudoPostProcessor)
    .init({
      resources: Object.fromEntries(
        languageCodes.filter((code) => resources[code]).map((code) => [code, { translation: resources[code] }]),
      ),
      lng: resolveLanguage(preference),
      fallbackLng: sourceLanguage,
      supportedLngs: languageCodes,
      interpolation: { escapeValue: false },
      postProcess: __DEV__ && pseudo ? ['pseudo'] : false,
      initAsync: false,
    });
  return i18n;
}

export async function setLanguage(preference: Language | 'system') {
  await i18n.changeLanguage(resolveLanguage(preference));
}

export function setPseudoLocale(enabled: boolean) {
  if (!__DEV__) return;
  i18n.options.postProcess = enabled ? ['pseudo'] : false;
  // Re-emit so mounted components re-render with the new post-processing.
  void i18n.changeLanguage(i18n.language);
}

export function currentLanguage(): Language {
  return (i18n.language as Language) ?? sourceLanguage;
}

/** BCP 47 tag for Intl: the app language plus the device region when it fits ("de" + AT = "de-AT"). */
export function formattingLocale(): string {
  const language = currentLanguage();
  if (language.includes('-')) return language;
  const region = getLocales()[0]?.regionCode;
  return region ? `${language}-${region}` : language;
}

