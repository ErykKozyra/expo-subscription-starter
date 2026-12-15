-- Auth module: profiles, push tokens, private backup bucket, all behind row level security.
-- Every function sets search_path = '' and names schemas in full, so a caller cannot shadow a table or function.
-- New tables get no Data API grants by default (and older projects granted everything), so grants are
-- revoked and given back explicitly: `authenticated` for the app, `service_role` for the delete-account
-- function (the secret key acts as service_role and bypasses RLS, but still needs grants). `anon` gets nothing.
-- Trigger functions are not callable through the Data API: execute is revoked from public, anon and authenticated.
-- Postgres checks execute only when a trigger is created, not when it fires, so the triggers keep working.

-- Keeps updated_at current on every update.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- Profiles ---------------------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Language for server-side messages (email, push). Keep in sync with `languages` in src/config/app.ts.
  language text not null default 'en' check (language in ('en', 'de', 'fr', 'es', 'it', 'pt-BR', 'nl', 'pl')),
  display_name text check (char_length(display_name) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated, service_role;
-- The app only reads and updates its row: the trigger below creates it and delete-account (service_role) removes it.
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;

-- A signed-in user sees only their own profile.
create policy "Users read their own profile"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

-- A user can change only their own row, and cannot move it to another id.
create policy "Users update their own profile"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Creates the profile when Auth creates a user. Security definer because the Auth service role cannot
-- write to public.profiles; it only inserts the new user's own id.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Apple sends the user's name only on the first sign-in. The app saves it as user metadata (`full_name`) and this
-- copies it into an empty display_name in the same transaction, so a failed profile write cannot lose it.
-- left() keeps the profile check from failing, which would make the Auth update fail.
create function public.handle_user_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set display_name = left(btrim(new.raw_user_meta_data ->> 'full_name'), 200)
  where id = new.id and display_name is null;
  return new;
end;
$$;

revoke execute on function public.handle_user_name() from public, anon, authenticated;

create trigger on_auth_user_name_changed
after update on auth.users
for each row
when (
  btrim(new.raw_user_meta_data ->> 'full_name') <> ''
  and new.raw_user_meta_data ->> 'full_name' is distinct from old.raw_user_meta_data ->> 'full_name'
)
execute function public.handle_user_name();

-- Push tokens ------------------------------------------------------------------------------------

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Expo push tokens only (`ExponentPushToken[...]`, or the newer `ExpoPushToken[...]`).
  token text not null unique check (char_length(token) <= 255 and token ~ '^Expo(nent)?PushToken\[[^\]]+\]$'),
  platform text not null check (platform in ('ios', 'android')),
  -- Language of the device's app at registration. Keep in sync with `languages` in src/config/app.ts.
  language text not null default 'en' check (language in ('en', 'de', 'fr', 'es', 'it', 'pt-BR', 'nl', 'pl')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The RLS filter and the delete-account function both look rows up by user.
create index push_tokens_user_id_idx on public.push_tokens (user_id);

alter table public.push_tokens enable row level security;
revoke all on table public.push_tokens from anon, authenticated, service_role;
grant select, insert, update, delete on table public.push_tokens to authenticated, service_role;

-- A signed-in user sees only tokens registered to them.
create policy "Users read their own push tokens"
on public.push_tokens for select
to authenticated
using ((select auth.uid()) = user_id);

-- A user can register a token only for themselves.
create policy "Users add their own push tokens"
on public.push_tokens for insert
to authenticated
with check ((select auth.uid()) = user_id);

-- A user can update only their own tokens and cannot hand one to another user.
create policy "Users update their own push tokens"
on public.push_tokens for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- A user can remove only their own tokens (sign-out does this).
create policy "Users delete their own push tokens"
on public.push_tokens for delete
to authenticated
using ((select auth.uid()) = user_id);

create trigger push_tokens_set_updated_at
before update on public.push_tokens
for each row execute function public.set_updated_at();

-- At most 20 devices per user, so one account cannot fill the table. Re-registering a known token (the app's upsert)
-- does not count. The advisory lock makes two parallel inserts for the same user wait for each other.
-- Security invoker: RLS limits the count to the caller's own rows, which are the only rows they can add.
create function public.limit_push_tokens()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text, 0));
  if (select count(*) from public.push_tokens where user_id = new.user_id and token <> new.token) >= 20 then
    raise exception 'push token limit reached' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke execute on function public.limit_push_tokens() from public, anon, authenticated;

create trigger push_tokens_limit
before insert on public.push_tokens
for each row execute function public.limit_push_tokens();

-- Backups bucket ---------------------------------------------------------------------------------

-- Private bucket: no public URLs, every read goes through the policies below. JSON only, 50 MiB per file
-- (the hosted free plan's global limit; the lower of the two applies). Re-running keeps it private.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('backups', 'backups', false, 52428800, array['application/json'])
on conflict (id) do update
set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Objects live at backups/<user id>/backup-<timestamp>.json. Each policy checks the bucket and that the
-- first path segment is the caller's own user id, so nobody can list, read, write or delete another
-- user's folder, and a file at the bucket root (no folder) matches nobody.

-- Listing and downloading (also needed for upsert and delete).
create policy "Users read their own backups"
on storage.objects for select
to authenticated
using (bucket_id = 'backups' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Uploading: only <user id>/backup-<timestamp>.json, directly in the user's folder (no subfolders, no other names).
-- The timestamp is what src/modules/auth/cloud-backup.ts writes (ISO time with ':' and '.' replaced by '-').
create policy "Users upload their own backups"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'backups'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and array_length(storage.foldername(name), 1) = 1
  and storage.filename(name) ~ '^backup-[0-9TZ-]+\.json$'
);

-- Overwriting (upsert) or moving, only from and to a valid name inside their own folder.
create policy "Users update their own backups"
on storage.objects for update
to authenticated
using (bucket_id = 'backups' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (
  bucket_id = 'backups'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and array_length(storage.foldername(name), 1) = 1
  and storage.filename(name) ~ '^backup-[0-9TZ-]+\.json$'
);

-- Deleting (pruning old backups).
create policy "Users delete their own backups"
on storage.objects for delete
to authenticated
using (bucket_id = 'backups' and (storage.foldername(name))[1] = (select auth.uid())::text);
