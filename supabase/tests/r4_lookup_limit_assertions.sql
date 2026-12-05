SET ROLE anon;
DO $$
BEGIN
  BEGIN
    PERFORM public.reserve_os_lookup_r4(repeat('a',64),repeat('b',64));
    RAISE EXCEPTION 'anonymous caller unexpectedly reserved lookup';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;
SET ROLE authenticated;
DO $$
BEGIN
  BEGIN
    PERFORM public.reserve_os_lookup_r4(repeat('a',64),repeat('b',64));
    RAISE EXCEPTION 'authenticated caller unexpectedly reserved lookup';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;
SET ROLE service_role;
DO $$
BEGIN
  BEGIN
    PERFORM public.reserve_os_lookup_r4('invalid',repeat('b',64));
    RAISE EXCEPTION 'invalid digest accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL;
  END;
  IF NOT (SELECT allowed FROM public.reserve_os_lookup_r4(repeat('a',64),repeat('b',64))) THEN
    RAISE EXCEPTION 'first valid lookup refused';
  END IF;
END $$;
RESET ROLE;
