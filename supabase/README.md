# Supabase (auth module)

Backend for `features.auth`: profiles, push tokens, the private `backups` bucket and the `delete-account` edge function. Only needed when `features.auth` is on in `src/config/app.ts`.

```
supabase/
  config.toml                         local stack settings (auth, Apple, email code, functions)
  migrations/<ts>_auth_module.sql     tables, RLS policies, triggers, bucket and storage policies
  functions/_shared/auth.ts           pattern for user-authenticated functions
  functions/delete-account/index.ts   deletes backups, push tokens, profile, then the auth user
  functions/send-push/index.ts        example sender for remote push (the caller's own devices)
  tests/auth_module_rls_test.sql      pgTAP checks for the policies
```

## Local development

Needs Docker and a current Supabase CLI (`brew install supabase/tap/supabase`, or `pnpm dlx supabase <command>`). Older CLIs do not give functions `SUPABASE_SECRET_KEYS` and `SUPABASE_JWKS`; `@supabase/server` then cannot verify the caller locally (the internal `http://kong:8000` URL is refused for JWKS) and answers 500. Update the CLI, or put both values in `supabase/functions/.env`.

```sh
supabase start        # Postgres, Auth, Storage, Edge Runtime, Studio; applies migrations
supabase status       # prints the local URL, publishable key and secret key
supabase db reset     # drops the local database and re-applies every migration
supabase test db      # runs supabase/tests/*.sql (pgTAP)
supabase functions serve delete-account   # serves the function with hot reload
supabase stop
```

Point a development build at the local stack with `.env.local`:

```sh
EXPO_PUBLIC_SUPABASE_URL=http://<your Mac's LAN IP>:54321   # 127.0.0.1 works in the iOS simulator only
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...      # from `supabase status`
```

The secret key from `supabase status` never goes into the app or any `EXPO_PUBLIC_` variable.

Email codes in the local stack go to Mailpit (the "Mailpit" URL in `supabase status`), not to a real inbox.

Sign in with Apple cannot be tried against the local stack from the simulator in a useful way: Apple's identity token is only issued on a device or simulator signed in with an Apple Account, and its audience must be listed in `client_id`. Create `supabase/.env` (git-ignored) before `supabase start`:

```sh
SUPABASE_AUTH_EXTERNAL_APPLE_CLIENT_ID=com.example.app,com.example.app.preview,com.example.app.dev
```

## Edge functions

`delete-account` follows the current pattern for user-authenticated functions:

- `verify_jwt = true` in `config.toml`, so the platform rejects calls without a valid user JWT.
- `withSupabase({ auth: 'user' })` from `npm:@supabase/server@1` checks the JWT against the project's signing keys and gives the caller's id (`ctx.userClaims.id`). The user id never comes from the request body.
- The admin client (`ctx.supabaseAdmin`) uses the `default` key from `SUPABASE_SECRET_KEYS`, which the platform and the local stack provide. It bypasses RLS, so every query filters by the caller's id.

Call it from a signed-in app with `supabase.functions.invoke('delete-account', { method: 'POST' })`.

Try it locally (get a user access token by signing in from the app, or create a user in Studio and sign in with the API):

```sh
curl -i -X POST http://127.0.0.1:54321/functions/v1/delete-account \
  -H "Authorization: Bearer <user access token>"
# 200 {"deleted":true}; without a token: 401
```

### Secrets

Built-in variables (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS`, `SUPABASE_SECRET_KEYS`, `SUPABASE_JWKS`) are set automatically. Your own secrets go in `supabase/functions/.env` locally (git-ignored, read by `supabase start` and `supabase functions serve --env-file supabase/functions/.env`) and in production with:

```sh
supabase secrets set NAME=value
supabase secrets list
```

Names cannot start with `SUPABASE_`.

`send-push` reads `EXPO_ACCESS_TOKEN`. With remote push on, turn on Expo's enhanced push security (expo.dev, Settings, Access tokens) and set that access token with `supabase secrets set EXPO_ACCESS_TOKEN=...`. Expo then rejects pushes without it, so a leaked push token alone cannot be used to send. Without the secret the function sends no `Authorization` header, which only works while enhanced push security is off.

## Deploy

```sh
supabase login
supabase link --project-ref <project ref>
supabase db push                          # applies migrations to the linked project
supabase functions deploy delete-account  # verify_jwt comes from config.toml
```

In the dashboard: Authentication, Sign In / Providers, Apple: enable it and add every bundle id variant to Client IDs. Email: set the code length to 6, the OTP expiry to 600 seconds (Authentication, Providers, Email, OTP expiry; the local stack uses 600 too) and install the localized email templates (`supabase/templates`). Use the new API keys (publishable and secret), not the legacy anon and service_role keys.

## Checking the policies

`supabase test db` runs `tests/auth_module_rls_test.sql`: two users, and user A must not see, change, move or delete user B's profile, push tokens or backups, while A's own rows work. Signed-out callers (`anon`) get nothing. It also checks the push token format and the limit of 20 tokens per user, that backups can only be written as `<user id>/backup-<timestamp>.json`, that the trigger functions are not callable by `anon` or `authenticated`, and that the Apple name in user metadata (`full_name`) fills an empty `display_name`.

To check by hand in the SQL editor (Studio, or `psql postgresql://postgres:postgres@127.0.0.1:54322/postgres`):

```sql
begin;
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com');

-- Act as user A.
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
set local role authenticated;

select id from public.profiles;                    -- only A's id
update public.profiles set display_name = 'x'
  where id = '22222222-2222-2222-2222-222222222222'
  returning id;                                    -- 0 rows
insert into public.push_tokens (user_id, token, platform)
  values ('22222222-2222-2222-2222-222222222222', 'ExponentPushToken[x]', 'ios');  -- ERROR: new row violates row-level security policy
rollback;
```

The policies themselves, as the database sees them:

```sql
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where (schemaname = 'public' and tablename in ('profiles', 'push_tokens'))
   or (schemaname = 'storage' and policyname like '%backups%')
order by tablename, cmd;
```
