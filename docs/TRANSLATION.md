# Translation

Shipped languages live in `languages` in `src/config/app.ts`. Each one needs `src/locales/<code>.json` and `store/<code>/`; `app.config.ts` refuses to load if either is missing, and `pnpm i18n:check` reports missing or extra keys, plural categories and placeholders.

## Adding a language

1. Add the entry to `languages` (store locales and native name).
2. Copy `src/locales/en.json` to `src/locales/<code>.json` and translate it. Plural keys need every category `Intl.PluralRules` reports for the language.
3. Add `store/<code>/` with `listing.json` and `keywords.json` (one list per store locale; every list carries the core keywords, because a country reads its own list and not en-US; only en-GB and en-AU may not repeat each other, because Australia and New Zealand read both). `pnpm store:check` enforces the rules; run `pnpm store:build` afterwards.
4. Add `legal/<code>/` with the four pages (privacy, business-info, account-deletion, support) translated. A page missing in a language falls back to the English file in `pnpm legal:build`, with a warning. Keep the `TEMPLATE, review before publishing` first line until the text is reviewed.
5. With `features.auth` or `features.remotePush` on, also update the three files outside `src/` that list the languages (a unit test, `scripts/__tests__/languages-sync.test.ts`, fails until they match): the two `language in (...)` CHECK constraints in `supabase/migrations/*_auth_module.sql`, the `TEXT` table in `supabase/functions/send-push/index.ts` and a branch in `supabase/templates/otp.html`. The database change is a new migration for a project that already exists.
6. Translate the demo items (`demo.item1` to `demo.item5`) and the app name per language if it differs (`app.displayName`).
7. Run `pnpm check`. Intl locale data and iOS display names are generated from the config. `pnpm e2e:smoke` picks the new language up by itself.

## Glossary template

Terms that must be translated the same way everywhere in an app (UI, paywall, store listing, legal pages). Copy this table into the app's own docs, fill it in per language and check new strings against it. Write the source term once, then one column per shipped language.

| Term (en) | Meaning in this app | de | fr | es | it | pt-BR | nl | pl |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| (app name) | Brand name: keep or translate? | | | | | | | |
| (core object, e.g. "note") | What the user creates | | | | | | | |
| (core action, e.g. "archive") | Verb on the main screen | | | | | | | |
| Pro | Name of the paid tier | | | | | | | |
| Free trial | Trial wording used on the paywall | | | | | | | |
| Restore purchases | Fixed by Apple's wording where one exists | | | | | | | |
| Cloud backup | Only with `features.auth` | | | | | | | |

Rules of thumb: use Apple's own terms for system features (Sign in with Apple, Apple Account, App Store), never translate a price or a currency, and keep the formal or informal address (du/Sie, tu/vous) the same in every string.

## Second wave

Candidates once the starter's first set is stable:

- Japanese (ja): add only with a native-speaker review of the app strings, paywall and store listing.
