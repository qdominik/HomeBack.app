-- SF-01: shared shopping data. Apply before enabling the application route.
begin;

create table public.shopping_store (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (household_id, id)
);
create unique index shopping_store_household_name on public.shopping_store (household_id, lower(name));

create table public.shopping_item (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  store_id uuid,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 160),
  purchased boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (household_id, store_id) references public.shopping_store(household_id, id)
);
create index shopping_item_household_store on public.shopping_item (household_id, store_id);

alter table public.shopping_store enable row level security;
alter table public.shopping_item enable row level security;
revoke all on public.shopping_store, public.shopping_item from public, anon, authenticated;
grant select, insert (id, household_id, name) on public.shopping_store to authenticated;
grant select, insert (id, household_id, store_id, name), update (store_id, purchased, name)
  on public.shopping_item to authenticated;

-- The existing helpers return NULL for an inactive profile.
create policy household_shopping_store on public.shopping_store for all to authenticated
  using (household_id = (select public.current_household_id())
    and (select public.current_profile_role()) in ('admin','dorosły'))
  with check (household_id = (select public.current_household_id())
    and (select public.current_profile_role()) in ('admin','dorosły'));
create policy household_shopping_item on public.shopping_item for all to authenticated
  using (household_id = (select public.current_household_id())
    and (select public.current_profile_role()) in ('admin','dorosły'))
  with check (household_id = (select public.current_household_id())
    and (select public.current_profile_role()) in ('admin','dorosły'));

-- A single snapshot includes empty stores and all purchased rows, even beyond the REST row limit.
create function public.read_shopping_list() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'stores', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name) order by created_at, id)
      from public.shopping_store where household_id = (select public.current_household_id())), '[]'::jsonb),
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name,
      'store_id', store_id, 'purchased', purchased) order by created_at, id)
      from public.shopping_item where household_id = (select public.current_household_id())), '[]'::jsonb)
  );
$$;

-- A purchase by another household member takes precedence over a stale selection.
create function public.move_shopping_items(item_ids uuid[], destination uuid) returns integer
language sql volatile security invoker set search_path = '' as $$
  with moved as (
    update public.shopping_item set store_id = destination
    where household_id = (select public.current_household_id())
      and id = any(item_ids) and not purchased
    returning id
  ) select count(*)::integer from moved;
$$;
revoke all on function public.read_shopping_list(), public.move_shopping_items(uuid[],uuid) from public, anon;
grant execute on function public.read_shopping_list(), public.move_shopping_items(uuid[],uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
