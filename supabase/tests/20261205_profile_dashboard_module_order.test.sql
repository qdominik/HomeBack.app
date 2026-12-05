begin;
create extension if not exists pgtap with schema extensions;
set search_path=extensions,public,auth;
select no_plan();

insert into auth.users(id,email,email_confirmed_at) values
  ('d7000000-0000-0000-0000-000000000001','dashboard-order-a@test.local',now()),
  ('d7000000-0000-0000-0000-000000000002','dashboard-order-b@test.local',now());

insert into public.household(id,nazwa,typ) values
  ('d7100000-0000-0000-0000-000000000001','Dashboard Order','dom');

insert into public.profile(id,household_id,imie,email,rola,status) values
  ('d7000000-0000-0000-0000-000000000001','d7100000-0000-0000-0000-000000000001','A','dashboard-order-a@test.local','admin','aktywny'),
  ('d7000000-0000-0000-0000-000000000002','d7100000-0000-0000-0000-000000000001','B','dashboard-order-b@test.local','dorosły','aktywny');

-- The new column must default to an empty array so an older writer that only
-- knows visible_modules keeps the registry order.
insert into public.profile_dashboard_preferences(profil_id,visible_modules)
values ('d7000000-0000-0000-0000-000000000001',array['recent-items']);

select is(
  (select module_order from public.profile_dashboard_preferences
   where profil_id = 'd7000000-0000-0000-0000-000000000001'),
  '{}'::text[],
  'module_order defaults to an empty array'
);

select is(
  (select column_default from information_schema.columns
   where table_schema = 'public'
     and table_name = 'profile_dashboard_preferences'
     and column_name = 'module_order'),
  '''{}''::text[]',
  'module_order column default is explicit in the schema'
);

insert into public.profile_dashboard_preferences(profil_id,visible_modules)
values ('d7000000-0000-0000-0000-000000000002',array['rooms']);

set local role authenticated;
set local "request.jwt.claims" =
  '{"sub":"d7000000-0000-0000-0000-000000000001","role":"authenticated"}';

select is(
  (select count(*)::integer from public.profile_dashboard_preferences),
  1,
  'authenticated user reads only their own preferences row'
);

select is(
  (select visible_modules from public.profile_dashboard_preferences),
  array['recent-items'],
  'authenticated user reads their own visible modules'
);

select lives_ok(
  $$
    update public.profile_dashboard_preferences
    set module_order = array['rooms','recent-items']
    where profil_id = 'd7000000-0000-0000-0000-000000000001'
  $$,
  'authenticated user updates their own module order'
);

select is(
  (select module_order from public.profile_dashboard_preferences),
  array['rooms','recent-items'],
  'own module order is stored'
);

set local "request.jwt.claims" =
  '{"sub":"d7000000-0000-0000-0000-000000000002","role":"authenticated"}';

select is(
  (select count(*)::integer from public.profile_dashboard_preferences),
  1,
  'second user sees only their own row in the same household'
);

select is(
  (select visible_modules from public.profile_dashboard_preferences),
  array['rooms'],
  'second user cannot read the first user preferences'
);

select lives_ok(
  $$
    update public.profile_dashboard_preferences
    set module_order = array['activity']
    where profil_id = 'd7000000-0000-0000-0000-000000000001'
  $$,
  'second user update is filtered by RLS instead of raising'
);

select is(
  (select count(*)::integer from public.profile_dashboard_preferences),
  1,
  'second user still sees only their own row after the cross-user update'
);

set local "request.jwt.claims" =
  '{"sub":"d7000000-0000-0000-0000-000000000001","role":"authenticated"}';

select is(
  (select module_order from public.profile_dashboard_preferences),
  array['rooms','recent-items'],
  'failed cross-user update leaves the stored order unchanged'
);

reset role;
set local role anon;
set local "request.jwt.claims" = '{}';

select throws_ok(
  $$ select 1 from public.profile_dashboard_preferences $$,
  '42501',
  null,
  'anon cannot read dashboard preferences'
);

reset role;
select * from finish();
rollback;
