---
name: add-language
description: Adds a shipped language to the app (locale file, store metadata, legal pages, config entry). Use when asked to add, ship or translate the app into a new language.
---

Follow `docs/TRANSLATION.md`, "Adding a language", step by step. Do not skip steps 4 to 6: legal pages, the Supabase language lists (only with `features.auth` or `features.remotePush`) and the demo items.

- Translate every string. `pnpm i18n:check` fails on untranslated English, missing plural categories and changed variables.
- Use the glossary template in `docs/TRANSLATION.md` if the app has one filled in.
- Keep the `TEMPLATE, review before publishing` line on new legal pages.

Verify with `pnpm check`, then `pnpm e2e:build:ios` and `pnpm e2e:smoke` (it picks up the new language from the config). Report which texts still need a native speaker.
