-- A signed-in account could add several rankings to one group by choosing a new entry id each time. The one-ranking rule now covers every saver.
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
  -- One ranking each, for signed-in accounts and invite-link participants alike, so nobody counts twice in a group result.
  -- The lock makes two saves by the same person in the same group wait for each other.
  if p_data is not null and p_collection in ('ranks','responses') then
    perform pg_advisory_xact_lock(hashtextextended('atlas_saver:' || p_user::text || ':' || coalesce(g, ''), 0));
    if p_collection = 'ranks' then
      select exists (select 1 from public.atlas_ranks where owner_id = p_user and id <> p_id and data is not null
        and public.atlas_entry_group('ranks', data) = g) into dup;
    else
      select exists (select 1 from public.atlas_responses where owner_id = p_user and id <> p_id and data is not null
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
    -- The first signed-in account to save in a group that nobody organizes and nobody has saved in yet becomes its organizer.
    -- People who joined by invite link never do: their group already has one.
    if p_collection in ('ranks','responses') and g is not null and not is_participant
       and not exists (select 1 from public.atlas_group_organizers where group_id = g)
       and not exists (select 1 from public.atlas_ranks where id <> p_id and public.atlas_entry_group('ranks', data) = g)
       and not exists (select 1 from public.atlas_responses where id <> p_id and public.atlas_entry_group('responses', data) = g) then
      insert into public.atlas_group_organizers (group_id, user_id, added_by) values (g, p_user, p_user)
        on conflict do nothing;
    end if;
    if p_collection = 'questions' and p_id ~ '^[A-Za-z0-9_-]{1,98}$' then
      insert into public.atlas_group_organizers (group_id, user_id, added_by) values ('room:u-' || p_id, p_user, p_user)
        on conflict do nothing;
    end if;
  end if;
end $$;
revoke execute on function public.save_contributor_atlas(text, text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.save_contributor_atlas(text, text, uuid, jsonb) to service_role;
