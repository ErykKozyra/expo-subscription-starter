# Upgrading

## React Native Reusables

Reusables components are copied source, not a package. There is nothing to bump in `package.json` except their `@rn-primitives/*` dependencies. To upgrade:

1. Commit or stash local work.
2. Re-run the CLI for the components you have: `pnpm dlx @react-native-reusables/cli@latest add <name> --overwrite` (names are the files in `src/components/ui/`, except `screen` and `list-item`, which are ours).
3. Diff against the previous version (`git diff src/components/ui`) and re-apply the starter's patches listed in docs/DECISIONS.md ("UI kit"): 44 pt minimum heights and hit slop, logical start/end classes, token-based destructive colors.
4. Check `/debug/ui` in light and dark and in the pseudo-locale, then run `pnpm check`.

## Expo UI

`@expo/ui` follows the Expo SDK. Upgrade it with `npx expo install --fix` together with the SDK, then re-check that E2E still finds `testID`s inside Expo UI views (docs/DECISIONS.md, "UI kit"). If it does not, set `USE_RN_FALLBACK` in `src/components/system/settings-form.tsx`.

## Expo SDK upgrade runbook

1. Commit or stash local work. Read the changelog of the new SDK (expo.dev/changelog) and note anything that touches this starter in docs/DECISIONS.md.
2. `npx expo install expo@^<N> --fix`, then `pnpm expo-doctor` (the full run: `pnpm check` skips its version comparison). Fix what it reports instead of silencing it. `expo install` cannot write to the dynamic `app.config.ts`: when a package gains a config plugin, it prints the plugin name and exits with an error. Add the plugin to `plugins` in `app.config.ts` and run it again.
3. `pnpm check` (typecheck, lint, tests, i18n, store, privacy manifest, expo-doctor). `pnpm privacy:check` compares the privacy manifest with every package's own `PrivacyInfo.xcprivacy`: add what it reports to `src/config/privacy-manifest.ts`.
4. `pnpm e2e:build:ios`, then `pnpm e2e:gate` and `pnpm e2e:smoke`. Look at `/debug/ui` in light, dark and the pseudo-locale.
5. Re-check the Reusables and Expo UI notes above.

## Known blockers

- **RevenueCat 12** ([12.0.0](https://github.com/RevenueCat/react-native-purchases/releases/tag/12.0.0), 2026-11-27) dropped CocoaPods and needs Swift Package Manager on iOS. Expo SDK 58 prebuild uses CocoaPods, so the starter stays on 11.
- **Expo SDK 59** is in beta since 2026-12-16 ([announcement](https://expo.dev/changelog/sdk-59-beta)). `ios.useCocoaPods: false` makes its prebuild use Swift Package Manager.
- **The plan** is to move to SDK 59 and RevenueCat 12 together in version 2.0 of the starter. This was not tried yet. If you do it earlier, run a sandbox purchase and a restore again afterwards.
- **NativeWind 5**: only a release candidate exists (`rc` dist-tag). The starter stays on NativeWind 4 with Tailwind 3. When v5 ships, expect changes to the Babel preset, the Metro wrapper, `global.css` and the `react-native-css-interop` pin (docs/DECISIONS.md, "UI kit").
- **Expo UI** follows the SDK; `@expo/ui` APIs for the universal components changed between releases, so re-check the adapter in `src/components/system/settings-form.tsx`.
