begin;
create extension if not exists pgtap with schema extensions;
set search_path = extensions, public, auth;
select plan(27);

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
insert into public.shopping_item(id,household_id,name) values
  ('d1000000-0000-4000-8000-000000000004','b1000000-0000-4000-8000-000000000001','Bread'),
  ('d1000000-0000-4000-8000-000000000005','b1000000-0000-4000-8000-000000000001','Coffee');
select throws_ok($$select public.name_shopping_list(array['d1000000-0000-4000-8000-000000000004',
  'd1000000-0000-4000-8000-000000000002']::uuid[], 'Stale', null)$$,
  'P0002',null,'concurrent purchase prevents a partial assignment');
select is((select count(*) from public.shopping_store where name='Stale'),0::bigint,'failed naming leaves no store');
select throws_ok($$select public.name_shopping_list(array['d1000000-0000-4000-8000-000000000001']::uuid[], 'Other', null)$$,
  'P0002',null,'a product already assigned by someone else is not moved');
select throws_ok($$select public.name_shopping_list(array['d1000000-0000-4000-8000-000000000004']::uuid[],
  'Store B','c1000000-0000-4000-8000-000000000002')$$,'P0002',null,'cannot merge into another household');
select is(public.name_shopping_list(array['d1000000-0000-4000-8000-000000000004']::uuid[],
  'Store A','c1000000-0000-4000-8000-000000000001'),
  'c1000000-0000-4000-8000-000000000001'::uuid,'can explicitly reuse a household store');
select ok(public.name_shopping_list(array['d1000000-0000-4000-8000-000000000005']::uuid[],
  'Market',null) is not null,'can name unassigned products');
update public.shopping_store set name='Bakery' where name='Market';
select is((select s.name from public.shopping_store s join public.shopping_item i on s.id=i.store_id where i.name='Coffee'),
  'Bakery','renaming keeps the original association');
select is((select count(*) from public.shopping_store where name='Store B'),0::bigint,'other household remains hidden');
select ok(not has_column_privilege('authenticated','public.shopping_store','household_id','UPDATE'),
  'store ownership cannot be edited');
with removed as (delete from public.shopping_item where name='Tea' returning id)
select is((select count(*) from removed),0::bigint,'cannot delete from another household');
with removed as (delete from public.shopping_item where name='Milk' and not purchased returning id)
select is((select count(*) from removed),1::bigint,'adult can delete active product');
with removed as (delete from public.shopping_item where name='Rice' and purchased returning id)
select is((select count(*) from removed),1::bigint,'adult can delete purchased product');
set local "request.jwt.claims" = '{"sub":"a1000000-0000-4000-8000-000000000002","role":"authenticated"}';
with changed as (update public.shopping_store set name='Changed' where name='Bakery' returning id)
select is((select count(*) from changed),0::bigint,'a child cannot rename a store');
select ok(not has_function_privilege('anon','public.name_shopping_list(uuid[],text,uuid)','EXECUTE'),
  'anonymous callers cannot name shopping lists');
select is(jsonb_array_length(public.read_shopping_list()->'items'),0,'child cannot read an uncategorized adult list');
set local "request.jwt.claims" = '{"sub":"a1000000-0000-4000-8000-000000000003","role":"authenticated"}';
select is(jsonb_array_length(public.read_shopping_list()->'stores'),0,'inactive profile has no list');
select ok(not has_table_privilege('anon','public.shopping_item','SELECT'),'anonymous role has no table access');
with removed as (delete from public.shopping_item where name='Coffee' returning id)
select is((select count(*) from removed),0::bigint,'inactive profile cannot delete');
select ok(not has_table_privilege('anon','public.shopping_item','DELETE'),'anonymous cannot delete');
select * from finish();
rollback;
