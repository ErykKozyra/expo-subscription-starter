# Remote push (optional, off by default)

Switch on with `features.remotePush` in `src/config/app.ts` (it requires `features.auth`). A flag change needs a new native build: the `aps-environment` entitlement is only added to the iOS app when the flag is on (`app.config.ts` passes it to the `expo-notifications` plugin).

## Remote push or local notifications?

- **Local notifications** (core, no server, `src/lib/notifications`): reminders the app can compute itself, such as the trial reminder, a daily habit reminder or "your timer is done". They work offline, need no account and send nothing to a server. Use them first.
- **Remote push** (this module): something happens on a server or to another person and the app is closed: a message, a shared item, a sale. It needs an account, a stored token and a server that sends. Do not use it for a reminder the app could schedule itself.

## What it does

1. The user switches "Push notifications" on in Settings, Account (an explicit action, never at launch). The app asks for permission, gets an Expo push token (`getExpoPushTokenAsync` with `app.easProjectId`, so run `eas init` first) and stores it in `push_tokens` for the signed-in user with the current app language.
2. The token row is removed when the user switches the setting off and before sign-out (while the session still allows it). Account deletion removes all tokens.
3. When the app language changes, the stored language is updated, so the server sends messages in the user's language.
4. A notification tap opens an in-app route: the notification's `data.url` (for example `/settings`) is pushed on Expo Router. Only in-app paths from a short allowlist (`PUSH_ROUTES` in `link.ts`, unit tested) are followed: a push can never open another scheme or host, or a route that claims something such as `/account/deleted`. Taps are handled once the navigator is mounted and the gate is home.

## Example edge function

`supabase/functions/send-push` sends a localized test message to the caller's own devices through the Expo Push Service and deletes tokens that Expo reports as invalid (`DeviceNotRegistered`). Copy it for real messages: change who may trigger it (here: the signed-in user for their own tokens), keep the invalid token cleanup.

## Not covered

No E2E test (simulators do not receive real pushes), no Android setup (FCM credentials), no rich notifications, no topics or segments. APNs key setup is in docs/SETUP.md.
