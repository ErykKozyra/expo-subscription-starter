---
name: new-app
description: Turns a fresh copy of the starter into a new app (name, bundle id, icons, config) and lists the manual setup. Use when asked to start, create or rename an app from this starter.
---

1. Ask for the app name and the bundle id (`com.company.app`, at least three parts) if the user did not give them.
2. `pnpm install`, then `pnpm app:rename --name "<Name>" --bundle <bundle id>`. It renames every text file, removes the starter's website, screenshots and changelog, writes a short README, makes placeholder icons (macOS with Xcode) and prints the manual checklist. Show that checklist to the user.
3. The script runs once and refuses a second run. A later name change is made by hand in `src/config/app.ts`, `package.json` and `store/<language>/listing.json`.
4. Edit `src/config/app.ts` (business info, support email, colors, `features`, above all `paywallMode` and `paywallUi`) and `src/theme/tokens.ts` with the user's choices. Do not invent business details.
5. The home screen is the example in `src/features/items/`. Replace it with the app's own screen: the comment at the top of `ItemsScreen.tsx` says what to delete and which testIDs to keep.
6. Reset `docs/DECISIONS.md` for the new app, as the checklist says.
7. `pnpm check`. It is green right after the rename, but the store texts and keywords still describe the starter: rewrite them, then run `pnpm store:build`.

Everything in `docs/SETUP.md` needs the user's accounts (RevenueCat, App Store Connect, EAS, TelemetryDeck, Sentry, legal hosting). List it as the user's next steps. Do not create accounts.
