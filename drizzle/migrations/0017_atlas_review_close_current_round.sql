CREATE FUNCTION public.atlas_review_round(p_group text) RETURNS text LANGUAGE sql STABLE SET search_path=public AS $$
 -- Built-in and authored Decision rooms both start with the existing a,b,c identifiers.
 SELECT string_agg(id,'|' ORDER BY id COLLATE "C") FROM (SELECT unnest(ARRAY['a','b','c']) AS id UNION SELECT id FROM public.atlas_options WHERE data->>'q'=substring(p_group from 6)) ids
$$;
REVOKE EXECUTE ON FUNCTION public.atlas_review_round(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.atlas_review_round(text) TO service_role;
CREATE OR REPLACE FUNCTION public.atlas_close_group(p_group text,p_actor uuid,p_closed boolean) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE s public.atlas_review_snapshots%ROWTYPE; k text; n integer;
BEGIN
 IF p_actor IS NULL OR NOT public.atlas_is_organizer(p_group,p_actor) THEN RAISE EXCEPTION 'Only an organizer of this group can do this'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||p_group,0));
 IF p_closed AND p_group LIKE 'room:%' THEN
   k:=public.atlas_review_round(p_group);
   SELECT count(*) INTO n FROM public.atlas_responses WHERE data->>'q'=substring(p_group from 6) AND data->>'set'=k AND NOT is_test;
   IF n>=3 AND EXISTS(SELECT 1 FROM public.atlas_shown_rounds WHERE group_id=p_group AND round=k) THEN
     SELECT * INTO s FROM public.atlas_review_snapshots WHERE group_id=p_group AND round_key=k AND current ORDER BY recorded_at DESC,id DESC LIMIT 1;
     IF s.id IS NULL OR s.version_fingerprint IS DISTINCT FROM public.atlas_review_basis(p_group) THEN RAISE EXCEPTION 'Show and reload the current Decision Review before closing'; END IF;
     IF EXISTS(SELECT 1 FROM public.atlas_responses r WHERE r.data->>'q'=substring(p_group from 6) AND r.data->>'set'=s.round_key AND NOT r.is_test AND r.data->'live'->>'for'=s.result_key AND r.data->'live'->>'v' IN('but','no') AND NOT EXISTS(SELECT 1 FROM public.atlas_review_answers a JOIN public.atlas_review_owner_responses o ON o.review_answer_id=a.id WHERE a.snapshot_id=s.id AND a.source_response_id=r.id AND a.current AND a.answer_fingerprint=md5((r.data->'live')::text) AND length(btrim(o.reply))>0)) THEN RAISE EXCEPTION 'Write an owner response to every current No and concern before closing'; END IF;
   END IF;
 END IF;
 INSERT INTO public.atlas_groups(id,closed_at,closed_by) VALUES(p_group,CASE WHEN p_closed THEN now() END,CASE WHEN p_closed THEN p_actor END) ON CONFLICT(id) DO UPDATE SET closed_at=excluded.closed_at,closed_by=excluded.closed_by,updated_at=now();
END $$;
CREATE OR REPLACE FUNCTION public.atlas_review_before_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE g text; oldg text; changed boolean; edits_content boolean:=true;
BEGIN
 IF TG_TABLE_NAME='atlas_responses' THEN
   g:=public.atlas_entry_group('responses',CASE WHEN TG_OP='DELETE' THEN OLD.data ELSE NEW.data END);
   IF TG_OP<>'INSERT' THEN oldg:=public.atlas_entry_group('responses',OLD.data); END IF;
   changed:=TG_OP<>'UPDATE';
   IF TG_OP='UPDATE' THEN
     changed:=NEW.data->'order' IS DISTINCT FROM OLD.data->'order' OR NEW.data->'set' IS DISTINCT FROM OLD.data->'set' OR NEW.is_test IS DISTINCT FROM OLD.is_test OR NEW.data IS NULL;
     edits_content:=NEW.data IS DISTINCT FROM OLD.data;
   END IF;
 ELSIF TG_TABLE_NAME='atlas_options' THEN
   g:='room:'||COALESCE(CASE WHEN TG_OP='DELETE' THEN OLD.data->>'q' ELSE NEW.data->>'q' END,'');
   IF TG_OP<>'INSERT' THEN oldg:='room:'||COALESCE(OLD.data->>'q',''); END IF;
   changed:=true;
   IF TG_OP='UPDATE' THEN edits_content:=NEW.data IS DISTINCT FROM OLD.data; END IF;
 ELSE
   g:='room:u-'||CASE WHEN TG_OP='DELETE' THEN OLD.id ELSE NEW.id END; oldg:=g; changed:=true;
   IF TG_OP='UPDATE' THEN edits_content:=NEW.data IS DISTINCT FROM OLD.data; END IF;
 END IF;
 IF oldg IS NOT NULL AND oldg IS DISTINCT FROM g THEN PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||oldg,0)); END IF;
 IF g IS NOT NULL THEN PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||g,0)); END IF;
 IF TG_OP<>'DELETE' AND edits_content AND EXISTS(SELECT 1 FROM public.atlas_groups WHERE id=g AND closed_at IS NOT NULL) THEN RAISE EXCEPTION 'This question is closed'; END IF;
 IF changed THEN UPDATE public.atlas_review_snapshots SET current=false WHERE group_id IN(g,oldg) AND current; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;