-- Synthetic assertions using ordinary PostgreSQL role, no production connection.
SET ROLE anon;
DO $$
BEGIN
  IF (SELECT count(id) FROM public.reviews) <> 1 THEN
    RAISE EXCEPTION 'review RLS mismatch';
  END IF;
  IF (SELECT count(id) FROM public.reviews_public) <> 1 THEN
    RAISE EXCEPTION 'security_invoker review RLS mismatch';
  END IF;
  BEGIN
    PERFORM client_phone FROM public.reviews;
    RAISE EXCEPTION 'private review column unexpectedly readable';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    PERFORM * FROM public.reviews;
    RAISE EXCEPTION 'review star unexpectedly readable';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    PERFORM * FROM public.og_validation_status;
    RAISE EXCEPTION 'OG diagnostics unexpectedly readable';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.og_validation_status VALUES ('10000000-0000-0000-0000-000000000001','fixture');
    RAISE EXCEPTION 'OG insert unexpectedly authorized';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;
INSERT INTO public.ordens_servico VALUES
  ('20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000002',NULL),
  ('20000000-0000-0000-0000-000000000003',NULL);
DO $$
BEGIN
  BEGIN
    INSERT INTO public.ordens_servico VALUES ('20000000-0000-0000-0000-000000000004','30000000-0000-0000-0000-000000000001');
    RAISE EXCEPTION 'duplicate lead insert unexpectedly succeeded';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    UPDATE public.ordens_servico SET lead_id='30000000-0000-0000-0000-000000000001'
      WHERE id='20000000-0000-0000-0000-000000000002';
    RAISE EXCEPTION 'duplicate lead update unexpectedly succeeded';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  IF (SELECT count(*) FROM public.ordens_servico WHERE lead_id IS NULL) <> 2 THEN
    RAISE EXCEPTION 'unlinked order contract violated';
  END IF;
END $$;
SELECT 'PASS: synthetic review RLS / OG denial / OS lead uniqueness' AS result;
