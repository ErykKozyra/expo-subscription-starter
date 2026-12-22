import fs from 'node:fs';
import path from 'node:path';

import { features, languageCodes, languages } from '../app';
import { findConfigProblems, validateConfig } from '../validate';

const root = path.join(__dirname, '..', '..', '..');
const localeFiles = fs.readdirSync(path.join(root, 'src/locales')).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''));
const storeFolders = fs.readdirSync(path.join(root, 'store'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

describe('validateConfig', () => {
  it('accepts the shipped config, with a locale file and store folder per language', () => {
    expect(() => validateConfig({ localeFiles, storeFolders })).not.toThrow();
  });

  it('rejects remote push without auth', () => {
    const problems = findConfigProblems({ features: { ...features, remotePush: true, auth: false }, localeFiles: languageCodes });
    expect(problems).toContain('features.remotePush requires features.auth.');
  });

  it('accepts remote push with auth', () => {
    expect(findConfigProblems({ features: { ...features, remotePush: true, auth: true }, localeFiles: languageCodes })).toEqual([]);
  });

  it('rejects a trial reminder without local notifications', () => {
    const problems = findConfigProblems({ features: { ...features, trialReminder: true, localNotifications: false }, localeFiles: languageCodes });
    expect(problems.join()).toMatch(/trialReminder requires features.localNotifications/);
  });

  it('rejects an unknown paywall mode and consent mode', () => {
    const problems = findConfigProblems({ features: { ...features, paywallMode: 'maybe' as never }, consentMode: 'always', localeFiles: languageCodes });
    expect(problems.join()).toMatch(/paywallMode/);
    expect(problems.join()).toMatch(/consentMode/);
  });

  it('wants a permission text in every shipped language', () => {
    const all = Object.fromEntries(languageCodes.map((code) => [code, `text ${code}`]));
    expect(findConfigProblems({ permissionTexts: { NSCameraUsageDescription: { default: 'x', ...all } }, localeFiles })).toEqual([]);
    expect(findConfigProblems({ permissionTexts: { NSCameraUsageDescription: { ...all, default: 'x', de: '' } }, localeFiles })).toEqual(['permissionTexts.NSCameraUsageDescription has no text for de.']);
    expect(findConfigProblems({ permissionTexts: { Camera: { default: 'x', ...all } }, localeFiles }).join()).toMatch(/not an Info.plist usage description key/);
  });

  it('rejects a language without a translation file or store folder', () => {
    const langs = { ...languages, sv: { storeLocales: ['sv'], nativeName: 'Svenska' } };
    const problems = findConfigProblems({ languages: langs, localeFiles, storeFolders });
    expect(problems).toContain('language sv has no translation file src/locales/sv.json.');
    expect(problems).toContain('language sv has no store metadata folder store/sv/.');
  });

  it('rejects a locale file or store folder without a config entry', () => {
    const problems = findConfigProblems({ localeFiles: [...languageCodes, 'sv'], storeFolders: [...languageCodes, 'sv'] });
    expect(problems).toContain('src/locales/sv.json has no entry in languages.');
    expect(problems).toContain('store/sv/ has no entry in languages.');
  });

  it('rejects a store locale listed under two languages', () => {
    const langs = { ...languages, de: { storeLocales: ['de-DE', 'en-US'], nativeName: 'Deutsch' } };
    expect(findConfigProblems({ languages: langs, localeFiles }).join()).toMatch(/en-US is listed under both/);
  });
});
