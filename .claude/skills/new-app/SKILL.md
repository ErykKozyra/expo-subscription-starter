---
name: new-app
description: Turns a fresh copy of the starter into a new app (name, bundle id, icons, config) and lists the manual setup. Use when asked to start, create or rename an app from this starter.
---

1. Ask for the app name and the bundle id (`com.company.app`, at least three parts) if the user did not give them.
2. `pnpm install`, then `pnpm app:rename --name "<Name>" --bundle <bundle id>`. It renames every text file, makes placeholder icons (macOS with Xcode) and prints the manual checklist. Show that checklist to the user.
3. The script replaces the fixed starter names in `scripts/lib/rename.ts` (`OLD`). Running it a second time needs those constants updated first.
4. Edit `src/config/app.ts` (business info, support email, colors, `features`) and `src/theme/tokens.ts` with the user's choices. Do not invent business details.
5. Reset `docs/DECISIONS.md` for the new app, as the checklist says.
6. `pnpm check`. `pnpm store:check` fails when a keyword repeats a word of the new name. The store texts must be rewritten for the new app anyway.

Everything in `docs/SETUP.md` needs the user's accounts (RevenueCat, App Store Connect, EAS, TelemetryDeck, Sentry, legal hosting). List it as the user's next steps. Do not create accounts.
