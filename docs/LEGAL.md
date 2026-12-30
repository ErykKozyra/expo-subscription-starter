# Legal pages

The legal templates are provided as is, without any warranty, and they are not legal advice.

The pages in `legal/<language>/` (privacy, business information, account deletion, support) are written for one setup: a sole trader or a small business established in the European Union that sells an iOS subscription app worldwide through the App Store. For that setup they aim to cover what the law and Apple ask for, so you can publish them after you fill in your details and read them once. Every source below was read on 2026-12-14. Laws and vendor terms change, so check the sources again before a release.

## How the text follows the app

`pnpm legal:build` fills `{{name}}` from `src/config/app.ts` and keeps or drops `{{#if name}}...{{/if}}` blocks (`scripts/lib/legal.ts`). Most of the text changes by itself when you change the config:

| Condition | Comes from | What appears |
| --- | --- | --- |
| `auth` | `features.auth` | account and cloud backup (Supabase), account deletion link |
| `remotePush` | `features.remotePush` | push notifications (Expo, Apple) |
| `analytics` | `features.analytics` | usage statistics (TelemetryDeck), the install ID at RevenueCat |
| `crashReports` | `features.crashReporting` | crash reports (Sentry) |
| `optIn`, `optOut`, `consentNone` | `privacy.consentMode` | consent or legitimate interest as the legal basis, and where to switch it off |
| `privacySwitches` | consent mode and the two flags above | the Settings, Privacy hints |
| `updates` | `app.easProjectId` is set | app updates (EAS Update) |
| `expo` | `updates` or `remotePush` | Expo in the list of recipients |
| any business info field | `app.legal.businessInfo` | the line or section is hidden while the field is empty |

`scripts/__tests__/legal.test.ts` renders every page in every language with every flag combination, with the optional fields empty and filled, and fails on an unknown name, an unbalanced block or a heading without text.

## Requirements and where they are covered

### Privacy (GDPR, ePrivacy, LGPD)

| Requirement | Source | Covered in |
| --- | --- | --- |
| Name and contact of the controller | [GDPR Art. 13(1)(a)](https://eur-lex.europa.eu/eli/reg/2016/679/oj) | privacy: "Who is responsible" |
| Contact of the data protection officer, where you have one | GDPR Art. 13(1)(b) | privacy, `dataProtectionOfficer` |
| EU or UK representative when you are established outside the EU or the UK | GDPR Art. 27, [UK GDPR Art. 27](https://www.legislation.gov.uk/eur/2016/679/article/27) | privacy, `representative` |
| Purpose and legal basis of each processing | GDPR Art. 13(1)(c) | privacy: a "Legal basis" line in each section |
| The legitimate interest, where Art. 6(1)(f) is the basis | GDPR Art. 13(1)(d) | the same lines |
| Recipients | GDPR Art. 13(1)(e) | each section and "Recipients and transfers outside the EU" |
| Transfers outside the EU, the safeguard and how to get a copy | GDPR Art. 13(1)(f), Art. 45, Art. 46 | "Recipients and transfers outside the EU" |
| Retention period or the criteria for it | GDPR Art. 13(2)(a) | a "Retention" line in each section |
| Rights: access, rectification, erasure, restriction, portability, objection | GDPR Art. 13(2)(b) | "Your rights" |
| Withdrawal of consent | GDPR Art. 13(2)(c), Art. 7(3) | consent blocks (`optIn`), push notifications, "Your rights" |
| Complaint to a supervisory authority | GDPR Art. 13(2)(d), Art. 77 | "Your rights", with the [EDPB list of authorities](https://www.edpb.europa.eu/about-edpb/about-edpb/members_en) |
| Whether data is required, and the consequences | GDPR Art. 13(2)(e) | "Do you have to provide data?" |
| Automated decisions and profiling | GDPR Art. 13(2)(f), Art. 22 | the same section (there are none) |
| Clear and plain language; answer within one month | GDPR Art. 12(1), 12(3) | whole page; "Your rights" |
| Right to object, shown clearly and separately | GDPR Art. 21(1) and 21(4) | bold "Right to object" paragraph |
| Children's consent age (16, or down to 13 by national law) | GDPR Art. 8 | "Children" (not directed at children, nobody is asked for a date of birth) |
| Age range in the app: Texas, Utah, Louisiana, California and the countries Apple adds | [Apple, Declared Age Range](https://developer.apple.com/documentation/declaredagerange) | "Children": the app asks the iPhone only where Apple says a law applies (`src/lib/age`), and says what changes for somebody under 13 |
| Consent before storing or reading information on the device, unless strictly necessary | [ePrivacy Directive Art. 5(3)](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02002L0058-20091219), Germany [§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html) | usage statistics and crash reports; see "Consent modes" below |
| SDKs that make the device send stored information, and unique identifiers, are within Art. 5(3) | [EDPB Guidelines 2/2023 v2](https://www.edpb.europa.eu/our-work-tools/documents/public-consultations/2023/guidelines-22023-technical-scope-art-53-eprivacy_en), paras. 33, 34 and 63 | see "Consent modes" |
| First-party analytics are not exempt from consent | [WP29 Opinion 04/2012](https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf), section 4.3 | see "Consent modes" |
| EU-U.S. transfers to certified companies | [Commission Implementing Decision (EU) 2023/1795](https://eur-lex.europa.eu/eli/dec_impl/2023/1795/oj) | Sentry and Expo lines (both state DPF participation in their privacy policies) |
| Brazil: information to the data subject, legal bases, rights, encarregado, transfers, scope | [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) Art. 3, 7, 9, 18, 33, 41 | pt-BR privacy page: LGPD bases next to GDPR bases, Art. 18 rights, ANPD, `dataProtectionOfficer` as encarregado |

What each service receives was read from the code (`src/lib/analytics`, `src/lib/errors`, `src/lib/purchases`, `src/modules/auth`, `src/modules/push`, `supabase/functions`, `expo-updates`) and checked against the vendors' pages:

| Service | Role and location | Transfer safeguard | Source |
| --- | --- | --- | --- |
| Apple (App Store, payments, Sign in with Apple) | independent controller; Apple Distribution International Ltd., Ireland, for the EEA | EU standard contractual clauses to Apple Inc. | [Apple Privacy Policy](https://www.apple.com/legal/privacy/en-ww/) |
| RevenueCat | processor; RevenueCat, Inc., USA, on AWS | EU standard contractual clauses in the DPA | [RevenueCat DPA](https://www.revenuecat.com/dpa/) |
| TelemetryDeck | TelemetryDeck GmbH, Germany, hosted in the EU; its agreement says it is not a processor because it only keeps anonymous data | no transfer | [TelemetryDeck DPA](https://telemetrydeck.com/dpa/), [hosting](https://docs.telemetrydeck.com/articles/hosting-solutions/), [anonymization](https://docs.telemetrydeck.com/articles/anonymization-how-it-works/) |
| Sentry | processor; Functional Software, Inc., USA; EU region in Frankfurt; errors kept 30 or 90 days by plan | EU-U.S. DPF and standard contractual clauses | [privacy](https://sentry.io/privacy/), [DPA](https://sentry.io/legal/dpa/), [data region](https://docs.sentry.io/organization/data-storage-location/), [retention](https://docs.sentry.io/security-legal-pii/security/data-retention-periods/) |
| Supabase (auth module) | processor; Supabase, Inc., USA; project region chosen by you | EU standard contractual clauses | [privacy](https://supabase.com/privacy), [DPA](https://supabase.com/legal/dpa), [regions](https://supabase.com/docs/guides/platform/regions) |
| Expo (EAS Update, push) | 650 Industries, Inc., USA; push contents are not stored beyond delivery | EU-U.S. DPF | [privacy](https://expo.dev/privacy), [push FAQ](https://docs.expo.dev/push-notifications/faq/) |

### App Store

| Requirement | Source | Covered in |
| --- | --- | --- |
| Privacy policy link in App Store Connect and inside the app; the policy names the data, every use, third parties with equal protection, retention and deletion, and how to withdraw consent | [App Review Guideline 5.1.1(i)](https://developer.apple.com/app-store/review/guidelines/) | privacy page; links on the paywall, in Settings, Legal and in the store listing (`pnpm store:check`) |
| Consent for collecting user or usage data, even anonymous; legitimate interest only with full GDPR compliance | Guideline 5.1.1(ii) | see "Consent modes" |
| Account deletion inside the app when the app creates accounts | Guideline 5.1.1(v) | auth module, account deletion page |
| Subscription apps link the Terms of Use and the Privacy Policy in the app and in the metadata | Guideline 3.1.2(c), [Apple subscriptions page](https://developer.apple.com/app-store/subscriptions/) | `docs/PAYWALL-CHECKLIST.md`, `LegalLinks.tsx`, store listing |
| Privacy labels include the data that third-party SDKs collect; IP address use is declared by what you do with it | [App privacy details](https://developer.apple.com/app-store/app-privacy-details/) | `docs/PRIVACY-LABELS.md` |
| Children's apps and the Kids category | Guidelines 1.3 and 5.1.4 | out of scope (see below) |

### Business information and consumer rules

| Requirement | Source | Covered in |
| --- | --- | --- |
| Germany: name, address, quick electronic contact including email, legal form and representative of a company, register and number, VAT ID, supervisory authority for licensed activities | [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html) | business information: `name`, `address`, `email`, `legalForm`, `representedBy`, `register`, `vatId`, `supervisoryAuthority`, `phone` |
| Germany: say whether you take part in consumer dispute resolution; businesses with 10 or fewer employees on December 31 of the year before are exempt from that statement | [§ 36 VSBG](https://www.gesetze-im-internet.de/vsbg/__36.html) | business information: "Purchases and consumer disputes" (says you do not take part) |
| France: name (with "EI" for a sole trader), address, email, phone, RCS or RNE number, VAT number, the website host's name, address and phone | [LCEN Art. 1-1, as summarised by Service-Public](https://entreprendre.service-public.gouv.fr/vosdroits/F37351) | `name`, `phone`, `register`, `vatId`, `websiteHost` |
| Spain: name, address, email and another direct contact, register data, tax number, authorising authority | [LSSI Art. 10](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758) | `name`, `address`, `email`, `phone`, `register`, `vatId`, `supervisoryAuthority` |
| Netherlands: name and address as registered, email, phone, KvK number, VAT number | [ACM: bedrijfsgegevens vermelden](https://www.acm.nl/nl/verkoop-aan-consumenten/consumenten-informeren/bedrijfsgegevens-vermelden) | `name`, `address`, `email`, `phone`, `register`, `vatId` |
| Poland: email, name, address; licence and authority where needed; NIP | [UŚUDE Art. 5](https://eli.gov.pl/api/acts/DU/2024/1513/text.html) | `name`, `address`, `email`, `supervisoryAuthority`, `vatId` |
| Who sells: Apple Distribution International Ltd. is the merchant of record for EU customers; 14-day withdrawal through Apple's Purchase History | [Apple Media Services Terms (Ireland)](https://www.apple.com/legal/internet-services/itunes/ie/terms.html) | business information, support |
| Refunds go through Apple | [Apple Support: request a refund](https://support.apple.com/en-us/118223) | support |
| No link to the EU ODR platform: the platform is discontinued and its regulation repealed from July 20, 2025 | [Regulation (EU) 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228/oj) | nothing to show; do not add the old link |
| California: the CCPA applies only above $26,625,000 revenue, or 100,000 California residents' data bought, sold or shared, or half of revenue from selling or sharing it | [CPPA FAQ](https://cppa.ca.gov/faq.html) | not covered; a small app without data sales stays under the thresholds |

Italy: the pages show the VAT number (Partita IVA) through `vatId`. The rule that asks for it on the home page of a website (Art. 35 DPR 633/1972) could not be opened at its official source on 2026-12-14, so it is not listed as checked.

## What you fill in yourself

- `app.legal.businessInfo` in `src/config/app.ts`. Always: `name`, `address`, `email`. Usually `vatId` (or your tax number if you have no VAT ID). The rest only where your country or legal form needs it (tables above). Empty fields are hidden. `supportEmail` too.
- Sentry: create the project in the EU region. In the project settings (Security & Privacy) turn on "Prevent Storing of IP Addresses" and add the advanced data scrubbing rule `[Remove] [Anything] from [$user.geo.**]`, because Sentry derives a location from the IP address even when it does not store the address ([server-side scrubbing](https://docs.sentry.io/security-legal-pii/scrubbing/server-side-scrubbing/)). The privacy page says both are done.
- Supabase (auth module): a project in an EU region. If you send sign-in codes through your own SMTP provider, add that provider to the privacy page.
- Sign in with Apple (auth module): Guideline 5.1.1(v) asks you to revoke the user's Apple tokens when the account is deleted. The starter does not do this yet. The extension point and the steps are in `src/modules/auth/README.md`; until you add it, the deletion screen and the account deletion page tell the user how to stop Sign in with Apple themselves.
- Your web host and your email provider: the page says that they process data outside the EU only under an adequacy decision or the standard contractual clauses. Check both; for companies in the USA there is the [Data Privacy Framework list](https://www.dataprivacyframework.gov/list).
- Data processing agreements with RevenueCat, Sentry and Supabase. Accept TelemetryDeck's agreement too; it says TelemetryDeck is not a processor.
- Anything the code does not do yet: a new SDK, a new analytics property with user text, `Sentry.setUser`, a RevenueCat subscriber attribute, web purchases. Each needs a line in the privacy page and in `docs/PRIVACY-LABELS.md`.
- Before each release: check that the EU-U.S. adequacy decision is still in force and that the vendors still state the same safeguards.
- Then remove the `> TEMPLATE, review before publishing` line from each page (`pnpm legal:build` warns until you do).

## What the templates do not cover

- A business established outside the EU. You need your own home-country rules and an EU representative (GDPR Art. 27); the `representative` field only prints the name.
- Android and Google Play: other seller, refunds, data safety form and policies.
- Apps for children or in the Kids category, and any app that asks for a date of birth or for the consent of a parent itself. The template reads only the age range the iPhone declares.
- Special categories of data (health, biometrics, religion and the other Art. 9 GDPR types) and data about criminal convictions.
- Advertising, App Tracking Transparency, tracking SDKs, selling or sharing data.
- Your own terms of use. The default Terms link is Apple's standard EULA. A Polish service provider must also publish its own terms of service (regulamin, [UŚUDE Art. 8](https://eli.gov.pl/api/acts/DU/2024/1513/text.html)); put them in `legal/<language>/terms.md`.
- Features that let users publish or share content with other people.
- Purchases outside the App Store (web checkout, external payment links).
- Consumer dispute rules outside Germany. The dispute sentence follows § 36 VSBG; your country may oblige you to name a dispute resolution body. France also asks some websites to name a publication director (Service-Public page above).
- Brazil: whether a small business may skip the encarregado (LGPD Art. 41 § 3 lets the ANPD allow it) and which LGPD Art. 33 mechanism each provider uses for transfers out of Brazil. Neither could be confirmed at the source.
- California's CalOPPA, Canada, Australia and other countries' privacy laws.

## Consent modes

What the app stores on the device and sends:

- RevenueCat: an anonymous app user ID, and the identifier for vendor that iOS provides. The SDK sends both at every start, also for people who never buy. The app user ID is needed to give the user the subscription they buy, which fits the "strictly necessary for a service explicitly requested" exception of Art. 5(3).
- TelemetryDeck: a random install ID stored in MMKV, read for every event, hashed and sent, and also set as a RevenueCat attribute to join usage with purchases.
- Sentry: the SDK reads device details (model, iOS version, memory) and sends them with each report.
- EAS Update (when `app.easProjectId` is set): a random client ID stored on the device and sent with every update check, used to roll out updates to a share of devices.

Assessment, based on Art. 5(3), § 25 TDDDG, EDPB Guidelines 2/2023, WP29 Opinion 04/2012 and Guideline 5.1.1(ii):

| Mode | What happens | Assessment for EU users |
| --- | --- | --- |
| `optIn` (default) | A choice screen before onboarding; nothing that talks to a third party starts before the answer; both switches start off | Meets Art. 5(3) for analytics and crash reports and the consent rule of Guideline 5.1.1(ii). The privacy page names consent as the legal basis. Fewer users send statistics. |
| `optOut` | Analytics and crash reports start at the first launch and can be switched off in Settings, Privacy | The install ID is stored and the first events are sent before any consent. Analytics are not "strictly necessary" for the user (WP29 04/2012), and TelemetryDeck's anonymity does not matter for Art. 5(3), which covers any information on the device. This does not meet Art. 5(3) or § 25 TDDDG for EU users. Crash reports are less clear-cut, but no exception covers them either. It also reads against Guideline 5.1.1(ii). The privacy page names legitimate interest, which is a GDPR basis only; it does not replace the ePrivacy consent. |
| `none` | No switches; the config defaults decide | With analytics or crash reports on, EU users have no choice at all. Use it only with both flags off. |

The starter ships with `optIn` for this reason. Switch to `optOut` (`privacy.consentMode: 'optOut'`) only for an app that is not offered to users in the EU; the privacy pages change their wording by themselves. France allows some audience measurement without consent under strict conditions, mainly anonymous statistics for the service itself ([Service-Public on trackers](https://entreprendre.service-public.fr/vosdroits/F31228)), but the RevenueCat join for purchase attribution goes beyond plain audience measurement. The EAS Update client ID is a judgment call: it serves the delivery of updates, but the rollout bucketing is not something the user asked for. The starter treats it as part of delivering the app and names it in the privacy page.
