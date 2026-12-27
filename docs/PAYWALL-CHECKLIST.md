# Paywall checklist

Run this for every paywall before you submit a build, and for each language the app ships. The starter's own screens (the code paywall in `src/features/paywall/CustomPaywall.tsx` and the offline/unavailable screen) are built to follow it, so with `paywallUi: 'code'` you check your products, your texts and your changes. With `paywallUi: 'revenuecat'` you check every item on every dashboard paywall, because no test here sees it. Rules come from App Review Guideline 3.1.2 and the Paid Apps Agreement (Schedule 2). Re-read the current guideline text before each release: Apple changes it.

## What every paywall must show
- [ ] Subscription name (the product's display name, not an internal id). It opens the renewal terms; the cards carry the short names from the app's own translations.
- [ ] Period of each plan (weekly, monthly, yearly), taken from the store product.
- [ ] Full renewal price, from the store product's localized price string. Never typed into the template or the translation.
- [ ] Free trial length and the exact price billed after the trial ("7 days free, then $39.99 per year"). Someone who has used the trial sees the price without it.
- [ ] A sentence that the subscription renews automatically until it is cancelled, and where to cancel (Apple Account settings, at least 24 hours before the period ends).
- [ ] Restore Purchases, Terms of Use and Privacy Policy links visible on the paywall itself, not behind a menu. In the RevenueCat paywall editor set Terms to `app.legal.termsUrl` and Privacy to the per-language `app.legal.privacyUrl` of each localization.
- [ ] A trial timeline: today full access, a reminder before the trial ends, the billing date with the price.

## Visual hierarchy
- [ ] The billed amount is the most prominent price on screen.
- [ ] Per-week or per-month breakdowns and savings badges are smaller and visually subordinate to the billed amount.
- [ ] The free trial is never more prominent than the billed amount.
- [ ] The close button is reachable on every paywall of the `soft` and `feature` modes. A `hard` paywall has no close button but keeps Restore.

## Packages and offers
- [ ] No free-trial toggle. A trial plan and a no-trial plan are separate packages.
- [ ] No trial shorter than 5 days (users do not get a real try-out).
- [ ] Yearly plan with the 7-day trial is the highlighted one; monthly has no trial or a shorter one.
- [ ] A promotional offer sits in the Customer Center cancellation flow only. The "Cancel subscription" row in Settings goes straight to the system subscription page with no retention offer in between.

## Localization
- [ ] The paywall is localized in every shipped language (`languages` in `src/config/app.ts`). Renewal and cancellation wording is translated, never left in English.
- [ ] Texts survive strings 40 percent longer than English (German, French, Dutch, Polish): no clipped price, no hidden legal line. Check with the largest Dynamic Type size and the debug pseudo-locale.
- [ ] Subscription display names and descriptions are localized in App Store Connect for every shipped language.

## Behavior
- [ ] Purchase, Restore and cancel (closing the payment sheet) each end in a clear state: access granted, a translated message, or back on the paywall. A purchase that waits for approval (Ask to Buy) says so, and unlocks once it is approved.
- [ ] Offline with no cached entitlement shows the translated offline state with Retry and Restore, never a spinner that does not end.
- [ ] Prices are checked per storefront in App Store Connect (especially Japan, Brazil and Mexico, where automatic tiers may not fit).
- [ ] Sandbox purchase tested on a device with a sandbox account, including a restore on a second device.

## Where this is enforced in the starter
- Store price strings only: `plan.priceString` from `src/lib/purchases` (never formatted by the app for RevenueCat builds).
- Trial only for those who can still get it: `src/lib/purchases/revenuecat.ts` asks the store. No answer means no trial on screen.
- Hierarchy and legal block: `CustomPaywall.tsx` (billed price `text-lg font-semibold`, breakdown `text-xs` muted), `paywall-renewal-terms`, `LegalLinks.tsx`.
- Offline and unavailable state: `PaywallUnavailable.tsx`.
- Cancel row: `src/features/settings/SubscriptionSection.tsx`.
