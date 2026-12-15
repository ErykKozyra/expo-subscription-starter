-- RLS checks for the auth module migration. Run: supabase test db
-- Two users, A (signed in for the checks) and B (the other user whose rows must stay invisible).
begin;
create extension if not exists pgtap with schema extensions;
select plan(52);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com');
insert into public.push_tokens (user_id, token, platform) values
  ('22222222-2222-2222-2222-222222222222', 'ExponentPushToken[bbbbbbbbbbbbbbbbbbbbbb]', 'ios');
insert into storage.objects (bucket_id, name) values
  ('backups', '22222222-2222-2222-2222-222222222222/backup-2026-11-28T10-00-00-000Z.json');
-- An old timestamp, so the check below can see the updated_at trigger fire for A.
update public.profiles set updated_at = '2000-01-01' where id = '11111111-1111-1111-1111-111111111111';

select is((select count(*)::int from public.profiles), 2, 'the auth.users trigger created both profiles');
select ok((select not public from storage.buckets where id = 'backups'), 'the backups bucket is private');
select ok(not has_table_privilege('anon', 'public.profiles', 'select,insert,update,delete'), 'anon has no grant on profiles');
select ok(not has_table_privilege('anon', 'public.push_tokens', 'select,insert,update,delete'), 'anon has no grant on push_tokens');
select ok(not has_table_privilege('authenticated', 'public.profiles', 'insert,delete'), 'authenticated cannot insert or delete profiles');
select is(
  (select count(*)::int from pg_proc
   where pronamespace = 'public'::regnamespace
     and proname in ('set_updated_at', 'handle_new_user', 'handle_user_name', 'limit_push_tokens')
     and not has_function_privilege('anon', oid, 'execute')
     and not has_function_privilege('authenticated', oid, 'execute')),
  4, 'anon and authenticated cannot call the trigger functions');

-- Signed out.
set local role anon;
select throws_ok($$select * from public.profiles$$, '42501', null, 'anon cannot read profiles');
select is_empty($$select id from storage.objects where bucket_id = 'backups'$$, 'anon sees no backups');

-- Signed in as A.
reset role;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
set local role authenticated;

-- Profiles.
select results_eq($$select id::text from public.profiles$$, array['11111111-1111-1111-1111-111111111111'], 'A sees only their own profile');
select is_empty($$update public.profiles set display_name = 'x' where id = '22222222-2222-2222-2222-222222222222' returning id$$, 'A cannot update B''s profile');
select throws_ok($$delete from public.profiles where id = '22222222-2222-2222-2222-222222222222'$$, '42501', null, 'A cannot delete profiles');
select throws_ok($$insert into public.profiles (id) values ('11111111-1111-1111-1111-111111111111')$$, '42501', null, 'A cannot insert profiles');
select throws_ok($$update public.profiles set id = '22222222-2222-2222-2222-222222222222' where id = '11111111-1111-1111-1111-111111111111'$$, '42501', null, 'A cannot move their profile to B''s id');
select throws_ok($$update public.profiles set language = 'ja' where id = '11111111-1111-1111-1111-111111111111'$$, '23514', null, 'only shipped languages are accepted');
select lives_ok($$update public.profiles set language = 'pl', display_name = 'Anna' where id = '11111111-1111-1111-1111-111111111111'$$, 'A can update their own profile');
-- Blind statements (no WHERE, no RETURNING) test the UPDATE policy alone: Postgres adds the SELECT policy otherwise.
select throws_ok($$update public.profiles set id = '22222222-2222-2222-2222-222222222222'$$, '42501', null, 'A cannot move their profile to B''s id (blind update)');
select lives_ok($$update public.profiles set display_name = 'Anna'$$, 'A''s blind update of profiles (B''s is checked below)');
select ok((select updated_at > '2000-01-02' from public.profiles where id = '11111111-1111-1111-1111-111111111111'), 'the updated_at trigger fires for A without execute on the function');

-- Push tokens.
select is_empty($$select id from public.push_tokens$$, 'A sees none of B''s push tokens');
select throws_ok($$insert into public.push_tokens (user_id, token, platform) values ('22222222-2222-2222-2222-222222222222', 'ExponentPushToken[xxxxxxxx]', 'ios')$$, '42501', null, 'A cannot add a token for B');
select is_empty($$update public.push_tokens set language = 'pl' where user_id = '22222222-2222-2222-2222-222222222222' returning id$$, 'A cannot update B''s push token');
select is_empty($$delete from public.push_tokens returning id$$, 'A cannot delete B''s push tokens');
select lives_ok($$insert into public.push_tokens (user_id, token, platform, language) values ('11111111-1111-1111-1111-111111111111', 'ExpoPushToken[aaaaaaaa]', 'android', 'de')$$, 'A can add their own token');
select throws_ok($$update public.push_tokens set user_id = '22222222-2222-2222-2222-222222222222' where token = 'ExpoPushToken[aaaaaaaa]'$$, '42501', null, 'A cannot hand their token to B');
select throws_ok($$update public.push_tokens set user_id = '22222222-2222-2222-2222-222222222222'$$, '42501', null, 'A cannot hand their token to B (blind update)');
select throws_ok($$insert into public.push_tokens (user_id, token, platform) values ('11111111-1111-1111-1111-111111111111', 'token-a', 'ios')$$, '23514', null, 'only Expo push tokens are accepted');
select throws_ok($$insert into public.push_tokens (user_id, token, platform) values ('11111111-1111-1111-1111-111111111111', 'ExponentPushToken[' || repeat('a', 300) || ']', 'ios')$$, '23514', null, 'tokens longer than 255 characters are rejected');
select lives_ok($$insert into public.push_tokens (user_id, token, platform) select '11111111-1111-1111-1111-111111111111', 'ExponentPushToken[cap-' || i || ']', 'ios' from generate_series(1, 19) as i$$, 'A can register up to 20 tokens');
select throws_ok($$insert into public.push_tokens (user_id, token, platform) values ('11111111-1111-1111-1111-111111111111', 'ExponentPushToken[cap-20]', 'ios')$$, 'P0001', 'push token limit reached', 'a 21st token is rejected');
select lives_ok($$insert into public.push_tokens (user_id, token, platform) values ('11111111-1111-1111-1111-111111111111', 'ExponentPushToken[cap-1]', 'ios') on conflict (token) do update set updated_at = now()$$, 'a known token can be registered again at the limit');
select lives_ok($$update public.push_tokens set language = 'pl'$$, 'A''s blind update of push tokens (B''s is checked below)');
select lives_ok($$delete from public.push_tokens$$, 'A''s blind delete of push tokens (B''s is checked below)');

-- Backups.
select is_empty($$select id from storage.objects where bucket_id = 'backups'$$, 'A cannot list B''s backups');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('backups', '22222222-2222-2222-2222-222222222222/backup-2026-11-28T10-00-00-123Z.json')$$, '42501', null, 'A cannot upload into B''s folder');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('backups', '11111111-1111-1111-1111-111111111111/backup-2026-11-28T10-00-00-123Z.json')$$, 'A can upload a backup into their own folder');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('backups', '11111111-1111-1111-1111-111111111111/sub/backup-2026-11-28T10-00-00-123Z.json')$$, '42501', null, 'A cannot upload into a subfolder');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('backups', '11111111-1111-1111-1111-111111111111/evil.json')$$, '42501', null, 'A cannot upload another file name');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('backups', 'backup-2026-11-28T10-00-00-123Z.json')$$, '42501', null, 'A cannot upload to the bucket root');
select isnt_empty($$update storage.objects set metadata = '{}' where name = '11111111-1111-1111-1111-111111111111/backup-2026-11-28T10-00-00-123Z.json' returning id$$, 'A can overwrite their own backup');
select throws_ok($$update storage.objects set name = '22222222-2222-2222-2222-222222222222/backup-2026-11-28T10-00-00-999Z.json' where name = '11111111-1111-1111-1111-111111111111/backup-2026-11-28T10-00-00-123Z.json'$$, '42501', null, 'A cannot move their backup into B''s folder');
select throws_ok($$update storage.objects set name = '22222222-2222-2222-2222-222222222222/backup-2026-11-28T10-00-00-999Z.json'$$, '42501', null, 'A cannot move their backup into B''s folder (blind update)');
select throws_ok($$update storage.objects set name = '11111111-1111-1111-1111-111111111111/sub/backup-2026-11-28T10-00-00-123Z.json'$$, '42501', null, 'A cannot move their backup into a subfolder (blind update)');
select is_empty($$update storage.objects set name = '11111111-1111-1111-1111-111111111111/backup-2026-11-28T10-00-00-000Z.json' where name like '22222222-2222-2222-2222-222222222222/%' returning id$$, 'A cannot move B''s backup out of B''s folder');
select is_empty($$delete from storage.objects where name like '22222222-2222-2222-2222-222222222222/%' returning id$$, 'A cannot delete B''s backup');
select isnt_empty($$delete from storage.objects where name = '11111111-1111-1111-1111-111111111111/backup-2026-11-28T10-00-00-123Z.json' returning id$$, 'A can delete their own backup');
select lives_ok($$update storage.objects set name = '11111111-1111-1111-1111-111111111111/backup-2026-11-28T10-00-00-000Z.json'$$, 'A''s blind move of backups (B''s is checked below)');
select lives_ok($$delete from storage.objects$$, 'A''s blind delete of backups (B''s is checked below)');

-- Back as the owner: B's rows are untouched.
reset role;
select ok(
  (select count(*) = 1 from storage.objects where name = '22222222-2222-2222-2222-222222222222/backup-2026-11-28T10-00-00-000Z.json')
  and (select count(*) = 1 from public.push_tokens where user_id = '22222222-2222-2222-2222-222222222222')
  and (select language = 'en' from public.push_tokens where token = 'ExponentPushToken[bbbbbbbbbbbbbbbbbbbbbb]')
  and (select display_name is null from public.profiles where id = '22222222-2222-2222-2222-222222222222'),
  'B''s profile, push token and backup are unchanged');

-- The Apple name saved as user metadata reaches the profile, never overwrites a saved name and never breaks Auth.
update auth.users set raw_user_meta_data = '{"full_name":"Bea Nowak"}' where id = '22222222-2222-2222-2222-222222222222';
select is((select display_name from public.profiles where id = '22222222-2222-2222-2222-222222222222'), 'Bea Nowak', 'full_name metadata fills an empty display name');
update auth.users set raw_user_meta_data = '{"full_name":"Someone Else"}' where id = '11111111-1111-1111-1111-111111111111';
select is((select display_name from public.profiles where id = '11111111-1111-1111-1111-111111111111'), 'Anna', 'full_name metadata keeps a saved display name');
insert into auth.users (id, email) values ('33333333-3333-3333-3333-333333333333', 'c@example.com');
select lives_ok($$update auth.users set raw_user_meta_data = jsonb_build_object('full_name', repeat('x', 300)) where id = '33333333-3333-3333-3333-333333333333'$$, 'a very long full_name does not break the auth update');
select is((select char_length(display_name) from public.profiles where id = '33333333-3333-3333-3333-333333333333'), 200, 'the display name is cut to 200 characters');

select * from finish();
rollback;
