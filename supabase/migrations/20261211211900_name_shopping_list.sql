-- Naming is one write: a stale group must not leave an empty store behind.
begin;
grant update (name) on public.shopping_store to authenticated;

create function public.name_shopping_list(item_ids uuid[], list_name text, existing_id uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  home_id uuid := public.current_household_id();
  target_id uuid;
  moved integer;
begin
  if coalesce(cardinality(item_ids), 0) = 0 then
    raise exception 'Empty shopping group' using errcode = '22023';
  end if;

  if existing_id is null then
    insert into public.shopping_store(household_id, name) values (home_id, btrim(list_name))
    returning id into target_id;
  else
    -- Reuse a store only when the user explicitly chose to combine lists.
    select id into strict target_id from public.shopping_store
      where household_id = home_id and id = existing_id and name = list_name
      for share;
  end if;

  update public.shopping_item set store_id = target_id
    where household_id = home_id and id = any(item_ids)
      and store_id is null and not purchased;
  get diagnostics moved = row_count;
  if moved <> cardinality(item_ids) then
    raise exception 'Shopping group changed' using errcode = 'P0002';
  end if;
  return target_id;
end;
$$;
revoke all on function public.name_shopping_list(uuid[],text,uuid) from public, anon;
grant execute on function public.name_shopping_list(uuid[],text,uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
