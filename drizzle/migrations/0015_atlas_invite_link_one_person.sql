-- One invite link, one person: a link that could be used again and again let one holder join under several names and rank several times.
create or replace function public.atlas_join(p_token_hash text, p_name text, p_role text, p_return_hash text, p_visitor text)
returns uuid language plpgsql set search_path = public as $$
declare i record; v uuid;
begin
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 30 then raise exception 'Type a name or initials, up to 30 characters'; end if;
  select * into i from public.atlas_invites where token_hash = p_token_hash and revoked_at is null;
  if not found then raise exception 'This invite link is not active'; end if;
  if p_visitor is not null and not public.atlas_rate_ok('join:' || i.id || ':' || p_visitor, interval '10 minutes', 20) then
    raise exception 'Too many people joined from here just now. Wait a few minutes and try again';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('atlas_invite:' || i.id, 0));
  if exists (select 1 from public.atlas_participants where invite_id = i.id) then
    raise exception 'This invite link has already been used. Ask the organizer for a new one';
  end if;
  insert into public.atlas_participants (group_id, invite_id, name, role, return_hash)
    values (i.group_id, i.id, btrim(p_name), coalesce(btrim(p_role), ''), p_return_hash) returning id into v;
  return v;
end $$;

-- The same rule held by the table itself, whatever code writes to it.
create unique index atlas_participants_one_per_invite on public.atlas_participants (invite_id);