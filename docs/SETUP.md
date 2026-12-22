# Setup: the manual steps

Everything here needs your accounts, so none of it is automated. Do it in this order after `pnpm app:rename`. The app builds and runs without any of it (purchases disabled, analytics and Sentry off).

## Choices in `src/config/app.ts`

Make these first, because the steps below depend on them.

| Field | Values | What it does |
| --- | --- | --- |
| `features.paywallMode` | `soft` (default) | a paywall that can be closed, once after onboarding. Then the app is free with limits, and Pro is sold from locked features and Settings |
| | `feature` | no paywall at launch. Pro is sold from locked features and Settings |
| | `hard` | no app without a purchase |
| | `off` | nothing is sold and everything is unlocked |
| `features.paywallUi` | `code` (default) | the paywall is `src/features/paywall/CustomPaywall.tsx`. It sells through RevenueCat, and it is the one the E2E tests check |
| | `revenuecat` | the paywall is the one you design in the RevenueCat dashboard. You get A/B tests and changes without a release, but no test in this repo sees it |
| `app.appleTeamId` | 10 characters, or empty | your Apple Developer Team ID (developer.apple.com, Membership). It pins signing to that team, which matters when your Apple Account belongs to more than one. Empty leaves the choice to Xcode and EAS |
| `app.expoOwner` | account name, or empty | the Expo account or organization that owns the EAS project. Empty uses the account you are logged in to |
| `app.permissionTexts` | text per language | what iOS shows when it asks for the camera, photos and so on, for example `NSPhotoLibraryUsageDescription: { default: 'Pick a photo for your note.', de: '...' }`. Every shipped language needs its text, or the config check stops the build |

The last three are native config: make a new build after you change them.

## 1. RevenueCat
1. New project, add the iOS app with the production bundle id.
2. Entitlement `pro` (the id in `app.purchases.entitlementId`). Attach the products to it.
3. Offerings and placements: `onboarding`, `settings_upgrade`, `feature_gate` (names in `app.purchases.placements`). The default offering is the fallback. With `paywallUi: 'code'` the paywall lists the packages of the offering, so this is all it needs.
4. Only with `paywallUi: 'revenuecat'`: a paywall in the dashboard for each offering, localized in every shipped language. Use the `headline` custom variable if you want the personalized headline from onboarding.
5. Settings: transfer behavior ("transfer to new user" so a restore moves the subscription), Customer Center with a cancellation survey and one promotional offer in the cancellation flow, an Apple win-back offer.
6. Public SDK keys into `.env.local` (local) and EAS environment variables: `EXPO_PUBLIC_REVENUECAT_IOS_KEY` (`appl_...`).
7. Test with a sandbox account on a device: buy, relaunch, restore on a second device. Then let the subscription run out and open the paywall again: the trial must be gone, because this account has used it. The code paywall has not been through a real purchase in the starter itself, so do not skip this.
8. Go through [docs/PAYWALL-CHECKLIST.md](PAYWALL-CHECKLIST.md) with either paywall.

## 2. App Store Connect
- Paid Apps Agreement with tax and banking.
- Subscription group with a yearly product (7-day free trial, the highlighted plan) and a monthly product (no trial or a shorter one). Avoid trials under 5 days. Subscription display names and descriptions localized in every shipped language.
- Check prices per storefront, especially Japan, Brazil and Mexico, where the automatic tiers may not fit. Billing grace period on. Small Business Program if you qualify.
- Attach the subscription group and products to the first app version submission. If a lifetime product may ever be offered (`features.lifetimePurchase`), submit it with the first version too.
- Review notes: the template is `reviewNotes` in `store/en/listing.json`. It describes the default `soft` mode: free with limits, a paywall that can be closed, how to open it again. Change it when you change `paywallMode`. Add 2 or 3 sentences about the ongoing value of the subscription. With `features.auth` on, add a demo account note (the email code flow needs a real inbox: give the reviewer a test address or use Sign in with Apple).
- A new account can get "Guideline 2.1, Information Needed" on the first submission: App Review asks for a screen recording from a real device and answers to a list of questions. What to record and a reply template: [APP-REVIEW.md](APP-REVIEW.md).
- DSA trader information (required to sell in the EU).
- Add every store locale from `languages` to the app, choose the category. The age rating answers are `ageRating` in `store/en/listing.json`: change the ones that are not true for your app (advertising, chat, health topics, content that users share). Apple adds questions, so look at the age rating page in App Store Connect too.
- Decide `ios.supportsTablet` (`app.supportsTablet`, default false) before the first upload: changing it later is painful.
- Upload screenshots from `pnpm screenshots` (build with `EXPO_PUBLIC_DEMO_DATA=1 pnpm e2e:build:ios` first). EAS Metadata does not upload screenshots; use fastlane deliver with an App Store Connect API key and `skip_binary_upload`.
- Metadata: replace the template business info and review contact, run `pnpm store:check`, then `pnpm store:build` and `eas metadata:push` (App Store only, beta). Then open every locale in App Store Connect and check name, subtitle, description and keywords. For one app built from this starter the push filled in only en-US and still reported success.

## 3. EAS
1. `eas login`, then `eas init`; put the project id into `app.easProjectId` in `src/config/app.ts` (this also turns on EAS Update). Set `app.expoOwner` if the project belongs to an organization.
2. EAS environment variables per environment (`development`, `preview`, `production`): the `EXPO_PUBLIC_*` keys and, if you use Sentry, `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` (build-time only, never `EXPO_PUBLIC_`).
3. Profiles are in `eas.json`: `development`, `preview`, `production`, `e2e` (simulator build with `EXPO_PUBLIC_E2E=1`).

## 4. Analytics and crash reporting

Both are optional, also for production builds.

- **TelemetryDeck**: create an app, copy the app id to `EXPO_PUBLIC_TELEMETRYDECK_APP_ID` and your namespace (dashboard, Namespaces) to `EXPO_PUBLIC_TELEMETRYDECK_NAMESPACE`. In RevenueCat enable the TelemetryDeck integration, then send a test event and confirm purchases join with app signals (the hash RevenueCat expects is not documented).
- **Sentry**: create a project in the **EU region**, copy the DSN to `EXPO_PUBLIC_SENTRY_DSN`. In the project settings (Security & Privacy) turn on "Prevent Storing of IP Addresses" and add the advanced data scrubbing rule `[Remove] [Anything] from [$user.geo.**]`: the privacy page says the IP address is not stored. Source maps: `app.config.ts` turns the upload on only when `SENTRY_ORG` and `SENTRY_PROJECT` are both set. Without them a production build works and crash reports show minified code. With them it also needs `SENTRY_AUTH_TOKEN`, or the build fails (`SENTRY_ALLOW_FAILURE=true` lets it pass). The `preview` and `e2e` profiles and `pnpm e2e:build:ios` never upload.
- Sign the data processing agreements with RevenueCat, Sentry and Supabase. Accept TelemetryDeck's agreement too (it states that TelemetryDeck is not a processor because it keeps only anonymous data).
- The consent mode is `optIn` by default: the app asks once before it sends usage statistics or crash reports, only about the modules that are on, with a link to your privacy policy. [docs/LEGAL.md](LEGAL.md#consent-modes) explains why, and when `optOut` is an option.
- Fill in the privacy labels from [docs/PRIVACY-LABELS.md](PRIVACY-LABELS.md) and check them against each vendor's current docs.

## 5. Legal pages
The pages in `legal/` (privacy, business information, account deletion, support) are templates in all eight languages for a sole trader or small business in the EU that sells through the App Store. They cover the GDPR information duties, the ePrivacy consent rule, App Store Guidelines 5.1.1 and 3.1.2, and the trader information several EU countries ask for. What they cover, with sources, and what they do not: [docs/LEGAL.md](LEGAL.md). They are provided as is and are not legal advice.

1. Fill in `app.legal.businessInfo` and `supportEmail` in `src/config/app.ts`. `name`, `address` and `email` are always needed, `vatId` usually. The other fields (`legalForm`, `representedBy`, `register`, `phone`, `supervisoryAuthority`, `websiteHost`, `representative`, `dataProtectionOfficer`) depend on your country and legal form; an empty field is hidden.
2. Check the parts that follow the config. `pnpm legal:build` adapts the text to `features.auth`, `features.remotePush`, `features.analytics`, `features.crashReporting`, `privacy.consentMode` and `app.easProjectId` (EAS Update), so a flag change needs no edit. Edit the text yourself when:
   - you pick Sentry's US region or skip the IP settings from step 4 (crash reports section and recipients list)
   - you create the Supabase project outside the EU, or send sign-in codes through your own SMTP provider (account section and recipients list)
   - you add an SDK, an analytics property, `Sentry.setUser`, a RevenueCat subscriber attribute or any other data the starter does not send (also update [docs/PRIVACY-LABELS.md](PRIVACY-LABELS.md))
   - your app is for children, uses sensitive data or ads, or your business is outside the EU (out of scope, see docs/LEGAL.md)
3. Read the pages in each language you ship, then remove the `TEMPLATE, review before publishing` line from each file.
4. `pnpm legal:build`, deploy the contents of `legal-site/` to a static host at its root, and set `legalBase` in `src/config/app.ts` to that host plus the app slug. The same URLs go into the store listings (`pnpm store:check` verifies it). If the host must be named (France), fill in `websiteHost`.
5. With `features.auth` on, the account deletion page (`legal.accountDeletionUrl`) is required by Google Play and by App Review.

## 6. Optional: Supabase (auth and cloud backup)
See [supabase/README.md](../supabase/README.md). Short version: create a project in a specific EU region, run the migrations, deploy the `delete-account` function, enable the Apple provider and add **every bundle id variant** (`.dev`, `.preview`, production) to the provider's client IDs, set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. In Authentication, Providers, Email, set the OTP expiry to 600 seconds (10 minutes), the same as the local `supabase/config.toml`. Remote push additionally needs an APNs key in your Expo account, and Expo's enhanced push security with an access token set as the `EXPO_ACCESS_TOKEN` function secret.

## 7. E2E
`pnpm exec e2e doctor` must exit 0. Then `pnpm e2e:build:ios` and `pnpm e2e:gate`. The e2e MCP server is registered in `.mcp.json` (`pnpm exec e2e mcp`) for AI sessions; walk a flow live before writing its test. The `ios-dev` target runs against a development build and Metro, outside the gate.

## 8. First development build on a device
1. Apple Developer account in Xcode, a device registered, `pnpm ios --device`.
2. A device build needs a development team: set `app.appleTeamId` or pick the team in Xcode. `eas build --profile development-device` handles signing for you.
3. Check the debug screen (Settings, Debug) for resolved config, missing translation keys and purchase status.
