# expo-subscription-starter

An open source Expo starter for subscription apps, with the store-review paperwork wired in and checked by code.

- **iOS first.** Everything here is built and tested for the App Store. Android builds are not tested yet.
- **Ready for coding agents.** `AGENTS.md`, seven skills and an MCP server give an agent the rules and the commands to check its own work.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![check](https://github.com/ErykKozyra/expo-subscription-starter/actions/workflows/check.yml/badge.svg)](https://github.com/ErykKozyra/expo-subscription-starter/actions/workflows/check.yml)
[![Expo SDK 58](https://img.shields.io/badge/Expo%20SDK-58-000020.svg)](https://docs.expo.dev/versions/v58.0.0/)

<p>
  <a href="https://erykkozyra.github.io/expo-subscription-starter/">
    <img src="docs/media/banner.webp" width="100%" alt="Paperwork in. App out. A blue machine takes in a stack of documents, seven green lamps check them, and a phone with the paywall screen comes out" />
  </a>
</p>

<p>
  <img src="docs/media/screenshots/en/01-onboarding.webp" width="180" alt="Onboarding screen" />
  <img src="docs/media/screenshots/en/02-onboarding-question.webp" width="180" alt="Onboarding question" />
  <img src="docs/media/screenshots/en/03-paywall.webp" width="180" alt="Paywall with plans, renewal terms and legal links" />
  <img src="docs/media/screenshots/en/04-home.webp" width="180" alt="Home screen" />
  <img src="docs/media/screenshots/en/05-settings.webp" width="180" alt="Settings screen" />
</p>

Website: https://erykkozyra.github.io/expo-subscription-starter/

Versions: [CHANGELOG.md](CHANGELOG.md)

## First app built from it

[Wooltally](https://apps.apple.com/app/id6846392080), a row counter for knitting and crochet, has been on the App Store since 16 December 2026. App Review approved it with subscriptions and a one-time purchase. It uses the RevenueCat dashboard paywall (`paywallUi: 'revenuecat'`), not the code paywall that 1.1 made the default.

The sample app inside is called "Project Starter" (slug `project-starter`, scheme `projectstarter`). Keep those names until you run `pnpm app:rename`: the script looks for them to turn the starter into your app.

## Requirements

- A Mac with Xcode 27 and an iOS simulator
- Node 24.8 or newer
- pnpm 12
- CocoaPods. When it is missing, Expo installs it by itself through gem or Homebrew during the first `pnpm ios`.

## Quick start

No accounts and no API keys are needed for this part.

Click "Use this template" on GitHub, or clone the repo:

```bash
git clone https://github.com/ErykKozyra/expo-subscription-starter.git my-app
cd my-app
pnpm install
pnpm ios
```

`pnpm ios` makes a development build and opens it in the simulator. The home screen is a small example: a list with a free limit and a Pro upgrade. Without keys, purchases report "not configured" and the paywall offers a "Dev: unlock Pro" button (debug and E2E builds only). Analytics and crash reports stay off.

When you are ready to make it your app:

```bash
pnpm app:rename --name "Hair Notes" --bundle com.yourname.hairnotes
```

It renames the app everywhere, removes the website and other files of the starter project, replaces the icons with placeholders and prints the manual checklist. It runs once. The account setup is in [docs/SETUP.md](docs/SETUP.md).

## Why use it

- **A paywall built from a written checklist** for App Store Guideline 3.1.2 ([docs/PAYWALL-CHECKLIST.md](docs/PAYWALL-CHECKLIST.md)). It shows store price strings only, never prices typed into the code. The paywall is a file in the repo and sells through RevenueCat, so the screen the E2E tests check is the one your customers see. One config line switches to a paywall from the RevenueCat dashboard.
- **A free app with Pro features is ready.** `usePro()` tells a feature whether it is unlocked, `<ProLock>` takes its place when it is not. By default the paywall comes up once after onboarding and can be closed. One config line makes it a hard paywall, or shows none at launch.
- **Eight languages, enforced by `pnpm i18n:check`.** Missing keys, changed variables, missing plural categories and untranslated English all fail.
- **Store paperwork in the repo.** Store metadata for eight languages, a privacy manifest check and privacy label answers per SDK.
- **Consent before analytics.** The app asks once before it sends usage statistics or crash reports, which is what the EU ePrivacy rule and App Store Guideline 5.1.1(ii) ask for. One config line changes the mode ([docs/LEGAL.md](docs/LEGAL.md#consent-modes)).
- **Local first.** SQLite with Drizzle, migrations that copy the database first, export and import. The app works with no account and no API keys.
- **One command, `pnpm check`,** runs typecheck, lint, unit tests, i18n, store metadata, privacy manifest and expo-doctor. CI runs it on every push and pull request. A weekly workflow checks for newer Expo packages, so a release there never turns your pull request red. An E2E gate in three languages runs on top, on the iOS simulator.
- **`pnpm app:rename`** turns the starter into your app, and `pnpm check` is green right after it.
- **Files for coding agents** with the project conventions, plus an e2e skill and MCP server, so an agent can check its own work.

## What is inside

| What | Where | Checked by |
| --- | --- | --- |
| Paywall in code, offline screen, optional RevenueCat dashboard paywall | `src/features/paywall/` | [docs/PAYWALL-CHECKLIST.md](docs/PAYWALL-CHECKLIST.md), `tests/purchase.e2e.ts`, `tests/onboarding-paywall.e2e.ts` (the dashboard paywall only by hand) |
| Purchases (RevenueCat 11, mock and "not configured" adapters) | `src/lib/purchases/` | `src/lib/purchases/__tests__/` |
| Launch gate (soft, feature, hard or no paywall) | `src/features/access/` | `src/features/access/__tests__/gate.test.ts` |
| Pro gate (`usePro()`, `openPaywall()`, `<ProLock>`) and its example on the home screen | `src/features/access/`, `src/features/items/` | `src/features/access/__tests__/pro.test.ts`, `src/features/items/__tests__/`, `tests/pro-gate.e2e.ts` |
| Onboarding | `src/features/onboarding/` | `tests/onboarding-paywall.e2e.ts` |
| Local database (Drizzle on SQLite) | `src/db/` | `src/db/__tests__/migrate.test.ts` |
| Backup export and import | `src/features/backup/` | `src/features/backup/__tests__/`, `tests/export-import.e2e.ts` |
| Translations (8 languages) | `src/locales/` | `pnpm i18n:check`, `tests/language.e2e.ts`, `pnpm e2e:smoke` |
| Store metadata | `store/<language>/` | `pnpm store:check` |
| Privacy manifest | `src/config/privacy-manifest.ts` | `pnpm privacy:check` |
| Privacy label answers | [docs/PRIVACY-LABELS.md](docs/PRIVACY-LABELS.md) | by hand, against each vendor's docs |
| Legal pages (privacy, business info, account deletion, support) | `legal/<language>/`, [docs/LEGAL.md](docs/LEGAL.md) | `pnpm legal:build`, `scripts/__tests__/legal.test.ts`, `tests/legal.e2e.ts` |
| Consent, analytics (TelemetryDeck) and crash reports (Sentry) | `src/features/privacy/`, `src/lib/analytics/`, `src/lib/errors/` | `consent.test.ts`, `telemetrydeck.test.ts`, `scrub.test.ts` |
| Local notifications and trial reminder | `src/lib/notifications/`, `src/features/reminders/` | `queue.test.ts`, `trial-reminder.test.ts`, `tests/trial-reminder.e2e.ts` |
| Review prompt | `src/lib/review/` | `review.test.ts` |
| Age range where a law asks for it (Declared Age Range) | `src/lib/age/` | `age.test.ts`, `child.test.tsx` |
| Colors | `src/theme/tokens.ts` | `src/theme/__tests__/contrast.test.ts` (text at least 4.5:1) |
| Rename script | `scripts/app-rename.ts` | `scripts/__tests__/rename.test.ts` |
| Optional auth and cloud backup (Supabase) | `src/modules/auth/`, `supabase/` | `src/modules/auth/__tests__/`, `supabase/tests/auth_module_rls_test.sql` |
| Optional remote push | `src/modules/push/` | `src/modules/push/__tests__/link.test.ts` |

Stack: Expo SDK 58, React Native 0.88, Expo Router, NativeWind with React Native Reusables (branded screens), Expo UI (system screens), RevenueCat 11, Drizzle on SQLite, MMKV, TelemetryDeck (own client), Sentry. Why each choice: [docs/DECISIONS.md](docs/DECISIONS.md).

## What `pnpm check` covers

| Step | Command | Fails when |
| --- | --- | --- |
| Types | `pnpm typecheck` | TypeScript errors, including typed routes |
| Lint | `pnpm lint` | ESLint errors (`expo lint`) |
| Unit tests | `pnpm test` | a Jest test fails |
| Translations | `pnpm i18n:check` | a locale has missing or extra keys, other variables, missing plural categories or English text |
| Store metadata | `pnpm store:check` | text is too long, legal links are missing, keywords break the rules, or `store.config.json` is stale |
| Privacy manifest | `pnpm privacy:check` | a package declares a required-reason API that the app manifest does not |
| Expo | `pnpm expo-doctor` without its version comparison | the config or the dependency setup does not fit the SDK |

On its own, `pnpm expo-doctor` also compares the installed packages with the versions Expo recommends today. That list changes without a commit in your repo, so it is not part of `pnpm check`. The `dependencies` workflow runs it every week, and GitHub mails you when it fails.

E2E is separate because it needs a simulator build: `pnpm e2e:build:ios`, then `pnpm e2e:gate` (English, German and Polish) or `pnpm e2e:smoke` (every language).

## For coding agents

What an agent gets:

- `AGENTS.md`: project conventions (UI layers, tokens, `testID` names, translations, data, paywall rules). Codex, Cursor and other tools that read `AGENTS.md` pick it up.
- `CLAUDE.md`: imports `AGENTS.md` and adds the Claude Code specifics.
- Skills in `.claude/skills/`, also linked from `.agents/skills/`: add a language, add a table, add a paywall placement, pre-submission check, new app from the starter, SDK upgrade, and e2e. Each one points to the doc or script it follows.
- Two Claude Code subagents in `.claude/agents/`: an engineer for hard tasks and a read-only reviewer.
- `.mcp.json`: the e2e MCP server (`pnpm exec e2e mcp`).

What an agent can check on its own:

- `pnpm check`, the same command CI runs.
- The E2E suite on the iOS simulator: `pnpm e2e:build:ios`, then `pnpm e2e:gate`. The tests use `testID`s only, so they need no model and run the same in every language.
- A live look at the running app through the e2e MCP server: open a screen, tap through a flow, take a screenshot.

## What you still do yourself

- Accounts: Apple Developer, RevenueCat, Expo (EAS), and optionally TelemetryDeck, Sentry and Supabase.
- RevenueCat: products, entitlement, offerings and placements. The code paywall has not been through a real purchase in the starter itself, so buy and restore once with a sandbox account on a real device before you ship.
- App Store Connect: agreements, subscription products and prices, trader information for the EU, privacy labels, screenshots and the review notes. If App Review answers with "Information Needed", the reply template is in [docs/APP-REVIEW.md](docs/APP-REVIEW.md).
- Legal pages: fill in your business details and read the pages once. They cover the GDPR, the ePrivacy consent rule, the App Store privacy and subscription rules and the EU trader information for a small EU business, and the text follows your feature flags. Sources and limits: [docs/LEGAL.md](docs/LEGAL.md). Provided as is, not legal advice.
- Your own look: App Store Guideline 4.3 rejects apps that look like copies. Change colors, icons, onboarding and the home screen, which is only an example.

The steps, in order: [docs/SETUP.md](docs/SETUP.md).

## How it compares

[Ignite](https://github.com/infinitered/ignite) and [Obytes](https://github.com/obytes/react-native-template-obytes) are good general-purpose React Native starters. Both have localization and Maestro E2E tests. From their READMEs, neither includes in-app purchases with a paywall, store compliance files (store metadata, privacy labels, privacy manifest checks) or legal pages. This starter is narrower: it is built for subscription apps on iOS.

Checked against their READMEs in December 2026. Open an issue if this is out of date.

Paid boilerplates for subscription apps also exist. They are not compared here.

## Who this is not for

- Android-first apps. Android builds are not tested, and E2E runs on iOS only.
- Web targets. The web dependencies were removed.
- Apps without subscriptions, or teams that do not want RevenueCat.
- Anyone who needs a backend, teams or a billing server. Auth and cloud backup through Supabase are optional extras.
- People without a Mac.

## Optional modules

Flags live in `features` in `src/config/app.ts`. **A flag change needs a new native build** (`pnpm ios` or an EAS build), because the iOS entitlements (Sign in with Apple, push) are decided at prebuild.

- **Auth and cloud backup** (`features.auth`, off by default): Sign in with Apple and an emailed code, cloud backup and restore, in-app account deletion. See [supabase/README.md](supabase/README.md) and [src/modules/auth/README.md](src/modules/auth/README.md).
- **Remote push** (`features.remotePush`, off by default, requires auth): [src/modules/push/README.md](src/modules/push/README.md) says when to use it instead of local notifications.
- Others: `paywallMode` (`soft`, `feature`, `hard`, `off`), `paywallUi` (`code`, `revenuecat`), `localNotifications`, `trialReminder`, `analytics`, `crashReporting`, `lifetimePurchase`. What the paywall values do: [docs/SETUP.md](docs/SETUP.md#choices-in-srcconfigappts). Privacy defaults and the consent mode are under `privacy`.

## Languages

English (source), German, French, Spanish, Italian, Brazilian Portuguese, Dutch and Polish. Adding a language is a config entry, a locale file, a store folder and the legal pages: [docs/TRANSLATION.md](docs/TRANSLATION.md). Have a native speaker review each language you ship.

## Documentation

- [docs/SETUP.md](docs/SETUP.md): the manual steps that need your accounts
- [docs/DECISIONS.md](docs/DECISIONS.md): versions and decisions, with reasons
- [docs/PAYWALL-CHECKLIST.md](docs/PAYWALL-CHECKLIST.md) and [docs/PRIVACY-LABELS.md](docs/PRIVACY-LABELS.md): pre-submission checklists
- [docs/APP-REVIEW.md](docs/APP-REVIEW.md): what App Review can ask a new account for ("Information Needed"), with a reply template
- [docs/LEGAL.md](docs/LEGAL.md): what the legal pages cover, with sources, and the consent mode assessment
- [docs/TRANSLATION.md](docs/TRANSLATION.md): languages and the glossary template
- [docs/UPGRADING.md](docs/UPGRADING.md): SDK upgrade runbook
- [CHANGELOG.md](CHANGELOG.md): versions, and what to port into an app that started from an older one
- [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md)

## License

[MIT](LICENSE). Code and fonts from other projects are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
