// Config validation shared by app.config.ts (every prebuild, start and build) and unit tests.
// Plain TypeScript, no react-native imports.
import { app, features, languages, sourceLanguage, type Features } from './app';

type LanguageMap = Record<string, { storeLocales: readonly string[]; nativeName: string }>;

export type ValidateInput = {
  features?: Features | Record<string, unknown>;
  languages?: LanguageMap;
  consentMode?: string;
  permissionTexts?: Record<string, Record<string, string>>;
  /** Language codes that have a translation file (src/locales/<code>.json). */
  localeFiles: readonly string[];
  /** Language codes that have a store metadata folder (store/<code>/). Skipped when undefined (in the app). */
  storeFolders?: readonly string[];
};

export class ConfigError extends Error {
  constructor(public problems: string[]) {
    super(`Invalid app config:\n- ${problems.join('\n- ')}`);
    this.name = 'ConfigError';
  }
}

export function findConfigProblems(input: ValidateInput): string[] {
  const f = (input.features ?? features) as Features;
  const langs: LanguageMap = input.languages ?? languages;
  const consentMode = input.consentMode ?? app.privacy.consentMode;
  const problems: string[] = [];

  if (!['hard', 'soft', 'feature', 'off'].includes(f.paywallMode)) problems.push(`features.paywallMode "${f.paywallMode}" must be hard, soft, feature or off.`);
  if (!['code', 'revenuecat'].includes(f.paywallUi)) problems.push(`features.paywallUi "${f.paywallUi}" must be code or revenuecat.`);
  if (f.remotePush && !f.auth) problems.push('features.remotePush requires features.auth.');
  if (f.trialReminder && !f.localNotifications) problems.push('features.trialReminder requires features.localNotifications.');
  if (f.trialReminder && f.paywallMode === 'off') problems.push('features.trialReminder needs a paywall (paywallMode is off).');
  if (!['none', 'optOut', 'optIn'].includes(consentMode)) problems.push(`privacy.consentMode "${consentMode}" must be none, optOut or optIn.`);

  const codes = Object.keys(langs);
  if (!codes.includes(sourceLanguage)) problems.push(`languages must include the source language "${sourceLanguage}".`);

  // The source language may use `default`; every other language needs its own text, or iOS shows English to those users.
  for (const [key, texts] of Object.entries(input.permissionTexts ?? app.permissionTexts)) {
    if (!/^NS\w+UsageDescription$/.test(key)) problems.push(`permissionTexts.${key} is not an Info.plist usage description key.`);
    for (const code of codes) if (!(texts[code] ?? (code === sourceLanguage ? texts.default : ''))) problems.push(`permissionTexts.${key} has no text for ${code}.`);
  }

  const seenStoreLocales = new Map<string, string>();
  for (const code of codes) {
    const entry = langs[code];
    if (!entry.nativeName) problems.push(`languages.${code}.nativeName is empty.`);
    if (!entry.storeLocales.length) problems.push(`languages.${code}.storeLocales is empty.`);
    for (const locale of entry.storeLocales) {
      const owner = seenStoreLocales.get(locale);
      if (owner) problems.push(`store locale ${locale} is listed under both ${owner} and ${code}.`);
      seenStoreLocales.set(locale, code);
    }
    if (!input.localeFiles.includes(code)) problems.push(`language ${code} has no translation file src/locales/${code}.json.`);
    if (input.storeFolders && !input.storeFolders.includes(code)) problems.push(`language ${code} has no store metadata folder store/${code}/.`);
  }
  for (const file of input.localeFiles) {
    if (!codes.includes(file)) problems.push(`src/locales/${file}.json has no entry in languages.`);
  }
  if (input.storeFolders) {
    for (const folder of input.storeFolders) {
      // store/screenshots/ holds generated images, not a language.
      if (folder !== 'screenshots' && !codes.includes(folder)) problems.push(`store/${folder}/ has no entry in languages.`);
    }
  }
  return problems;
}

export function validateConfig(input: ValidateInput): void {
  const problems = findConfigProblems(input);
  if (problems.length) throw new ConfigError(problems);
}
