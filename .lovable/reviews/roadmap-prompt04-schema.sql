-- REVIEW DRAFT ONLY. Not an applied or complete migration.
-- Ship the validation functions and triggers in the companion review with these tables.
-- No backfill, existing-answer rewrite, cron or public/browser access.

CREATE TABLE public.atlas_review_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id text NOT NULL CHECK (group_id LIKE 'room:%'),
  round_key text NOT NULL CHECK (length(round_key) BETWEEN 1 AND 1000),
  result_key text NOT NULL CHECK (length(result_key) BETWEEN 1 AND 1000),
  version_fingerprint text NOT NULL CHECK (length(version_fingerprint) BETWEEN 1 AND 128),
  options jsonb NOT NULL CHECK (jsonb_typeof(options) = 'array'),
  group_order jsonb NOT NULL CHECK (jsonb_typeof(group_order) = 'array'),
  wording_recorded_at_reveal boolean NOT NULL DEFAULT false,
  current boolean NOT NULL DEFAULT true,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (group_id, round_key, result_key, version_fingerprint)
);
CREATE INDEX atlas_review_snapshots_group_history
  ON public.atlas_review_snapshots (group_id, recorded_at, id);
CREATE UNIQUE INDEX atlas_review_snapshots_current_round
  ON public.atlas_review_snapshots (group_id, round_key) WHERE current;
GRANT ALL ON public.atlas_review_snapshots TO service_role;
REVOKE ALL ON public.atlas_review_snapshots FROM PUBLIC, anon, authenticated;
ALTER TABLE public.atlas_review_snapshots ENABLE ROW LEVEL SECURITY;
-- No anon/authenticated policies: the verified server view is the only read path.

CREATE TABLE public.atlas_review_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_id uuid NOT NULL REFERENCES public.atlas_review_snapshots(id) ON DELETE CASCADE,
  source_response_id text NOT NULL REFERENCES public.atlas_responses(id) ON DELETE CASCADE,
  answer_kind text NOT NULL CHECK (answer_kind IN ('yes', 'but', 'no')),
  condition_text text NOT NULL DEFAULT '' CHECK (length(condition_text) <= 400),
  answer_fingerprint text NOT NULL CHECK (length(answer_fingerprint) BETWEEN 1 AND 128),
  current boolean NOT NULL DEFAULT true,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX atlas_review_answers_snapshot_history
  ON public.atlas_review_answers (snapshot_id, recorded_at, id);
CREATE INDEX atlas_review_answers_source
  ON public.atlas_review_answers (source_response_id);
CREATE UNIQUE INDEX atlas_review_answers_one_current
  ON public.atlas_review_answers (snapshot_id, source_response_id) WHERE current;
GRANT ALL ON public.atlas_review_answers TO service_role;
REVOKE ALL ON public.atlas_review_answers FROM PUBLIC, anon, authenticated;
ALTER TABLE public.atlas_review_answers ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.atlas_review_owner_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_answer_id uuid NOT NULL REFERENCES public.atlas_review_answers(id) ON DELETE CASCADE,
  reply text NOT NULL CHECK (length(btrim(reply)) BETWEEN 1 AND 1500),
  proposed_revision text NOT NULL DEFAULT '' CHECK (length(proposed_revision) <= 700),
  responding_organizer uuid NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX atlas_review_owner_responses_answer_history
  ON public.atlas_review_owner_responses (review_answer_id, recorded_at, id);
GRANT ALL ON public.atlas_review_owner_responses TO service_role;
REVOKE ALL ON public.atlas_review_owner_responses FROM PUBLIC, anon, authenticated;
ALTER TABLE public.atlas_review_owner_responses ENABLE ROW LEVEL SECURITY;

-- Companion migration requirements:
-- * Service-only snapshot registration with verified current-input fingerprint and group lock.
-- * Append-only exact-version review-answer synchronization; source deletion/null cleanup.
-- * Service-only organizer response function with membership, version, reveal and closed checks.
-- * Closure guard serialized with current-answer writes using atlas_group:<group> lock.
-- * Ranking/test/wording changes invalidate affected snapshots without deleting earlier history.
-- * No grants of EXECUTE to PUBLIC, anon or authenticated on any new privileged function.
