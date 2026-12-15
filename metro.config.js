// One Metro config: Sentry (source maps, debug ids) -> Drizzle .sql migrations -> NativeWind,
// plus generated Intl locale data for the languages in src/config/app.ts.
require('tsx/cjs');
const fs = require('node:fs');
const path = require('node:path');
const { getSentryExpoConfig } = require('@sentry/react-native/metro');
const { withNativeWind } = require('nativewind/metro');

const { languageCodes } = require('./src/config/app');

const config = getSentryExpoConfig(__dirname);
config.resolver.sourceExts.push('sql');

// Hermes lacks Intl.PluralRules and Intl.RelativeTimeFormat. The FormatJS polyfills need CLDR
// data per language; this writes `virtual:intl-locale-data/<api>` modules that load only the
// shipped languages, so adding a language needs no code change.
// Written when Metro starts, into a watched, gitignored folder (Expo blocklists .expo/).
const generatedDir = path.join(__dirname, 'src', 'lib', 'i18n', 'generated');
function localeDataModule(api) {
  const dir = path.join(__dirname, "node_modules", "@formatjs", `intl-${api}`);
  const files = languageCodes.map((code) => {
    const candidates = [code, code.split('-')[0]];
    const found = candidates.find((c) => fs.existsSync(path.join(dir, 'locale-data', `${c}.js`)));
    if (!found) throw new Error(`No @formatjs/intl-${api} locale data for "${code}".`);
    return found;
  });
  const file = path.join(generatedDir, `${api}.js`);
  const source = [...new Set(files)].map((f) => `require('@formatjs/intl-${api}/locale-data/${f}.js');`).join('\n') + '\n';
  fs.mkdirSync(generatedDir, { recursive: true });
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== source) fs.writeFileSync(file, source);
  return file;
}

const localeData = { pluralrules: localeDataModule('pluralrules'), relativetimeformat: localeDataModule('relativetimeformat') };

const upstreamResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const match = /^virtual:intl-locale-data\/(pluralrules|relativetimeformat)$/.exec(moduleName);
  if (match) return { type: 'sourceFile', filePath: localeData[match[1]] };
  return (upstreamResolve ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './global.css', inlineRem: 16 });
