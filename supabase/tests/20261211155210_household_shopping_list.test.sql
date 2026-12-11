begin;
create extension if not exists pgtap with schema extensions;
set search_path = extensions, public, auth;
select plan(11);

insert into public.household (id,nazwa,typ) values
  ('b1000000-0000-4000-8000-000000000001','SF-01 A','dom'),
  ('b1000000-0000-4000-8000-000000000002','SF-01 B','dom');
insert into auth.users (id,email) values
  ('a1000000-0000-4000-8000-000000000001','sf01-adult@example.test'),
  ('a1000000-0000-4000-8000-000000000002','sf01-child@example.test'),
  ('a1000000-0000-4000-8000-000000000003','sf01-inactive@example.test'),
  ('a1000000-0000-4000-8000-000000000004','sf01-partner@example.test');
insert into public.profile (id,household_id,imie,email,rola,status)
  select id,'b1000000-0000-4000-8000-000000000001','SF01',email,
    (case when email like 'sf01-child%' then 'dziecko' else 'dorosły' end)::public.profile_role,
    (case when email like 'sf01-inactive%' then 'nieaktywny' else 'aktywny' end)::public.profile_status
  from auth.users where id in ('a1000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000004');
insert into public.shopping_store(id,household_id,name) values
  ('c1000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000001','Store A'),
  ('c1000000-0000-4000-8000-000000000002','b1000000-0000-4000-8000-000000000002','Store B');
insert into public.shopping_item(id,household_id,name,purchased) values
  ('d1000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000001','Milk',false),
  ('d1000000-0000-4000-8000-000000000002','b1000000-0000-4000-8000-000000000001','Rice',false),
  ('d1000000-0000-4000-8000-000000000003','b1000000-0000-4000-8000-000000000002','Tea',false);

set local role authenticated;
set local "request.jwt.claims" = '{"sub":"a1000000-0000-4000-8000-000000000001","role":"authenticated"}';
select is(jsonb_array_length(public.read_shopping_list()->'items'),2,'adult reads household items');
select is(jsonb_array_length(public.read_shopping_list()->'stores'),1,'adult reads household stores');
set local "request.jwt.claims" = '{"sub":"a1000000-0000-4000-8000-000000000004","role":"authenticated"}';
update public.shopping_item set purchased=true where name='Rice';
set local "request.jwt.claims" = '{"sub":"a1000000-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select purchased from public.shopping_item where name='Rice'), true, 'second adult purchase is visible to first member');
select is(public.move_shopping_items(array['d1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002']::uuid[],
  'c1000000-0000-4000-8000-000000000001'),1,'stale selection moves only active items');
select is((select store_id from public.shopping_item where name='Rice'),null::uuid,'purchased item retains its original store');
select throws_ok($$update public.shopping_item set store_id='c1000000-0000-4000-8000-000000000002' where name='Milk'$$,
  '23503',null,'item and store must belong to the same household');
select throws_ok($$insert into public.shopping_item(household_id,name) values ('b1000000-0000-4000-8000-000000000002','Milk')$$,
  '42501',null,'cannot add to a different household');
update public.shopping_item set purchased=true where name='Milk';
update public.shopping_item set purchased=false where name='Milk';
select is((select store_id from public.shopping_item where name='Milk' and not purchased),
  'c1000000-0000-4000-8000-000000000001'::uuid,'restoring purchase retains original assignment');
set local "request.jwt.claims" = '{"sub":"a1000000-0000-4000-8000-000000000002","role":"authenticated"}';
select is(jsonb_array_length(public.read_shopping_list()->'items'),0,'child cannot read an uncategorized adult list');
set local "request.jwt.claims" = '{"sub":"a1000000-0000-4000-8000-000000000003","role":"authenticated"}';
select is(jsonb_array_length(public.read_shopping_list()->'stores'),0,'inactive profile has no list');
select ok(not has_table_privilege('anon','public.shopping_item','SELECT'),'anonymous role has no table access');
select * from finish();
rollback;
