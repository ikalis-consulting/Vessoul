CREATE OR REPLACE FUNCTION public.save_contributor_atlas(p_collection text, p_id text, p_user uuid, p_data jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE t text; old_owner uuid; old_data jsonb; present boolean;
BEGIN
 IF p_user IS NULL THEN RAISE EXCEPTION 'Sign in to contribute'; END IF;
 IF p_collection NOT IN ('responses','options','questions','lists','ranks') THEN RAISE EXCEPTION 'Invalid collection'; END IF;
 t := 'atlas_' || p_collection;
 PERFORM pg_advisory_xact_lock(hashtextextended(t || ':' || p_id, 0));
 EXECUTE format('SELECT owner_id,data FROM public.%I WHERE id=$1 FOR UPDATE',t) INTO old_owner,old_data USING p_id;
 GET DIAGNOSTICS present = ROW_COUNT;
 IF present THEN
  IF old_owner IS NULL THEN RAISE EXCEPTION 'Older entries are locked'; END IF;
  IF old_owner <> p_user THEN
   IF p_data IS NULL THEN RAISE EXCEPTION 'Only the owner can remove this entry'; END IF;
   IF p_collection IN ('responses','ranks') AND (p_data - 'live') = (old_data - 'live') THEN NULL;
   ELSE RAISE EXCEPTION 'Only the owner can edit this entry'; END IF;
  END IF;
  EXECUTE format('UPDATE public.%I SET data=$1 WHERE id=$2',t) USING p_data,p_id;
 ELSE
  IF p_data IS NULL THEN RAISE EXCEPTION 'Entry does not exist'; END IF;
  EXECUTE format('INSERT INTO public.%I(id,data,owner_id) VALUES($1,$2,$3)',t) USING p_id,p_data,p_user;
 END IF;
END $$;
REVOKE ALL ON FUNCTION public.save_contributor_atlas(text,text,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_contributor_atlas(text,text,uuid,jsonb) TO service_role;