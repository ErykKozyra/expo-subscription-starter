---
name: upgrade-sdk
description: Upgrades the Expo SDK or fixes outdated Expo packages until expo-doctor and the E2E suite pass. Use when asked to bump Expo, React Native or Expo packages, or when expo-doctor or the weekly dependencies workflow reports version mismatches.
---

Follow `docs/UPGRADING.md`, "Expo SDK upgrade runbook", in order. Read the "Known blockers" section before bumping RevenueCat, NativeWind or to SDK 59.

- Fix what `pnpm expo-doctor` reports instead of silencing it. `pnpm check` skips its version comparison, so run it on its own.
- `pnpm privacy:check` failures mean a package added a required-reason API: add it to `src/config/privacy-manifest.ts`.
- Record version changes that matter in `docs/DECISIONS.md`.

Done means `pnpm check` and `pnpm expo-doctor` are green and `pnpm e2e:build:ios` plus `pnpm e2e:gate` pass. If the build fails because of the local machine (Xcode, simulator, disk), report the exact error and stop.
