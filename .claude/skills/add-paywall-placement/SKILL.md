---
name: add-paywall-placement
description: Adds a RevenueCat paywall placement (a new place in the app that opens a paywall). Use when asked to show a paywall from a new screen, feature or button.
---

A locked feature needs no new placement: `openPaywall()` or `<ProLock>` (`src/features/access/`) opens the paywall with `feature_gate`. Add one only when the new place needs its own offering or its own numbers in analytics.

1. Add the key to `app.purchases.placements` in `src/config/app.ts`. The key is the name in code, the value is the RevenueCat placement id. The `Placement` type comes from this object.
2. Open the paywall with `<PaywallScreen placement="<key>" />`. From inside the app the route is `src/app/upgrade.tsx`: it accepts only `feature_gate` and `settings_upgrade` today, so extend its check. `paywall_shown` and `paywall_closed` analytics events carry the placement already.
3. Without a placement in the dashboard, RevenueCat falls back to the default offering (`src/lib/purchases/revenuecat.ts`). The mock adapter used in E2E ignores placements. With `paywallUi: 'code'` the paywall looks the same everywhere and lists the packages of that offering.
4. Give the new button a `testID` and put its label in every locale file.

Verify with `pnpm check`. Tell the user what they must do in RevenueCat: create the placement and its offering (`docs/SETUP.md`, step 1.3) and, with `paywallUi: 'revenuecat'`, design its paywall and check it against `docs/PAYWALL-CHECKLIST.md` in every shipped language.
