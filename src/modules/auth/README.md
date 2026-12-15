# Auth module (optional, off by default)

Switch on with `features.auth` in `src/config/app.ts` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the publishable key, not the legacy anon key). **A flag change needs a new native build** (the Sign in with Apple entitlement is added at prebuild). Server side: [supabase/README.md](../../../supabase/README.md).

The app never requires an account. Signing in is an optional extra in Settings, Account: Sign in with Apple, or an emailed 6-digit code (the email template is localized in every shipped language, `supabase/templates/otp.html`).

## What is in it

| File | Job |
| --- | --- |
| `supabase.ts` | the Supabase client (`getSupabase()`, `null` while the flag or keys are off), auto refresh tied to the app state |
| `session-storage.ts` | session storage: encrypted MMKV, key in secure-store |
| `apple.ts` | Sign in with Apple with a hashed nonce |
| `index.ts` | auth state, email code, sign-out; RevenueCat `logIn` and `logOut` on sign-in and sign-out |
| `cloud-backup.ts` | upload the backup JSON to a private bucket per user and restore the latest (no real-time sync) |
| `delete-account.ts` | calls the `delete-account` edge function, then signs out locally |
| `AccountSection.tsx`, `SignInScreen.tsx`, `DeletedScreen.tsx` | UI (settings adapter and branded screens) |

The module is loaded lazily: with the flag off its code, and the URL polyfill it needs, never run.

## Account deletion

Settings, Account, Delete account. If the user has an active subscription the dialog says that billing continues through Apple and offers the subscription management page. The edge function then deletes the cloud backup files, the `push_tokens` and `profiles` rows and the auth user; the app clears local auth state, logs RevenueCat out and shows a confirmation screen. Google Play also needs a public account deletion page: `app.legal.accountDeletionUrl` (built by `pnpm legal:build` when `features.auth` is on).

### Apple token revocation (not automated)

Apple asks apps that offer Sign in with Apple to revoke the user's tokens when the account is deleted. Doing that reliably means: send `credential.authorizationCode` to the server at sign-in, exchange it with Apple (`https://appleid.apple.com/auth/token`) for a refresh token using a client secret signed with the Sign in with Apple key (.p8), store that refresh token server-side only, and call `https://appleid.apple.com/auth/revoke` from `delete-account` before the auth user is deleted. The starter does not ship this: it needs an Apple developer key and a real Apple account to verify, and unverified revocation code is worse than none. Both extension points are marked in `apple.ts` and `supabase/functions/delete-account/index.ts`.

Until it is added, account deletion removes all data on our side (auth user, profile, push tokens, cloud backups), and the user can revoke the app's Apple access themselves: iOS Settings, [your name], Sign-In & Security, Sign in with Apple, [app], Stop Using Apple ID. The deletion confirmation screen and the account deletion page mention this step.

## Adding another login provider

Guideline 4.8 requires an equivalent login option that limits data to name and email, lets users hide their email and does no ad tracking. Sign in with Apple satisfies this, so keep it when adding any third-party login (there is a comment in `apple.ts` where Google would go).
