DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['atlas_responses','atlas_options','atlas_questions','atlas_lists','atlas_ranks'] LOOP
EXECUTE format('DROP POLICY IF EXISTS shared_create ON public.%I',t);
EXECUTE format('DROP POLICY IF EXISTS shared_edit ON public.%I',t);
EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON public.%I FROM anon, authenticated',t);
END LOOP; END $$;