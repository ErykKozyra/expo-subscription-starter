# App Review: the first submission

A new developer account can get this answer to its first submission: "Guideline 2.1, Information Needed". It names no bug. App Review wants to see the app working on a real device and to know what it does, what it sells and which services it uses. Until you answer, the review does not move.

This page is based on one such request from December 2026. Apple may ask for other things, so read the message you get.

## What App Review asked for

1. A screen recording made on a physical iPhone with the current iOS. It starts on the home screen, before the app is opened, and shows the launch, the onboarding, the main features, a purchase and the paid features. An app with accounts also shows registration, sign-in and account deletion.
2. The purpose of the app and who it is for.
3. How to set the app up and how to reach its main features, the paid ones included.
4. The external services the app uses and what each one is for.
5. Differences between regions, if there are any.
6. Whether the app works in a regulated industry or shows material that belongs to someone else.
7. The in-app purchases: what each one unlocks, what stays free, and the product ids.

## Before you record

- Install the build from TestFlight. It must be the build attached to the version in review.
- The paywall only shows without an active subscription. In the `soft` mode it comes up by itself once, after onboarding, so use a fresh install. If you bought one in TestFlight earlier, cancel it and wait until it runs out.
- Start recording on the home screen, then open the app. A recording that starts inside the app can be sent back.
- Turn on a Focus mode so no notification appears.
- A system file picker or photo picker shows your own files. Prepare a folder or an album with only the sample files.
- Show the purchase to the end: the system sheet, the confirmation and the unlocked feature.

## Reply template

Replace the parts in square brackets. Put the same text into App Store Connect, App Review Information, Notes, so the next reviewer has it too. The short version for the first submission is `reviewNotes` in `store/en/listing.json`.

```text
Hello App Review Team,

Thank you for reviewing [App name] [version]. This reply refers to build [version] ([build number]), which is attached to the version. We have also added this information to the Notes field in App Review Information.

1. Screen recording
The recording is attached to this message. It was made on an [iPhone model] running iOS [iOS version], with the build installed from TestFlight. It starts with launching the app and shows the onboarding, [the main features], a sandbox purchase of [product name], [the paid features] and Settings. [The app has no account registration, no login and no user-generated content.]

2. Purpose and audience
[What the app does, who it is for and which problem it solves. Three or four sentences.]

3. Setup and main features
[No login and no setup are needed.]
- [How to get from the launch to each main feature, step by step.]
- [Where the paywall appears and how to close it.]
- [Each paid feature and where to find it.]
- [A sample file or sample data the reviewer needs, with a link.]

4. External services
- Apple In-App Purchase through RevenueCat: purchases and subscription status.
- Sentry: crash reports. Off until the user agrees, and the user can turn them off in Settings.
- TelemetryDeck: usage statistics without personal data. Same choice and same switch.
- Expo EAS Update: delivers app updates.
[- Supabase: optional account and cloud backup.]
The app shows no ads and does no tracking.

5. Regional differences
The app works the same in every region where it is offered[, in N languages]. Prices per storefront are set in App Store Connect.

6. Regulated industry and third-party material
[The app does not operate in a regulated industry and contains no third-party protected material.]

7. In-App Purchases
[Product name] unlocks [paid features]. [Free features] stay free. Options: [monthly subscription (product id), yearly subscription (product id) with a 7-day free trial]. Purchases can be restored in Settings, Restore purchases.

Best regards,
[Your name]
```

Remove the Sentry, TelemetryDeck, EAS Update or Supabase line if the feature is off in `src/config/app.ts`.
