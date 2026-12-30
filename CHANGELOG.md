# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). `pnpm app:rename` writes the starter version you began with into your README.

## [Unreleased]

### Added

- The app asks the iPhone for the age range of the user where a law requires it (Declared Age Range, `src/lib/age/`), and nowhere else. The range is never stored or sent. For somebody under 13 there is no statistics, no crash reports, no paywall that opens by itself and no rating prompt; buying and restoring work. **Take this into your app too:** `src/lib/age/`, `src/features/access/`, `src/features/privacy/`, `src/lib/{analytics,errors,review}/`, `src/app/_layout.tsx`, the entitlement in `app.config.ts`, the "Children" chapter in `legal/` and `ageAssurance` in `store/en/listing.json`.

### Fixed

- A subscription renewed during a break of more than three days looked finished when the app was opened again: the old answer of RevenueCat came first. The app asks the server now before it believes that Pro is over, and without internet it keeps what the store said last. **Take this into your app too:** `mayBeRenewed` in `src/lib/purchases/revenuecat.ts` with the two places that use it, and `persist` in `src/lib/purchases/index.ts`.
- The privacy page left out things that the app already does: RevenueCat receives the identifier for vendor, is contacted at every start and shows you totals, a mail from the app carries the version, device model, iOS version and language, and your web host and mail provider receive data too. It also named an age of 16 that the app never asks for. The label answers now include Device ID and Coarse location for RevenueCat. **Take this into your app too:** `legal/<language>/privacy.md`, and the first table in `docs/PRIVACY-LABELS.md`.
- On an iPhone Duo the close button of the paywall lay under the clock, and in a window on an iPad under the three dots of the window. `Screen` keeps clear of all four edges now. **Take this into your app too:** `src/components/ui/screen.tsx`, and every screen of yours that has its own `SafeAreaView`.
- At large text sizes the terms and links under the buy button covered the plans and the close button of the code paywall. Only the button stays pinned there now, and Restore is off while a purchase runs. The plan cards show the names from your translations: the store's name follows the country of the Apple Account and not the language of the phone, so it only opens the renewal terms. **Take this into your app too:** `src/features/paywall/CustomPaywall.tsx`.

## [1.1.0] - 2026-12-22

### Added

- A gate for Pro features: `usePro()`, `isProNow()`, `openPaywall()` and `<ProLock>` in `src/features/access/`.
- `paywallMode: 'feature'`: no paywall at launch, Pro is sold from locked features and Settings.
- `paywallUi`: `'code'` sells through the paywall in the repo, `'revenuecat'` shows the one from the RevenueCat dashboard.
- A worked example on the home screen (`src/features/items/`): a list in the local database, a free limit and a locked state.
- `appleTeamId` and `expoOwner` in `src/config/app.ts`, for people with more than one team or account.
- `permissionTexts` in `src/config/app.ts`: iOS permission texts in every shipped language, checked by the config.
- A monthly trigger for local notifications.
- A test that keeps text readable (4.5:1) when you change the colors.
- A weekly workflow that compares the Expo packages with the versions Expo recommends.
- Age rating answers for the newer questions of App Store Connect.
- This changelog.

### Changed

- **The default is a free app with Pro (`paywallMode: 'soft'`).** It was `'hard'`.
- **The default paywall is the one in code.** Before, customers saw the RevenueCat dashboard paywall, and the E2E tests checked another one. Set `paywallUi: 'revenuecat'` to keep the dashboard paywall.
- The code paywall shows a trial only to people who can still get it, and says so when a purchase waits for approval.
- `pnpm check` no longer compares package versions with Expo's live list. `pnpm expo-doctor` still does.
- `pnpm app:rename` removes the website, screenshots and other files of the starter project, writes a short README for your app and refuses a second run.
- Every country's keyword list may carry the same core keywords. Only en-GB and en-AU may not repeat each other.
- "Apple ID" is now "Apple Account" in the app, the store texts and the legal pages.
- A production build works without Sentry. Source maps are uploaded only when `SENTRY_ORG` and `SENTRY_PROJECT` are set.
- `testID`s of the code paywall: `paywall-mock` is now `paywall-code`, and `paywall-mock-<element>` is `paywall-<element>`.
- Expo SDK 58 packages are at their December 2026 versions.

### Fixed

- `pnpm check` failed on a fresh clone a few days after each Expo release.
- The website workflow ran in apps made from the template.
- `pnpm app:rename` broke TypeScript for a name with an apostrophe, dropped letters like ł and ß, and left keywords that `pnpm store:check` rejects.
- The screen was blank when the store answered slowly after onboarding. It shows a spinner now.
- A purchase on the dashboard paywall opened from Settings could close two screens.
- The consent screen asked about modules that were off, and had no link to the privacy policy.
- A failed database migration was not reported and could not be tried again.
- VoiceOver did not read the price of a plan, and read the onboarding progress as 0%.
- The keyboard covered the footer of a screen.
- Sign-out did nothing without a network, and signed out every other device.
- "Manage subscription" was shown for a lifetime purchase.
- Analytics counted a paid introductory offer as a trial.
- `pnpm e2e:build:ios` did not find the build of an app with letters like ł or ß in its name.

### If you started from 1.0

Your app is a copy, so nothing updates by itself. Compare the files below with yours and take what you need. The first three rows take a minute and are worth it for every app.

| Fix | Files |
| --- | --- |
| `pnpm check` red with no change of yours | the `check` script in `package.json`, `.github/workflows/dependencies.yml` |
| Website workflow in your repo | delete `.github/workflows/pages.yml`, `site/`, `scripts/build-site.mjs` and the `site:build` script |
| Production build without Sentry | `app.config.ts` |
| Blank screen after onboarding | `src/app/_layout.tsx`, `src/components/ui/loading.tsx` |
| Two screens closed after a purchase, restore and trial tracking | `src/features/paywall/PaywallScreen.tsx` |
| Consent screen | `src/features/privacy/ConsentScreen.tsx` |
| Failed migration | `src/db/migrate.ts`, `src/features/errors/MigrationErrorScreen.tsx`, `src/lib/errors/sentry.ts`, `src/app/_layout.tsx` |
| VoiceOver on the paywall and in onboarding | `src/features/paywall/CustomPaywall.tsx`, `src/components/ui/progress.tsx` |
| Keyboard over the footer | `src/components/ui/screen.tsx` |
| Sign-out | `src/modules/auth/index.ts` |
| Lifetime purchase in Settings | `src/features/settings/SubscriptionSection.tsx` |
| Keywords | `scripts/lib/store-rules.ts`, then your `store/<language>/keywords.json` and `pnpm store:build` |
| Age rating answers | `ageRating` in `store/en/listing.json`, then `pnpm store:build` |
| "Apple Account" | `src/locales/*.json`, `legal/`, `store/<language>/listing.json` |
| Text contrast | `src/theme/__tests__/contrast.test.ts` |
| E2E build of a name with special letters | `scripts/e2e-build-ios.ts`, `e2e.config.ts` |

To sell through the paywall in code, also take `src/lib/purchases/`: it checks who can still get a trial and handles purchases that wait for approval.

## [1.0.0] - 2026-12-15

First public release: an Expo SDK 58 starter for iOS subscription apps with onboarding, a paywall on RevenueCat, eight languages, store metadata, a privacy manifest check, legal page templates, consent before analytics, a local database with backups, local notifications, optional sign-in and push, unit tests and E2E tests.

[1.1.0]: https://github.com/ErykKozyra/expo-subscription-starter/compare/e9773e0...v1.1.0
[1.0.0]: https://github.com/ErykKozyra/expo-subscription-starter/tree/e9773e0
