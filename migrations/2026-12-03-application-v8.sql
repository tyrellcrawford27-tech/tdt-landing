-- Additive only. Apply before deploying the v8 public form.
-- v8 asks whether the fully online program works for the applicant.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS online_fit TEXT;
NOTIFY pgrst, 'reload schema';
COMMIT;
