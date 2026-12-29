alter table public.atlas_ranks add column offered_to uuid;
alter table public.atlas_responses add column offered_to uuid;
comment on column public.atlas_ranks.offered_to is 'Account an organizer offered this old entry to. It becomes the owner only when that account confirms.';
comment on column public.atlas_responses.offered_to is 'Account an organizer offered this old entry to. It becomes the owner only when that account confirms.';

-- An organizer no longer sets the owner. They offer the entry to another account, which must confirm it.
create or replace function public.atlas_link_entry(p_collection text, p_id text, p_actor uuid, p_owner uuid)
returns void language plpgsql set search_path = public as $$
declare t text; d jsonb; o uuid; g text; present boolean;
begin
  if p_collection not in ('ranks','responses') then raise exception 'Invalid collection'; end if;
  if p_owner is null then raise exception 'No account to link to'; end if;
  t := 'atlas_' || p_collection;
  execute format('select data, owner_id from public.%I where id = $1 for update', t) into d, o using p_id;
  get diagnostics present = row_count;
  if not present then raise exception 'Entry does not exist'; end if;
  g := public.atlas_entry_group(p_collection, d);
  if g is null or p_actor is null or not public.atlas_is_organizer(g, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  if o is not null then raise exception 'This entry already belongs to an account'; end if;
  if p_owner = p_actor then raise exception 'An organizer cannot link an entry to their own account'; end if;
  execute format('update public.%I set offered_to = $1, linked_by = $2, linked_at = now() where id = $3', t)
    using p_owner, p_actor, p_id;
end $$;

-- Only the account the entry was offered to can accept or decline it.
create function public.atlas_answer_offer(p_collection text, p_id text, p_user uuid, p_accept boolean)
returns void language plpgsql set search_path = public as $$
declare t text; o uuid; f uuid; b uuid; present boolean;
begin
  if p_collection not in ('ranks','responses') then raise exception 'Invalid collection'; end if;
  t := 'atlas_' || p_collection;
  execute format('select owner_id, offered_to, linked_by from public.%I where id = $1 for update', t) into o, f, b using p_id;
  get diagnostics present = row_count;
  if not present then raise exception 'Entry does not exist'; end if;
  if o is not null then raise exception 'This entry already belongs to an account'; end if;
  if p_user is null or f is null or f <> p_user or b is null or b = p_user then
    raise exception 'Only the person this entry was offered to can answer';
  end if;
  if p_accept then
    execute format('update public.%I set owner_id = $1, offered_to = null where id = $2', t) using p_user, p_id;
  else
    execute format('update public.%I set offered_to = null, linked_by = null, linked_at = null where id = $1', t) using p_id;
  end if;
end $$;

-- An email matches an account only when the sign-in provider confirmed the person owns that address.
create or replace function public.atlas_user_by_email(p_email text)
returns uuid language sql stable security definer set search_path = public as $$
  select u.id from auth.users u
  where lower(u.email) = lower(trim(p_email)) and u.email_confirmed_at is not null
    and exists (
      select 1 from auth.identities i
      where i.user_id = u.id and lower(i.identity_data->>'email') = lower(trim(p_email))
        and i.identity_data->>'email_verified' = 'true')
  order by u.created_at limit 1
$$;

revoke execute on function public.atlas_answer_offer(text, text, uuid, boolean) from public, anon, authenticated;
revoke execute on function public.atlas_link_entry(text, text, uuid, uuid), public.atlas_user_by_email(text) from public, anon, authenticated;
grant execute on function public.atlas_answer_offer(text, text, uuid, boolean), public.atlas_link_entry(text, text, uuid, uuid), public.atlas_user_by_email(text) to service_role;