# Privacy labels

Answers for the App Store privacy nutrition label and the Google Play Data safety form, per SDK. **To be verified against each vendor's current docs before you submit** (the vendors change what they collect; the starter's code is the source of truth for what is sent). Sources were read on 2026-11-28; the RevenueCat, TelemetryDeck and Sentry answers were checked again on 2026-12-14, the identifier for vendor and the country at RevenueCat on 2026-12-25.

The app never asks for App Tracking Transparency, never reads an advertising identifier, and never sends user content (notes, names, client data) to any service. Analytics properties are enums and numbers (`src/lib/analytics/events.ts`), crash reports are scrubbed (`src/lib/errors/scrub.ts`).

## App Store: data types to declare

| Data type | Collected | Linked to identity | Used for tracking | Purpose | Source |
| --- | --- | --- | --- | --- | --- |
| Purchases (purchase history) | Yes | No with anonymous RevenueCat ids; Yes if you log users in (auth module) | No | App functionality, Analytics | RevenueCat |
| Identifiers, Device ID | Yes | No | No | Analytics, App functionality | TelemetryDeck (hashed install id): Analytics. RevenueCat (the identifier for vendor, which iOS gives to all apps of one developer; not the advertising identifier): App functionality |
| Usage data, Product interaction | Yes | No | No | Analytics | TelemetryDeck |
| Diagnostics: crash data, performance data, other diagnostic data | Yes | No | No | App functionality | Sentry |
| Location, Coarse location | Yes | No | No | Analytics; add App functionality if you skip the Sentry IP settings (below) | RevenueCat (the country, read from the IP address): Analytics. Sentry (location derived from the IP address): App functionality |
| Contact info, Email address | Only with auth on | Yes | No | App functionality | Supabase |
| User content (cloud backups) | Only with auth on | Yes | No | App functionality | Supabase |
| Identifiers, User ID | Only with auth on | Yes | No | App functionality | Supabase, RevenueCat (`logIn`) |

"Data not collected" applies to everything else: precise location, contacts, health, financial info (payment details are handled by Apple), browsing history, sensitive info.

## Google Play: Data safety

| Section | Answer |
| --- | --- |
| Data collected | Financial info, purchase history (RevenueCat); App activity, in-app interactions, and Device or other IDs (TelemetryDeck: the hashed random install id; RevenueCat also receives it as a subscriber attribute); App info and performance, crash logs and diagnostics (Sentry). With auth on: Personal info, email address; user-generated files (cloud backups); User IDs. |
| Data shared | None for the three SDKs when they act as service providers on your behalf (check each vendor's role in its DPA). |
| Encrypted in transit | Yes (all three use HTTPS). |
| Users can request deletion | Yes. Without auth, the data is anonymous; with auth, the account deletion page (`legal.accountDeletionUrl`) and the in-app delete account action are required. |
| Collection is optional | Analytics and crash reports: yes (switches in Settings, Privacy). Purchase history: no, it is required for the subscription to work. |

## Per SDK

### RevenueCat (`react-native-purchases` 11)
- Collects purchase history; Apple's guidance from RevenueCat: Analytics and App Functionality purposes. Does not inherently track across apps and does not collect device diagnostics.
- Linked to identity depends on the app user id. The starter uses anonymous ids until the auth module calls `logIn`; after that, answer Yes (user id).
- Sends the identifier for vendor with every request, also for people who never buy (header `X-Apple-Device-Identifier` in `Sources/Networking/HTTPClient/HTTPClient.swift` of the iOS package 5.103.2): Device ID, App functionality. RevenueCat's page does not mention it.
- Its page marks Coarse location as required (the country, read from the IP address): Analytics.
- Contact info or an advertising identifier become relevant only if you add subscriber attributes such as email, or an advertising-id integration. The starter only sets `$telemetryDeckAppId` and `$telemetryDeckUserId` (a hash of a random install id).
- Sources: revenuecat.com/docs/platform-resources/apple-platform-resources/apple-app-privacy and .../google-platform-resources/google-plays-data-safety.

### TelemetryDeck (in-house client, API v3)
- Device ID (a random install UUID, SHA-256 hashed on the device and hashed again by TelemetryDeck) and Product interaction, for Analytics. TelemetryDeck says its default setup is not linked to identity and is not tracking, unless you put user-identifiable data in signals. The starter never does.
- Switchable by the user. With the default `privacy.consentMode: 'optIn'` nothing is sent before consent.
- Its agreement (part of the Terms of Service of March 6, 2026) says TelemetryDeck is not a processor, because it keeps only data it treats as anonymous; the data is hosted in the EU.
- Source: docs.telemetrydeck.com/articles/apple-app-privacy/, /anonymization-how-it-works/, /hosting-solutions/ and telemetrydeck.com/dpa/. TelemetryDeck publishes no Google Play page; the Play answers above are our inference.

### Sentry (`@sentry/react-native` 8)
- The Cocoa SDK's privacy manifest declares crash data, performance data and other diagnostic data, not linked, not tracking, purpose app functionality. The starter keeps `sendDefaultPii: false`, no screenshots, no view hierarchy, no replay, and scrubs events.
- The Sentry server takes the IP address from each request and derives an approximate location (country, city) from it, even with "Prevent Storing of IP Addresses" on. Apple asks you to declare IP address use by what you derive from it. With that setting on and the scrubbing rule `[Remove] [Anything] from [$user.geo.**]` (docs/SETUP.md, step 4), nothing location-like is stored; without them, add Coarse location. Source: docs.sentry.io/platforms/react-native/data-management/data-collected/, docs.sentry.io/security-legal-pii/scrubbing/server-side-scrubbing/ and developer.apple.com/app-store/app-privacy-details/.
- Sentry always sends the URL of outgoing HTTP requests; the starter strips query strings from breadcrumbs. If you add `Sentry.setUser` with an id or email, add User ID or Email to the label.
- Sentry publishes no label answers for App Store or Play; the answers above are our inference from its manifest.
- Source: docs.sentry.io/platforms/react-native/data-management/data-collected/ and docs.sentry.io/platforms/apple/data-management/apple-privacy-manifest.

### Supabase (auth module, off by default)
- Supabase publishes no label guidance. With `features.auth` on, add email address, user id and user content (cloud backups), linked to identity, purpose app functionality.

### expo-updates (EAS Update)
Once `app.easProjectId` is set, expo-updates asks `u.expo.dev` for updates at launch, before an optIn consent answer, and sends a persistent EAS client id. Expo's own privacy manifest covers it; mention it in the privacy policy if you ship updates, and treat it as service data for the labels (not linked to identity, not tracking).

## What changes when modules are enabled
- `features.auth`: adds Email, User ID and User content (backups) as collected and linked to identity; RevenueCat purchases become linked to identity; account deletion becomes mandatory (App Store 5.1.1(v), Google Play).
- `features.remotePush`: adds the device push token (Identifiers, Device ID, App functionality, linked to the account) stored in Supabase.
- `features.analytics: false` or `crashReporting: false`: remove the matching rows. Device ID (App functionality) and Coarse location (Analytics) stay, because RevenueCat needs them on its own.
- `privacy.consentMode: 'none'` removes the user's choice; keep the defaults off if you want to answer "optional" on Play.

## Privacy manifest (iOS)
`ios.privacyManifests` in `app.config.ts` (data in `src/config/privacy-manifest.ts`) lists the required-reason APIs of the app and its SDKs; `pnpm privacy:check` compares it with every package's own `PrivacyInfo.xcprivacy`. The app manifest declares no collected data types: SDK manifests declare theirs and this document holds the label answers.
