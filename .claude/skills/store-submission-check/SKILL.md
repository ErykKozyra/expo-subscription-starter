---
name: store-submission-check
description: Runs the pre-submission checks for an App Store build (paywall rules, privacy labels, store metadata, privacy manifest, legal pages) and lists what is still open. Use before a submission or when asked whether the app is ready for review.
---

This skill only checks and reports. It never submits, uploads or pushes metadata.

1. `pnpm check`. It includes `pnpm store:check` and `pnpm privacy:check`. A store check warning about placeholder business info or review contact is a blocker.
2. Go through `docs/PAYWALL-CHECKLIST.md`. Check what the code can show (`CustomPaywall.tsx`, `PaywallUnavailable.tsx`, `LegalLinks.tsx`, `SubscriptionSection.tsx`). With `paywallUi: 'revenuecat'` the customer sees the dashboard paywall instead of `CustomPaywall.tsx`, so list all its items as open for the user, next to the App Store Connect items.
3. Compare `docs/PRIVACY-LABELS.md` with the `features` flags in `src/config/app.ts` and with the SDKs in `package.json`. Name every label row that changes ("What changes when modules are enabled"). Any new SDK that sends data needs a row.
4. Legal: every `legal/<language>/*.md` still starting with `> TEMPLATE, review before publishing` has not been read and accepted by the author. `legalBase` and business info in `src/config/app.ts` must be real values. Check the items in `docs/LEGAL.md` under "What you fill in yourself" and the consent mode assessment.
5. Guideline 4.3: colors in `src/theme/tokens.ts`, icons, onboarding copy, the home screen (`src/features/items/` is the starter's example) and store texts must differ from the starter. `reviewNotes` and `ageRating` in `store/en/listing.json` must be true for this app and its `paywallMode`.
6. `pnpm e2e:build:ios`, then `pnpm e2e:gate`.

Report in three lists: passed (with the command), failed (with the error), open manual steps from `docs/SETUP.md` sections 1, 2 and 5.
