CREATE TABLE public.atlas_review_snapshots (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), group_id text NOT NULL CHECK(group_id LIKE 'room:%'), round_key text NOT NULL, result_key text NOT NULL, version_fingerprint text NOT NULL, options jsonb NOT NULL CHECK(jsonb_typeof(options)='array'), group_order jsonb NOT NULL CHECK(jsonb_typeof(group_order)='array'), rankings_count integer NOT NULL DEFAULT 0, wording_recorded_at_reveal boolean NOT NULL DEFAULT false, current boolean NOT NULL DEFAULT true, recorded_at timestamptz NOT NULL DEFAULT now(), UNIQUE(group_id,round_key,result_key,version_fingerprint));
CREATE INDEX atlas_review_snapshots_group_history ON public.atlas_review_snapshots(group_id,recorded_at,id);
CREATE UNIQUE INDEX atlas_review_snapshots_current_round ON public.atlas_review_snapshots(group_id,round_key) WHERE current;
GRANT ALL ON public.atlas_review_snapshots TO service_role;
REVOKE ALL ON public.atlas_review_snapshots FROM PUBLIC,anon,authenticated;
ALTER TABLE public.atlas_review_snapshots ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.atlas_review_answers(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), snapshot_id uuid NOT NULL REFERENCES public.atlas_review_snapshots(id) ON DELETE CASCADE, source_response_id text NOT NULL REFERENCES public.atlas_responses(id) ON DELETE CASCADE, answer_kind text NOT NULL CHECK(answer_kind IN('yes','but','no')), condition_text text NOT NULL DEFAULT '' CHECK(length(condition_text)<=400), answer_fingerprint text NOT NULL, current boolean NOT NULL DEFAULT true, recorded_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX atlas_review_answers_snapshot_history ON public.atlas_review_answers(snapshot_id,recorded_at,id);
CREATE INDEX atlas_review_answers_source ON public.atlas_review_answers(source_response_id);
CREATE UNIQUE INDEX atlas_review_answers_one_current ON public.atlas_review_answers(snapshot_id,source_response_id) WHERE current;
GRANT ALL ON public.atlas_review_answers TO service_role;
REVOKE ALL ON public.atlas_review_answers FROM PUBLIC,anon,authenticated;
ALTER TABLE public.atlas_review_answers ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.atlas_review_owner_responses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),review_answer_id uuid NOT NULL REFERENCES public.atlas_review_answers(id) ON DELETE CASCADE,reply text NOT NULL CHECK(length(btrim(reply)) BETWEEN 1 AND 1500),proposed_revision text NOT NULL DEFAULT '' CHECK(length(proposed_revision)<=700),responding_organizer uuid NOT NULL,recorded_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX atlas_review_owner_responses_answer_history ON public.atlas_review_owner_responses(review_answer_id,recorded_at,id);
GRANT ALL ON public.atlas_review_owner_responses TO service_role;
REVOKE ALL ON public.atlas_review_owner_responses FROM PUBLIC,anon,authenticated;
ALTER TABLE public.atlas_review_owner_responses ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.atlas_review_basis(p_group text) RETURNS text LANGUAGE sql STABLE SET search_path=public AS $$
 SELECT md5(jsonb_build_object('ranks',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',id,'set',data->'set','order',data->'order','test',is_test) ORDER BY id) FROM public.atlas_responses WHERE data->>'q'=substring(p_group from 6)), '[]'::jsonb),'options',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',id,'data',data) ORDER BY id) FROM public.atlas_options WHERE data->>'q'=substring(p_group from 6)),'[]'::jsonb),'question',(SELECT data FROM public.atlas_questions WHERE 'room:u-'||id=p_group))::text)
$$;
CREATE FUNCTION public.atlas_review_sync_answer(p_source text) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE r public.atlas_responses%ROWTYPE; s public.atlas_review_snapshots%ROWTYPE; a public.atlas_review_answers%ROWTYPE; f text;
BEGIN
 SELECT * INTO r FROM public.atlas_responses WHERE id=p_source;
 IF NOT FOUND OR r.data IS NULL THEN DELETE FROM public.atlas_review_answers WHERE source_response_id=p_source; RETURN; END IF;
 FOR s IN SELECT * FROM public.atlas_review_snapshots WHERE group_id=public.atlas_entry_group('responses',r.data) AND current LOOP
   SELECT * INTO a FROM public.atlas_review_answers WHERE snapshot_id=s.id AND source_response_id=p_source AND current;
   f:=md5(COALESCE((r.data->'live')::text,''));
   IF r.is_test OR r.data->>'set' IS DISTINCT FROM s.round_key OR r.data->'live'->>'for' IS DISTINCT FROM s.result_key OR COALESCE(r.data->'live'->>'v','') NOT IN('yes','but','no') THEN
     UPDATE public.atlas_review_answers SET current=false WHERE snapshot_id=s.id AND source_response_id=p_source AND current;
   ELSIF a.id IS NULL OR a.answer_fingerprint<>f THEN
     UPDATE public.atlas_review_answers SET current=false WHERE snapshot_id=s.id AND source_response_id=p_source AND current;
     INSERT INTO public.atlas_review_answers(snapshot_id,source_response_id,answer_kind,condition_text,answer_fingerprint) VALUES(s.id,p_source,r.data->'live'->>'v',COALESCE(r.data->'live'->>'note',''),f);
   END IF;
 END LOOP;
END $$;
CREATE FUNCTION public.atlas_review_register(p_group text,p_round text,p_result text,p_basis text,p_options jsonb,p_order jsonb,p_count integer,p_at_reveal boolean) RETURNS uuid LANGUAGE plpgsql SET search_path=public AS $$
DECLARE v uuid; r record;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||p_group,0));
 IF p_group NOT LIKE 'room:%' OR NOT EXISTS(SELECT 1 FROM public.atlas_shown_rounds WHERE group_id=p_group AND round=p_round) THEN RAISE EXCEPTION 'The organizer has not shown this result'; END IF;
 IF p_count<3 OR p_result IS NULL OR jsonb_typeof(p_options)<>'array' OR jsonb_typeof(p_order)<>'array' THEN RAISE EXCEPTION 'A review needs a verified group result'; END IF;
 IF p_basis IS DISTINCT FROM public.atlas_review_basis(p_group) THEN RAISE EXCEPTION 'The options or rankings changed. Reload the review'; END IF;
 UPDATE public.atlas_review_snapshots SET current=false WHERE group_id=p_group AND current AND (round_key<>p_round OR version_fingerprint<>p_basis OR result_key<>p_result);
 INSERT INTO public.atlas_review_snapshots(group_id,round_key,result_key,version_fingerprint,options,group_order,rankings_count,wording_recorded_at_reveal) VALUES(p_group,p_round,p_result,p_basis,p_options,p_order,p_count,p_at_reveal)
 ON CONFLICT(group_id,round_key,result_key,version_fingerprint) DO UPDATE SET current=true,wording_recorded_at_reveal=atlas_review_snapshots.wording_recorded_at_reveal OR excluded.wording_recorded_at_reveal RETURNING id INTO v;
 FOR r IN SELECT id FROM public.atlas_responses WHERE data->>'q'=substring(p_group from 6) AND data->>'set'=p_round LOOP PERFORM public.atlas_review_sync_answer(r.id); END LOOP;
 RETURN v;
END $$;
CREATE FUNCTION public.atlas_review_reply(p_answer uuid,p_actor uuid,p_reply text,p_revision text) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE a public.atlas_review_answers%ROWTYPE; s public.atlas_review_snapshots%ROWTYPE;
BEGIN
 SELECT * INTO a FROM public.atlas_review_answers WHERE id=p_answer;
 SELECT * INTO s FROM public.atlas_review_snapshots WHERE id=a.snapshot_id;
 IF s.id IS NULL OR p_actor IS NULL OR NOT public.atlas_is_organizer(s.group_id,p_actor) THEN RAISE EXCEPTION 'Only an organizer of this group can do this'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||s.group_id,0));
 SELECT * INTO a FROM public.atlas_review_answers WHERE id=p_answer;
 SELECT * INTO s FROM public.atlas_review_snapshots WHERE id=a.snapshot_id;
 IF NOT a.current OR NOT s.current OR a.answer_kind NOT IN('but','no') OR s.version_fingerprint IS DISTINCT FROM public.atlas_review_basis(s.group_id) OR NOT EXISTS(SELECT 1 FROM public.atlas_shown_rounds WHERE group_id=s.group_id AND round=s.round_key) THEN RAISE EXCEPTION 'This condition changed. Reload the review'; END IF;
 IF EXISTS(SELECT 1 FROM public.atlas_groups WHERE id=s.group_id AND closed_at IS NOT NULL) THEN RAISE EXCEPTION 'This question is closed'; END IF;
 IF p_reply IS NULL OR length(btrim(p_reply)) NOT BETWEEN 1 AND 1500 OR length(COALESCE(p_revision,''))>700 THEN RAISE EXCEPTION 'Write a response before saving'; END IF;
 INSERT INTO public.atlas_review_owner_responses(review_answer_id,reply,proposed_revision,responding_organizer) VALUES(p_answer,btrim(p_reply),COALESCE(p_revision,''),p_actor);
END $$;

CREATE FUNCTION public.atlas_review_before_change() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE g text; oldg text; changed boolean;
BEGIN
 IF TG_TABLE_NAME='atlas_responses' THEN
   g:=public.atlas_entry_group('responses',CASE WHEN TG_OP='DELETE' THEN OLD.data ELSE NEW.data END);
   IF TG_OP<>'INSERT' THEN oldg:=public.atlas_entry_group('responses',OLD.data); END IF;
   changed:=TG_OP<>'UPDATE';
   IF TG_OP='UPDATE' THEN changed:=NEW.data->'order' IS DISTINCT FROM OLD.data->'order' OR NEW.data->'set' IS DISTINCT FROM OLD.data->'set' OR NEW.is_test IS DISTINCT FROM OLD.is_test OR NEW.data IS NULL; END IF;
 ELSIF TG_TABLE_NAME='atlas_options' THEN
   g:='room:'||COALESCE(CASE WHEN TG_OP='DELETE' THEN OLD.data->>'q' ELSE NEW.data->>'q' END,'');
   IF TG_OP<>'INSERT' THEN oldg:='room:'||COALESCE(OLD.data->>'q',''); END IF;
   changed:=true;
 ELSE
   g:='room:u-'||CASE WHEN TG_OP='DELETE' THEN OLD.id ELSE NEW.id END; oldg:=g; changed:=true;
 END IF;
 -- Every answer/wording change and final closure take the same group lock.
 IF oldg IS NOT NULL AND oldg IS DISTINCT FROM g THEN PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||oldg,0)); END IF;
 IF g IS NOT NULL THEN PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||g,0)); END IF;
 IF TG_OP<>'DELETE' AND EXISTS(SELECT 1 FROM public.atlas_groups WHERE id=g AND closed_at IS NOT NULL) THEN RAISE EXCEPTION 'This question is closed'; END IF;
 IF changed THEN UPDATE public.atlas_review_snapshots SET current=false WHERE group_id IN(g,oldg) AND current; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE FUNCTION public.atlas_review_after_answer() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN PERFORM public.atlas_review_sync_answer(NEW.id); RETURN NEW; END $$;
CREATE TRIGGER atlas_review_lock_responses BEFORE INSERT OR UPDATE OR DELETE ON public.atlas_responses FOR EACH ROW EXECUTE FUNCTION public.atlas_review_before_change();
CREATE TRIGGER atlas_review_lock_options BEFORE INSERT OR UPDATE OR DELETE ON public.atlas_options FOR EACH ROW EXECUTE FUNCTION public.atlas_review_before_change();
CREATE TRIGGER atlas_review_lock_questions BEFORE INSERT OR UPDATE OR DELETE ON public.atlas_questions FOR EACH ROW EXECUTE FUNCTION public.atlas_review_before_change();
CREATE TRIGGER atlas_review_capture_answers AFTER INSERT OR UPDATE ON public.atlas_responses FOR EACH ROW EXECUTE FUNCTION public.atlas_review_after_answer();

CREATE OR REPLACE FUNCTION public.atlas_close_group(p_group text,p_actor uuid,p_closed boolean) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE s public.atlas_review_snapshots%ROWTYPE;
BEGIN
 IF p_actor IS NULL OR NOT public.atlas_is_organizer(p_group,p_actor) THEN RAISE EXCEPTION 'Only an organizer of this group can do this'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('atlas_group:'||p_group,0));
 IF p_closed AND p_group LIKE 'room:%' AND EXISTS(SELECT 1 FROM public.atlas_responses WHERE data->>'q'=substring(p_group from 6) AND NOT is_test) THEN
   SELECT * INTO s FROM public.atlas_review_snapshots WHERE group_id=p_group AND current ORDER BY recorded_at DESC,id DESC LIMIT 1;
   IF s.id IS NULL OR s.version_fingerprint IS DISTINCT FROM public.atlas_review_basis(p_group) OR NOT EXISTS(SELECT 1 FROM public.atlas_shown_rounds WHERE group_id=p_group AND round=s.round_key) THEN RAISE EXCEPTION 'Show and reload the current Decision Review before closing'; END IF;
   IF EXISTS(SELECT 1 FROM public.atlas_responses r WHERE r.data->>'q'=substring(p_group from 6) AND r.data->>'set'=s.round_key AND NOT r.is_test AND r.data->'live'->>'for'=s.result_key AND r.data->'live'->>'v' IN('but','no') AND NOT EXISTS(SELECT 1 FROM public.atlas_review_answers a JOIN public.atlas_review_owner_responses o ON o.review_answer_id=a.id WHERE a.snapshot_id=s.id AND a.source_response_id=r.id AND a.current AND a.answer_fingerprint=md5((r.data->'live')::text) AND length(btrim(o.reply))>0)) THEN RAISE EXCEPTION 'Write an owner response to every current No and concern before closing'; END IF;
 END IF;
 INSERT INTO public.atlas_groups(id,closed_at,closed_by) VALUES(p_group,CASE WHEN p_closed THEN now() END,CASE WHEN p_closed THEN p_actor END) ON CONFLICT(id) DO UPDATE SET closed_at=excluded.closed_at,closed_by=excluded.closed_by,updated_at=now();
END $$;
REVOKE EXECUTE ON FUNCTION public.atlas_review_basis(text),public.atlas_review_sync_answer(text),public.atlas_review_register(text,text,text,text,jsonb,jsonb,integer,boolean),public.atlas_review_reply(uuid,uuid,text,text),public.atlas_review_before_change(),public.atlas_review_after_answer() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.atlas_review_basis(text),public.atlas_review_sync_answer(text),public.atlas_review_register(text,text,text,text,jsonb,jsonb,integer,boolean),public.atlas_review_reply(uuid,uuid,text,text),public.atlas_review_before_change(),public.atlas_review_after_answer() TO service_role;