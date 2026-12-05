SET ROLE service_role;
INSERT INTO public.os_public_sessions VALUES ('40000000-0000-4000-8000-000000000001',now()+interval '30 minutes',NULL);
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.os_public_sessions WHERE id='40000000-0000-4000-8000-000000000001' AND revoked_at IS NULL AND expires_at > now()) THEN
    RAISE EXCEPTION 'active session missing';
  END IF;
END $$;
UPDATE public.os_public_sessions SET revoked_at=now() WHERE id='40000000-0000-4000-8000-000000000001' AND revoked_at IS NULL;
RESET ROLE;
SET ROLE service_role;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.os_public_sessions WHERE id='40000000-0000-4000-8000-000000000001' AND revoked_at IS NULL AND expires_at > now()) THEN
    RAISE EXCEPTION 'revoked session still active';
  END IF;
END $$;
RESET ROLE;
SET ROLE anon;
DO $$
BEGIN
  BEGIN
    PERFORM id FROM public.os_public_sessions;
    RAISE EXCEPTION 'anon session read unexpectedly authorized';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;
SET ROLE authenticated;
DO $$
BEGIN
  BEGIN
    UPDATE public.os_public_sessions SET revoked_at=NULL;
    RAISE EXCEPTION 'authenticated session modification unexpectedly authorized';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;
SELECT 'PASS: persistent session revocation and role isolation' AS result;
