-- 1. Group state and per-group organizers -------------------------------
create table public.atlas_groups (
  id text primary key check (id ~ '^(rank|room):[A-Za-z0-9_-]{1,100}$'),
  closed_at timestamptz,
  closed_by uuid,
  shown_round text,
  shown_at timestamptz,
  shown_by uuid,
  updated_at timestamptz not null default now()
);
create table public.atlas_group_organizers (
  group_id text not null check (group_id ~ '^(rank|room):[A-Za-z0-9_-]{1,100}$'),
  user_id uuid not null,
  added_by uuid,
  created_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index atlas_group_organizers_user_idx on public.atlas_group_organizers (user_id, group_id);

revoke all on public.atlas_groups, public.atlas_group_organizers from public, anon, authenticated;
grant all on public.atlas_groups, public.atlas_group_organizers to service_role;
alter table public.atlas_groups enable row level security;
alter table public.atlas_group_organizers enable row level security;
-- No policies on purpose: like the other atlas tables, only the server reaches them.

-- 2. Test mark and link record on rankings and responses ----------------
alter table public.atlas_ranks
  add column is_test boolean not null default false,
  add column linked_by uuid,
  add column linked_at timestamptz;
alter table public.atlas_responses
  add column is_test boolean not null default false,
  add column linked_by uuid,
  add column linked_at timestamptz;

-- 3. Helpers -------------------------------------------------------------
create function public.atlas_entry_group(p_collection text, p_data jsonb)
returns text language sql immutable set search_path = public as $$
  select case
    when p_collection = 'ranks' and p_data->>'list' ~ '^[A-Za-z0-9_-]{1,100}$' then 'rank:' || (p_data->>'list')
    when p_collection = 'responses' and p_data->>'q' ~ '^[A-Za-z0-9_-]{1,100}$' then 'room:' || (p_data->>'q')
  end
$$;

-- The round an entry belongs to: the exact set of options it ranks.
create function public.atlas_entry_round(p_collection text, p_data jsonb)
returns text language sql immutable set search_path = public as $$
  select case
    when p_collection = 'responses' then p_data->>'set'
    when p_collection = 'ranks' and jsonb_typeof(p_data->'n') = 'object'
      then (select coalesce(string_agg(k, '|' order by k collate "C"), '') from jsonb_object_keys(p_data->'n') k)
  end
$$;

create function public.atlas_is_organizer(p_group text, p_user uuid)
returns boolean language sql stable set search_path = public as $$
  select exists (select 1 from public.atlas_group_organizers where group_id = p_group and user_id = p_user)
$$;

-- 4. An entry's owner can be set once and never changed ------------------
create function public.atlas_guard_owner()
returns trigger language plpgsql set search_path = public as $$
begin
  if old.owner_id is not null and new.owner_id is distinct from old.owner_id then
    raise exception 'The owner of an entry cannot be changed';
  end if;
  return new;
end $$;
create trigger atlas_guard_owner before update on public.atlas_ranks     for each row execute function public.atlas_guard_owner();
create trigger atlas_guard_owner before update on public.atlas_responses for each row execute function public.atlas_guard_owner();
create trigger atlas_guard_owner before update on public.atlas_options   for each row execute function public.atlas_guard_owner();
create trigger atlas_guard_owner before update on public.atlas_questions for each row execute function public.atlas_guard_owner();
create trigger atlas_guard_owner before update on public.atlas_lists     for each row execute function public.atlas_guard_owner();

-- 5. Saving: owner only, frozen once the result shows, nothing when closed
create or replace function public.save_contributor_atlas(p_collection text, p_id text, p_user uuid, p_data jsonb)
returns void language plpgsql set search_path = public as $$
declare
  t text; old_owner uuid; old_data jsonb; present boolean;
  ref jsonb; g text; is_closed boolean := false; is_shown boolean := false;
begin
  if p_user is null then raise exception 'Sign in to contribute'; end if;
  if p_collection not in ('responses','options','questions','lists','ranks') then raise exception 'Invalid collection'; end if;
  t := 'atlas_' || p_collection;
  perform pg_advisory_xact_lock(hashtextextended(t || ':' || p_id, 0));
  execute format('select owner_id, data from public.%I where id = $1 for update', t) into old_owner, old_data using p_id;
  get diagnostics present = row_count;
  if present then
    if old_owner is null then raise exception 'Older entries are locked'; end if;
    if old_owner <> p_user then raise exception 'Only the person who made this entry can change it'; end if;
  elsif p_data is null then
    raise exception 'Entry does not exist';
  end if;

  if p_collection in ('ranks','responses') then
    ref := coalesce(p_data, old_data);
    g := public.atlas_entry_group(p_collection, ref);
    if present and old_data is not null and p_data is not null
       and public.atlas_entry_group(p_collection, old_data) is distinct from g then
      raise exception 'An entry cannot be moved to another group';
    end if;
    if g is not null then
      perform pg_advisory_xact_lock(hashtextextended('atlas_group:' || g, 0));
      select closed_at is not null,
             shown_round is not null and shown_round = public.atlas_entry_round(p_collection, ref)
        into is_closed, is_shown from public.atlas_groups where id = g;
      is_closed := coalesce(is_closed, false); is_shown := coalesce(is_shown, false);
    end if;
    if is_closed then raise exception 'This question is closed'; end if;
    if is_shown then
      if not present then raise exception 'The group result is showing, so new rankings are closed'; end if;
      if p_data is null or (p_data - 'live') is distinct from (old_data - 'live') then
        raise exception 'A ranking cannot be changed or removed once the group result is showing';
      end if;
    elsif p_data is not null and jsonb_typeof(p_data->'live') = 'object'
          and (p_data->'live') is distinct from (old_data->'live') then
      raise exception 'A Live-With answer can be given once the group result is showing';
    end if;
  end if;

  if present then
    execute format('update public.%I set data = $1 where id = $2', t) using p_data, p_id;
  else
    execute format('insert into public.%I (id, data, owner_id) values ($1, $2, $3)', t) using p_id, p_data, p_user;
  end if;
end $$;

-- 6. Organizer actions -----------------------------------------------------
create function public.atlas_close_group(p_group text, p_actor uuid, p_closed boolean)
returns void language plpgsql set search_path = public as $$
begin
  if p_actor is null or not public.atlas_is_organizer(p_group, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('atlas_group:' || p_group, 0));
  insert into public.atlas_groups (id, closed_at, closed_by)
    values (p_group, case when p_closed then now() end, case when p_closed then p_actor end)
  on conflict (id) do update
    set closed_at = excluded.closed_at, closed_by = excluded.closed_by, updated_at = now();
end $$;

-- p_round names the exact option set whose result is shown; null hides it again.
create function public.atlas_show_result(p_group text, p_actor uuid, p_round text)
returns void language plpgsql set search_path = public as $$
begin
  if p_actor is null or not public.atlas_is_organizer(p_group, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('atlas_group:' || p_group, 0));
  insert into public.atlas_groups (id, shown_round, shown_at, shown_by)
    values (p_group, p_round, case when p_round is not null then now() end, case when p_round is not null then p_actor end)
  on conflict (id) do update
    set shown_round = excluded.shown_round, shown_at = excluded.shown_at, shown_by = excluded.shown_by, updated_at = now();
end $$;

create function public.atlas_mark_test(p_collection text, p_id text, p_actor uuid, p_test boolean)
returns void language plpgsql set search_path = public as $$
declare t text; d jsonb; g text;
begin
  if p_collection not in ('ranks','responses') then raise exception 'Invalid collection'; end if;
  t := 'atlas_' || p_collection;
  execute format('select data from public.%I where id = $1 for update', t) into d using p_id;
  g := public.atlas_entry_group(p_collection, d);
  if g is null or p_actor is null or not public.atlas_is_organizer(g, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  execute format('update public.%I set is_test = $1 where id = $2', t) using coalesce(p_test, false), p_id;
end $$;

create function public.atlas_link_entry(p_collection text, p_id text, p_actor uuid, p_owner uuid)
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
  execute format('update public.%I set owner_id = $1, linked_by = $2, linked_at = now() where id = $3', t)
    using p_owner, p_actor, p_id;
end $$;

-- Finds the account behind a sign-in email, for linking only. Server use only.
create function public.atlas_user_by_email(p_email text)
returns uuid language sql stable security definer set search_path = public as $$
  select id from auth.users where lower(email) = lower(trim(p_email)) order by created_at limit 1
$$;

-- 7. None of these can be called by visitors or signed-in people directly --
revoke execute on function
  public.atlas_entry_group(text, jsonb), public.atlas_entry_round(text, jsonb),
  public.atlas_is_organizer(text, uuid), public.atlas_guard_owner(),
  public.save_contributor_atlas(text, text, uuid, jsonb),
  public.atlas_close_group(text, uuid, boolean), public.atlas_show_result(text, uuid, text),
  public.atlas_mark_test(text, text, uuid, boolean), public.atlas_link_entry(text, text, uuid, uuid),
  public.atlas_user_by_email(text)
  from public, anon, authenticated;
grant execute on function
  public.atlas_entry_group(text, jsonb), public.atlas_entry_round(text, jsonb),
  public.atlas_is_organizer(text, uuid),
  public.save_contributor_atlas(text, text, uuid, jsonb),
  public.atlas_close_group(text, uuid, boolean), public.atlas_show_result(text, uuid, text),
  public.atlas_mark_test(text, text, uuid, boolean), public.atlas_link_entry(text, text, uuid, uuid),
  public.atlas_user_by_email(text)
  to service_role;
