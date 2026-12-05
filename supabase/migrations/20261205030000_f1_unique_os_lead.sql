-- R4 F1. One commercial order per non-null lead, across concurrent writers.
-- Isolated candidate, not authorized for production application.
-- Fail rather than silently delete/merge existing orders or accept a wrong index.
BEGIN;
LOCK TABLE public.ordens_servico IN SHARE MODE;
DO $$
BEGIN
  IF EXISTS (
    SELECT lead_id FROM public.ordens_servico
    WHERE lead_id IS NOT NULL GROUP BY lead_id HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'OS lead uniqueness conflict: reconcile existing records in an authorized environment';
  END IF;
END $$;
CREATE UNIQUE INDEX ordens_servico_one_order_per_lead_r4
  ON public.ordens_servico (lead_id) WHERE lead_id IS NOT NULL;
COMMIT;
