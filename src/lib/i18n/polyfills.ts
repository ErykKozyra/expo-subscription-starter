// Intl polyfills for Hermes, loaded before i18next. Checked on iOS 27 / RN 0.88 Hermes:
// DateTimeFormat and NumberFormat are native; PluralRules and RelativeTimeFormat are missing.
// polyfill-force skips FormatJS's slow capability detection (recommended for React Native),
// guarded by a cheap typeof check so native implementations win where they exist.
/* eslint-disable @typescript-eslint/no-require-imports */
if (typeof Intl.getCanonicalLocales !== 'function') require('@formatjs/intl-getcanonicallocales/polyfill-force.js');
if (typeof Intl.Locale !== 'function') require('@formatjs/intl-locale/polyfill-force.js');
if (typeof Intl.PluralRules !== 'function') {
  require('@formatjs/intl-pluralrules/polyfill-force.js');
  require('virtual:intl-locale-data/pluralrules');
}
if (typeof Intl.RelativeTimeFormat !== 'function') {
  require('@formatjs/intl-relativetimeformat/polyfill-force.js');
  require('virtual:intl-locale-data/relativetimeformat');
}
