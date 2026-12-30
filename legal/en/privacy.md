> TEMPLATE, review before publishing

# Privacy Policy

This policy explains which personal data {{appName}} and this website process, why, on which legal basis, for how long, and what your rights are.

## Who is responsible

The controller under the EU General Data Protection Regulation (GDPR) is {{businessName}}, {{businessAddressInline}}. For any question about your data, write to {{businessEmail}}.
{{#if dataProtectionOfficer}}
Data protection officer: {{dataProtectionOfficer}}
{{/if}}
{{#if representative}}
Our representative (Art. 27 GDPR): {{representative}}
{{/if}}

## In short

- What you create in the app stays on your device{{#if auth}}, unless you sign in and make a cloud backup{{/if}}.
- You can use the app without an account.
- There are no ads. We do not use advertising identifiers, we do not track you across apps or websites of other companies, and we do not sell your data.
{{#if privacySwitches}}
- You decide in Settings, Privacy what the app may send.
{{/if}}

## Data on your device

The content you create is stored only on your device, and we cannot see it. Backups that you export are files under your control. Your settings and any reminders are stored on your device too. iOS shows reminders without any server.

## Purchases

You buy subscriptions from Apple through the App Store. Apple handles payment, billing, cancellation and refunds under its own terms and privacy policy. In the European Union, the seller is Apple Distribution International Ltd. We never receive your payment details.

To check your subscription and unlock the app, we use RevenueCat (RevenueCat, Inc., USA). The app connects to RevenueCat when it starts, also when you have not bought anything. RevenueCat receives:

- a random app user ID that the app creates and stores on your device{{#if auth}} (your account ID instead, once you sign in){{/if}}
- the purchase data that Apple provides for this app: products, prices, dates, trial and renewal status
- the identifier that iOS gives to all apps of one developer on your device (identifier for vendor)
- technical data such as your IP address, device type, iOS and app version, language and country
{{#if analytics}}
- the hashed install ID from the usage statistics, while they are on (see below)
{{/if}}

RevenueCat also shows us totals: how many people started the app, in which countries, and what was bought.

**Legal basis:** performance of the contract with you (Art. 6(1)(b) GDPR). Without this data we cannot give you the subscription you paid for. For the totals it is our legitimate interest in knowing how the app sells (Art. 6(1)(f) GDPR). RevenueCat processes the data on our behalf (Art. 28 GDPR).
**Retention:** as long as you use the app. We delete your RevenueCat record when you ask us, unless the law requires us to keep it.

{{#if analytics}}
## Usage statistics

To learn which parts of the app people use and where they get stuck, the app sends usage statistics to TelemetryDeck (TelemetryDeck GmbH, Germany; hosted in the EU).

- **What is sent:** events such as "screen opened" or "purchase completed" with fixed values and numbers, the time, a random session ID, and your app language and region setting. Never your content, your name, your email address or an advertising identifier.
- **Install ID:** a random ID that the app creates and stores on your device. The app hashes it before sending, and TelemetryDeck hashes it again with its own secret value. TelemetryDeck states that it cannot identify you from the data it keeps.
- **Link to purchases:** RevenueCat also receives the hashed install ID, so we can see which steps in the app lead to a purchase.
- Your IP address reaches TelemetryDeck's server with each transfer, as with any internet connection.

{{#if optIn}}
**Legal basis:** your consent (Art. 6(1)(a) GDPR). Storing the install ID on your device also needs your consent (Art. 5(3) of the ePrivacy Directive 2002/58/EC and the national laws based on it). The app creates no install ID and sends nothing until you agree on the first screen. You can withdraw your consent at any time in Settings, Privacy. This does not affect the lawfulness of what was sent before.
{{/if}}
{{#if !optIn}}
**Legal basis:** our legitimate interest in improving the app, its onboarding and its subscription offer (Art. 6(1)(f) GDPR). {{#if optOut}}Usage statistics are on until you switch them off in Settings, Privacy.{{/if}}{{#if consentNone}}This version of the app has no switch for usage statistics.{{/if}}
{{/if}}
{{#if !consentNone}}
When you switch usage statistics off, statistics that were not sent yet are deleted from your device, and the install ID is removed from RevenueCat.
{{/if}}
**Retention:** TelemetryDeck keeps the statistics in a form that it states can no longer be linked to you. We use them for as long as we offer the app.

{{/if}}
{{#if crashReports}}
## Crash reports

When the app crashes or hits an error, it sends a crash report to Sentry (Functional Software, Inc., USA). We store the reports in Sentry's EU data region (Frankfurt, Germany).

- **What is sent:** the error and where it happened in the code, the app version and language, the device model, the iOS version, technical details such as free memory, and the screens opened just before the error. Text that could come from your content is removed before sending. No screenshots, no account ID, no email address.
- Sentry receives your IP address with each report. We have set Sentry not to store it.

{{#if optIn}}
**Legal basis:** your consent (Art. 6(1)(a) GDPR; for reading and storing data on your device also Art. 5(3) of the ePrivacy Directive). The app sends no crash reports until you agree on the first screen. You can withdraw your consent at any time in Settings, Privacy. This does not affect the lawfulness of what was sent before.
{{/if}}
{{#if !optIn}}
**Legal basis:** our legitimate interest in finding and fixing errors (Art. 6(1)(f) GDPR). {{#if optOut}}Crash reports are on until you switch them off in Settings, Privacy.{{/if}}{{#if consentNone}}This version of the app has no switch for crash reports.{{/if}}
{{/if}}
Sentry processes the reports on our behalf (Art. 28 GDPR).
**Retention:** Sentry deletes crash reports after 90 days at the latest.

{{/if}}
{{#if updates}}
## App updates

When the app starts, it asks the update server of Expo (650 Industries, Inc., USA) whether a newer version of the app's code is available. The request contains a random ID stored on your device (it lets an update reach a share of devices first), the platform and the app version. Expo sees your IP address.

**Legal basis:** our legitimate interest in delivering fixes quickly and safely (Art. 6(1)(f) GDPR). We use this data for nothing else and do not store it ourselves.

{{/if}}
{{#if auth}}
## Account and cloud backup

An account is optional. If you sign in, we use Supabase (Supabase, Inc., USA; our project stores its data in the EU) for the account and your cloud backups.

- **What we store:** your email address, your name if you sign in with Apple and share it, a user ID, your app language, and your latest 5 cloud backups. A cloud backup contains the content of the app. With Sign in with Apple, you can share a private relay address instead of your real email address.
- We send sign-in codes to your email address. Supabase sees your IP address when the app connects to it.

**Legal basis:** performance of the contract with you (Art. 6(1)(b) GDPR): you asked for an account and cloud backups. Supabase processes the data on our behalf (Art. 28 GDPR).
**Retention:** until you delete your account. Deleting it removes your account, your profile{{#if remotePush}}, your push tokens{{/if}} and all cloud backups. How: [Delete your account]({{accountDeletionUrl}}).

{{/if}}
{{#if remotePush}}
## Push notifications

Only if you switch on push notifications in Settings, Account and allow them in iOS. The app then gets a push token from Expo (650 Industries, Inc., USA), which works with Apple's push service, and stores it with your user ID and app language in our Supabase project. We send notifications through Expo, which passes them to Apple.

**Legal basis:** your consent (Art. 6(1)(a) GDPR). You can withdraw it at any time by switching push notifications off in Settings, Account.
**Retention:** we delete the token when you switch push notifications off, sign out or delete your account, or when the push service reports that it is no longer valid.

{{/if}}
## Emails to us

When you write to us, we use your email address and your message to answer you. When you write from the app, it fills in its version, your device model, your iOS version and your language. You see it before you send it and you can delete it.

**Legal basis:** performance of the contract (Art. 6(1)(b) GDPR) for questions about your purchase{{#if auth}} or account{{/if}}, otherwise our legitimate interest in answering you (Art. 6(1)(f) GDPR).
**Retention:** until your request is resolved and no follow-up questions are to be expected.

## This website

These pages set no cookies and contain no analytics. To deliver the pages, our web host processes your IP address in its server logs{{#if websiteHost}} (host: {{websiteHost}}){{/if}}. Legal basis: our legitimate interest in a secure website (Art. 6(1)(f) GDPR).

## Recipients and transfers outside the EU

- Apple Distribution International Ltd. (Ireland) for purchases, as an independent controller. Apple transfers data to Apple Inc. in the USA under the EU standard contractual clauses.
- RevenueCat, Inc. (USA): transfers under the EU standard contractual clauses.
{{#if analytics}}
- TelemetryDeck GmbH (Germany): no transfer outside the EU.
{{/if}}
{{#if crashReports}}
- Functional Software, Inc. (Sentry, USA): data stored in the EU. Sentry is certified under the EU-U.S. Data Privacy Framework (adequacy decision of the European Commission) and also uses the EU standard contractual clauses.
{{/if}}
{{#if auth}}
- Supabase, Inc. (USA): data stored in the EU, transfers under the EU standard contractual clauses.
{{/if}}
{{#if expo}}
- 650 Industries, Inc. (Expo, USA): certified under the EU-U.S. Data Privacy Framework.
{{/if}}
- Our web host and our email provider: if they process data outside the EU, they do so under an adequacy decision of the European Commission or the EU standard contractual clauses.

You can ask us for a copy of the standard contractual clauses at {{businessEmail}}.

## Your rights

You have the right to:

- access your data and get a copy (Art. 15 GDPR)
- have wrong data corrected (Art. 16 GDPR)
- have your data deleted (Art. 17 GDPR)
- restrict the processing (Art. 18 GDPR)
- receive your data in a common machine-readable format (Art. 20 GDPR)
- withdraw a consent at any time, with effect for the future (Art. 7(3) GDPR)
- lodge a complaint with a data protection supervisory authority, in particular in the EU country where you live or work or where the infringement took place (Art. 77 GDPR). [List of the EU authorities](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en)

**Right to object (Art. 21 GDPR):** where we process your data based on our legitimate interest, you can object at any time on grounds relating to your particular situation. {{#if privacySwitches}}For usage statistics and crash reports, the switches in Settings, Privacy do this at once. {{/if}}To object, write to {{businessEmail}}.

Most of the data described here is not linked to your name or email address. To find your records, we may ask you for details, such as the date of a purchase. We answer within one month.

## Do you have to provide data?

No. You do not need to give us any personal data to use the app. Without the purchase data, though, we cannot provide a subscription{{#if auth}}, and without an email address or Sign in with Apple you cannot create an account{{/if}}. We do not make decisions based solely on automated processing, including profiling, that have legal or similarly significant effects on you (Art. 22 GDPR).

## Children

The app is not directed at children. It asks nobody for a date of birth.

In some places, such as Texas and California, the law tells us to check the age range of the person using the app. Only there does the app ask the iPhone for it. The iPhone gives just the range that belongs to the Apple Account, for example “under 13”, and never the date of birth. In some countries it first asks you whether it may share the range. The app uses the range only to follow these laws, does not store it and does not send it to us.

{{#if privacySwitches}}
If the iPhone says that this person is under 13, the app does not ask about usage statistics and crash reports and sends neither. It also does not open the subscription offer by itself and does not ask for a rating. About such a person, the companies named in this policy receive only the other data described above. Beyond that, we do not knowingly collect data about children under 13.
{{/if}}
{{#if !privacySwitches}}
If the iPhone says that this person is under 13, the app does not open the offer of {{appName}} Pro by itself and does not ask for a rating. About such a person, the companies named in this policy receive only what is described above. Beyond that, we do not knowingly collect data about children under 13.
{{/if}}

## Users outside the EU

If you live in the United Kingdom, the UK GDPR gives you the same rights, and you can also complain to the UK data protection regulator. Wherever you live, you can use the rights above by writing to {{businessEmail}}.

## Changes

We update this policy when the app, our service providers or the law change. The current version is always on this page.
