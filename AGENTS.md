This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed: do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt. It is an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add; resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/`: every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`), no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand. Configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

# Project conventions

This repo is a starter for subscription apps. Package manager: pnpm. `pnpm check` (typecheck, lint, unit tests, i18n, store metadata, privacy manifest, expo-doctor) must be green before a task is done. It skips expo-doctor's comparison with Expo's live version list; `pnpm expo-doctor` is the full run, for upgrades. Native config lives in `app.config.ts`, not `app.json`.

Read first: `docs/DECISIONS.md` (why things are the way they are), `docs/SETUP.md` (manual steps that need accounts). Skills for repeated tasks (add a language, a table or a paywall placement, pre-submission check, new app from the starter, SDK upgrade, e2e) live in `.claude/skills/`. `.agents/skills/` links to the same folders for tools that read that path.

## Structure

- `src/app/` routes only. `src/features/` onboarding, paywall, access (launch gate and Pro), items (the example home screen), settings, backup, reminders, privacy, legal, errors, debug. `src/lib/` purchases, analytics, i18n, storage, notifications, review, errors, support. `src/modules/` optional auth and push (flag controlled, loaded lazily so their code never runs while the flag is off). `src/db/` Drizzle.
- `legal/`, `store/`, `supabase/`, `tests/` (E2E), `scripts/`, `docs/`.

## Config and flags

- `src/config/app.ts` holds everything that changes per app: name, ids, Apple team and Expo owner, languages, permission texts, colors, entitlement and placements, review thresholds, privacy mode, legal URLs and business info, and `features`. Nothing else hard-codes the name, ids or URLs.
- **A flag change needs a new native build**: entitlements are decided at prebuild (`app.config.ts`).
- `src/config/env.ts` is the only file that reads `process.env`. `EXPO_PUBLIC_*` values are read with static `process.env.EXPO_PUBLIC_X` expressions so Metro inlines them. Build-time values (`APP_VARIANT`, `SENTRY_*`) are never `EXPO_PUBLIC_`. Missing keys never crash: purchases report "not configured", analytics and Sentry stay off.

## UI layers

- Branded screens (onboarding, home, paywall, product screens) use React Native Reusables components from `src/components/ui`.
- System screens (settings and its sub-screens, pickers) use Expo UI through `src/components/system/settings-form.tsx`. Screens never import `@expo/ui` directly (the dev-only `/debug/ui` gallery is the one exception).
- Never import a third UI library.
- Restyle per app through `src/theme/tokens.ts` only. Do not hard-code colors in components. A unit test fails when text drops below 4.5:1 contrast.
- Every component keeps: `testID` passthrough, translated accessibility labels, Dynamic Type, 44 pt touch targets, logical start/end, no fixed widths around text.
- Icons: lucide (`lucide-react-native`) in branded screens. SF Symbols only through Expo UI.
- `/debug/ui` shows every component in the current language and theme. Check new components there.

## Data

- Migrations run on startup after a pre-migration copy of the database file (last 3 kept). Steps for a new table: `.claude/skills/add-table/SKILL.md`.
- Persisted zustand stores declare `version` and `migrate`.
- Local first: the app works without an account and without network. Content never leaves the device through analytics or crash reports (only enums and numbers; `src/lib/errors/scrub.ts` scrubs Sentry events).

## Translations

- Every new string goes into **every** `src/locales/<language>.json` in the same commit, with a real translation (no English placeholders). `pnpm i18n:check` fails on missing or extra keys, changed variables, missing plural categories and untranslated English.
- Adding a language: `docs/TRANSLATION.md`. Japanese stays out until a native speaker reviews the app strings, paywall and store listing.

## testIDs and tests

- Every interactive element and screen root has a stable `testID`: `<screen>-<element>` in kebab case (`settings-export`, `paywall-plan-year`), screen roots `<screen>-screen`, dynamic ids `<prefix>-<value>`.
- Tests never assert on translated text, only on `testID`s, states and values, so they run unchanged in every language. Where a system alert must be pressed, match the string of every shipped language (`anyLanguage()` in `tests/helpers.ts`).
- Unit tests: `pnpm test`. E2E uses e2e (e2e.com), iOS simulator only: read `.claude/skills/e2e/SKILL.md` first. Build with `pnpm e2e:build:ios`, run `pnpm e2e:gate` (ios-en, ios-de, ios-pl) or `pnpm e2e:smoke` (every language). Walk a flow live through the e2e MCP server (`.mcp.json`, `pnpm exec e2e mcp`), copy the recorded test lines, then iterate one test at a time with `--action-timeout 5000` and debug from `.e2e/results/<test>/trace.md`.
- E2E mode (`EXPO_PUBLIC_E2E=1`) uses the mock purchases adapter and turns analytics and Sentry off.

## Pro features

- `features.paywallMode` says when a paywall shows (`soft` by default), `features.paywallUi` which one: `code` (`CustomPaywall.tsx`, the default and the one the E2E tests check) or `revenuecat` (dashboard paywall). Values: docs/SETUP.md.
- A feature asks `usePro()` (in components) or `isProNow()` (outside React) from `src/features/access/pro.ts`. Never read the subscription store in a feature: it does not know that `paywallMode: 'off'` unlocks everything.
- To sell Pro from a locked feature, render `<ProLock>` or call `openPaywall()`. `src/features/items/` is the worked example.
- When Pro ends, the user keeps what they made. Only adding more stops.

## Paywall compliance

Every paywall (code, dashboard, offline fallback) follows `docs/PAYWALL-CHECKLIST.md`: store price strings only, billed amount most prominent, renewal terms, restore, terms and privacy on screen, trial timeline, no trial toggle, localized legal wording.

## Uniqueness (App Store guideline 4.3)

Apps built from this starter must not look alike: change colors in `src/theme/tokens.ts`, the app name and icons, the onboarding steps and copy, and the home screen. Do not ship the starter's placeholder look.

## Commits

Small conventional commits (`feat(scope): ...`, `fix(scope): ...`, `docs: ...`). No `Co-Authored-By` or other attribution lines, no "Generated with" footer.
