-- 1. Invite links and participants ---------------------------------------
create table public.atlas_invites (
  id uuid primary key default gen_random_uuid(),
  group_id text not null check (group_id ~ '^(rank|room):[A-Za-z0-9_-]{1,100}$'),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index atlas_invites_group_idx on public.atlas_invites (group_id);

create table public.atlas_participants (
  id uuid primary key default gen_random_uuid(),
  group_id text not null check (group_id ~ '^(rank|room):[A-Za-z0-9_-]{1,100}$'),
  invite_id uuid not null references public.atlas_invites(id),
  name text not null check (char_length(name) between 1 and 30),
  role text not null default '' check (char_length(role) <= 100),
  return_hash text not null unique check (return_hash ~ '^[0-9a-f]{64}$'),
  return_replaced_at timestamptz,
  created_at timestamptz not null default now()
);
create index atlas_participants_group_idx on public.atlas_participants (group_id);
create index atlas_participants_invite_idx on public.atlas_participants (invite_id);

-- 2. Each shown round stays shown -----------------------------------------
create table public.atlas_shown_rounds (
  group_id text not null check (group_id ~ '^(rank|room):[A-Za-z0-9_-]{1,100}$'),
  round text not null,
  shown_at timestamptz not null default now(),
  shown_by uuid not null,
  primary key (group_id, round)
);
insert into public.atlas_shown_rounds (group_id, round, shown_at, shown_by)
  select id, shown_round, coalesce(shown_at, now()), shown_by from public.atlas_groups
  where shown_round is not null and shown_by is not null;
comment on column public.atlas_groups.shown_round is 'DEPRECATED: replaced by atlas_shown_rounds';
comment on column public.atlas_groups.shown_at is 'DEPRECATED: replaced by atlas_shown_rounds';
comment on column public.atlas_groups.shown_by is 'DEPRECATED: replaced by atlas_shown_rounds';

-- 3. Counters for the speed limit (only if you confirm it) -----------------
create table public.atlas_rate (
  key text not null,
  bucket timestamptz not null,
  hits integer not null default 1,
  primary key (key, bucket)
);

revoke all on public.atlas_invites, public.atlas_participants, public.atlas_shown_rounds, public.atlas_rate from public, anon, authenticated;
grant all on public.atlas_invites, public.atlas_participants, public.atlas_shown_rounds, public.atlas_rate to service_role;
alter table public.atlas_invites enable row level security;
alter table public.atlas_participants enable row level security;
alter table public.atlas_shown_rounds enable row level security;
alter table public.atlas_rate enable row level security;
-- No policies on purpose: only the server reaches these tables.

-- 4. Speed limit helper: true while under the limit ------------------------
create function public.atlas_rate_ok(p_key text, p_window interval, p_max integer)
returns boolean language plpgsql set search_path = public as $$
declare n integer; b timestamptz := to_timestamp(floor(extract(epoch from now()) / extract(epoch from p_window)) * extract(epoch from p_window));
begin
  delete from public.atlas_rate where bucket < now() - interval '1 day';
  insert into public.atlas_rate (key, bucket) values (p_key, b)
    on conflict (key, bucket) do update set hits = public.atlas_rate.hits + 1
    returning hits into n;
  return n <= p_max;
end $$;

-- 5. Organizer creates or switches off an invite link ----------------------
create function public.atlas_create_invite(p_group text, p_actor uuid, p_token_hash text)
returns uuid language plpgsql set search_path = public as $$
declare v uuid;
begin
  if p_actor is null or not public.atlas_is_organizer(p_group, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  insert into public.atlas_invites (group_id, token_hash, created_by) values (p_group, p_token_hash, p_actor) returning id into v;
  return v;
end $$;

create function public.atlas_revoke_invite(p_invite uuid, p_actor uuid)
returns void language plpgsql set search_path = public as $$
declare g text;
begin
  select group_id into g from public.atlas_invites where id = p_invite;
  if g is null or p_actor is null or not public.atlas_is_organizer(g, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  update public.atlas_invites set revoked_at = now() where id = p_invite and revoked_at is null;
end $$;

-- 6. Joining, replacing the return link, deleting my answers ---------------
-- p_visitor is a hash of the network address, used only for the speed limit; null skips the limit.
create function public.atlas_join(p_token_hash text, p_name text, p_role text, p_return_hash text, p_visitor text)
returns uuid language plpgsql set search_path = public as $$
declare i record; v uuid; n integer;
begin
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 30 then raise exception 'Type a name or initials, up to 30 characters'; end if;
  select * into i from public.atlas_invites where token_hash = p_token_hash and revoked_at is null;
  if not found then raise exception 'This invite link is not active'; end if;
  if p_visitor is not null and not public.atlas_rate_ok('join:' || i.id || ':' || p_visitor, interval '10 minutes', 20) then
    raise exception 'Too many people joined from here just now. Wait a few minutes and try again';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('atlas_invite:' || i.id, 0));
  select count(*) into n from public.atlas_participants where invite_id = i.id;
  if n >= 200 then raise exception 'This invite link is full. Ask the organizer for a new one'; end if;
  insert into public.atlas_participants (group_id, invite_id, name, role, return_hash)
    values (i.group_id, i.id, btrim(p_name), coalesce(btrim(p_role), ''), p_return_hash) returning id into v;
  return v;
end $$;

create function public.atlas_replace_return(p_old_hash text, p_new_hash text)
returns void language plpgsql set search_path = public as $$
begin
  update public.atlas_participants set return_hash = p_new_hash, return_replaced_at = now() where return_hash = p_old_hash;
  if not found then raise exception 'That return link is no longer valid'; end if;
end $$;

create function public.atlas_delete_my_answers(p_return_hash text)
returns integer language plpgsql set search_path = public as $$
declare v uuid; a integer; b integer;
begin
  select id into v from public.atlas_participants where return_hash = p_return_hash for update;
  if v is null then raise exception 'That return link is no longer valid'; end if;
  delete from public.atlas_ranks where owner_id = v; get diagnostics a = row_count;
  delete from public.atlas_responses where owner_id = v; get diagnostics b = row_count;
  delete from public.atlas_participants where id = v;
  return a + b;
end $$;

-- 7. Showing a result now records the round, so earlier rounds stay shown ---
create or replace function public.atlas_show_result(p_group text, p_actor uuid, p_round text)
returns void language plpgsql set search_path = public as $$
begin
  if p_actor is null or not public.atlas_is_organizer(p_group, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  if p_round is null then raise exception 'Name the round to show'; end if;
  perform pg_advisory_xact_lock(hashtextextended('atlas_group:' || p_group, 0));
  insert into public.atlas_shown_rounds (group_id, round, shown_by) values (p_group, p_round, p_actor)
    on conflict (group_id, round) do nothing;
end $$;

create function public.atlas_hide_result(p_group text, p_actor uuid, p_round text)
returns void language plpgsql set search_path = public as $$
begin
  if p_actor is null or not public.atlas_is_organizer(p_group, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('atlas_group:' || p_group, 0));
  delete from public.atlas_shown_rounds where group_id = p_group and round = p_round;
end $$;

-- 8. Saving: as approved before, plus participants and the old-round check --
create or replace function public.save_contributor_atlas(p_collection text, p_id text, p_user uuid, p_data jsonb)
returns void language plpgsql set search_path = public as $$
declare
  t text; old_owner uuid; old_data jsonb; present boolean;
  ref jsonb; g text; pg text; is_participant boolean := false; dup boolean := false;
  is_closed boolean := false; new_shown boolean := false; old_shown boolean := false;
begin
  if p_user is null then raise exception 'Sign in to contribute'; end if;
  if p_collection not in ('responses','options','questions','lists','ranks') then raise exception 'Invalid collection'; end if;
  t := 'atlas_' || p_collection;
  perform pg_advisory_xact_lock(hashtextextended(t || ':' || p_id, 0));
  if p_collection = 'responses' then select owner_id, data into old_owner, old_data from public.atlas_responses where id = p_id for update;
  elsif p_collection = 'options' then select owner_id, data into old_owner, old_data from public.atlas_options where id = p_id for update;
  elsif p_collection = 'questions' then select owner_id, data into old_owner, old_data from public.atlas_questions where id = p_id for update;
  elsif p_collection = 'lists' then select owner_id, data into old_owner, old_data from public.atlas_lists where id = p_id for update;
  elsif p_collection = 'ranks' then select owner_id, data into old_owner, old_data from public.atlas_ranks where id = p_id for update;
  end if;
  present := found;
  if present then
    if old_owner is null then raise exception 'Older entries are locked'; end if;
    if old_owner <> p_user then raise exception 'Only the person who made this entry can change it'; end if;
  elsif p_data is null then
    raise exception 'Entry does not exist';
  end if;

  ref := coalesce(p_data, old_data);
  g := public.atlas_entry_group(p_collection, ref);
  -- A participant who joined by invite can save only rankings and responses, and only in their own group.
  select group_id into pg from public.atlas_participants where id = p_user;
  is_participant := found;
  if is_participant and (p_collection not in ('ranks','responses') or g is distinct from pg) then
    raise exception 'You can save only in the group you joined';
  end if;
  -- Someone who joined by invite speaks for themselves only: one ranking each.
  if is_participant and not present and p_data is not null then
    if p_collection = 'ranks' then
      select exists (select 1 from public.atlas_ranks where owner_id = p_user and data is not null
        and public.atlas_entry_group('ranks', data) = g) into dup;
    else
      select exists (select 1 from public.atlas_responses where owner_id = p_user and data is not null
        and public.atlas_entry_group('responses', data) = g
        and public.atlas_entry_round('responses', data) is not distinct from public.atlas_entry_round('responses', p_data)) into dup;
    end if;
    if dup then raise exception 'You have already ranked here. Remove your ranking first to rank again'; end if;
  end if;

  if p_collection in ('ranks','responses') then
    if present and old_data is not null and p_data is not null
       and public.atlas_entry_group(p_collection, old_data) is distinct from g then
      raise exception 'An entry cannot be moved to another group';
    end if;
    if g is not null then
      perform pg_advisory_xact_lock(hashtextextended('atlas_group:' || g, 0));
      select closed_at is not null into is_closed from public.atlas_groups where id = g;
      is_closed := coalesce(is_closed, false);
      new_shown := p_data is not null and exists (select 1 from public.atlas_shown_rounds
        where group_id = g and round = public.atlas_entry_round(p_collection, p_data));
      old_shown := old_data is not null and exists (select 1 from public.atlas_shown_rounds
        where group_id = g and round = public.atlas_entry_round(p_collection, old_data));
    end if;
    if is_closed then raise exception 'This question is closed'; end if;
    if new_shown or old_shown then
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
  if p_collection = 'responses' then update public.atlas_responses set data = p_data where id = p_id;
    elsif p_collection = 'options' then update public.atlas_options set data = p_data where id = p_id;
    elsif p_collection = 'questions' then update public.atlas_questions set data = p_data where id = p_id;
    elsif p_collection = 'lists' then update public.atlas_lists set data = p_data where id = p_id;
    elsif p_collection = 'ranks' then update public.atlas_ranks set data = p_data where id = p_id;
    end if;
  else
  if p_collection = 'responses' then insert into public.atlas_responses (id, data, owner_id) values (p_id, p_data, p_user);
    elsif p_collection = 'options' then insert into public.atlas_options (id, data, owner_id) values (p_id, p_data, p_user);
    elsif p_collection = 'questions' then insert into public.atlas_questions (id, data, owner_id) values (p_id, p_data, p_user);
    elsif p_collection = 'lists' then insert into public.atlas_lists (id, data, owner_id) values (p_id, p_data, p_user);
    elsif p_collection = 'ranks' then insert into public.atlas_ranks (id, data, owner_id) values (p_id, p_data, p_user);
    end if;
    -- Whoever writes a question of their own organizes it. Built-in questions and ranking boards get organizers by name only.
    if p_collection = 'questions' and p_id ~ '^[A-Za-z0-9_-]{1,98}$' then
      insert into public.atlas_group_organizers (group_id, user_id, added_by) values ('room:u-' || p_id, p_user, p_user)
        on conflict do nothing;
    end if;
  end if;
end $$;

-- 9. None of these can be called by visitors or signed-in people directly --
revoke execute on function
  public.atlas_rate_ok(text, interval, integer), public.atlas_create_invite(text, uuid, text),
  public.atlas_revoke_invite(uuid, uuid), public.atlas_join(text, text, text, text, text),
  public.atlas_replace_return(text, text), public.atlas_delete_my_answers(text),
  public.atlas_show_result(text, uuid, text), public.atlas_hide_result(text, uuid, text),
  public.save_contributor_atlas(text, text, uuid, jsonb)
  from public, anon, authenticated;
grant execute on function
  public.atlas_rate_ok(text, interval, integer), public.atlas_create_invite(text, uuid, text),
  public.atlas_revoke_invite(uuid, uuid), public.atlas_join(text, text, text, text, text),
  public.atlas_replace_return(text, text), public.atlas_delete_my_answers(text),
  public.atlas_show_result(text, uuid, text), public.atlas_hide_result(text, uuid, text),
  public.save_contributor_atlas(text, text, uuid, jsonb)
  to service_role;

-- 10. People who already wrote a question of their own organize it ---------
insert into public.atlas_group_organizers (group_id, user_id, added_by)
  select 'room:u-' || id, owner_id, owner_id from public.atlas_questions
  where owner_id is not null and data is not null and id ~ '^[A-Za-z0-9_-]{1,98}$'
  on conflict do nothing;
