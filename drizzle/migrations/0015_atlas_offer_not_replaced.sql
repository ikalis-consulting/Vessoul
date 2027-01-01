CREATE OR REPLACE FUNCTION public.atlas_link_entry(p_collection text, p_id text, p_actor uuid, p_owner uuid)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare t text; d jsonb; o uuid; f uuid; g text; present boolean;
begin
  if p_collection not in ('ranks','responses') then raise exception 'Invalid collection'; end if;
  if p_owner is null then raise exception 'No account to link to'; end if;
  t := 'atlas_' || p_collection;
  execute format('select data, owner_id, offered_to from public.%I where id = $1 for update', t) into d, o, f using p_id;
  get diagnostics present = row_count;
  if not present then raise exception 'Entry does not exist'; end if;
  g := public.atlas_entry_group(p_collection, d);
  if g is null or p_actor is null or not public.atlas_is_organizer(g, p_actor) then
    raise exception 'Only an organizer of this group can do this';
  end if;
  if o is not null then raise exception 'This entry already belongs to an account'; end if;
  if p_owner = p_actor then raise exception 'An organizer cannot link an entry to their own account'; end if;
  -- A pending offer stays with the person it was made to until they answer, so nobody can take away their chance to claim the entry.
  if f is not null and f <> p_owner then raise exception 'This entry already has an offer waiting for an answer'; end if;
  if f is not null then return; end if;
  execute format('update public.%I set offered_to = $1, linked_by = $2, linked_at = now() where id = $3', t)
    using p_owner, p_actor, p_id;
end $function$;