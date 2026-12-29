DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['atlas_responses','atlas_options','atlas_questions','atlas_lists','atlas_ranks'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS shared_read ON public.%I', t);
    EXECUTE format('REVOKE SELECT ON public.%I FROM anon, authenticated', t);
    IF EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename=t) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime DROP TABLE public.%I', t);
    END IF;
  END LOOP;
END $$;