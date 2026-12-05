-- R4 isolated: reserve an OS lookup before any data read.
-- All callers must use this RPC instead of count-then-insert.
BEGIN;
CREATE FUNCTION public.reserve_os_lookup_r4(p_ip_hash text, p_telefone_hash text)
RETURNS TABLE (attempt_id uuid, allowed boolean)
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, public
AS $$
DECLARE
  ip_lock bigint;
  tel_lock bigint;
  cutoff timestamptz;
  ip_count bigint;
  tel_count bigint;
  result_id uuid;
  permitted boolean;
BEGIN
  IF p_ip_hash IS NULL OR p_telefone_hash IS NULL
    OR p_ip_hash !~ '^[a-f0-9]{64}$' OR p_telefone_hash !~ '^[a-f0-9]{64}$' THEN
    RAISE EXCEPTION 'invalid lookup digest' USING ERRCODE = '22023';
  END IF;
  ip_lock := hashtextextended('oti-os-ip:' || p_ip_hash, 0);
  tel_lock := hashtextextended('oti-os-tel:' || p_telefone_hash, 0);
  -- A consistent global order prevents lock inversion.
  PERFORM pg_advisory_xact_lock(least(ip_lock, tel_lock));
  IF ip_lock <> tel_lock THEN
    PERFORM pg_advisory_xact_lock(greatest(ip_lock, tel_lock));
  END IF;
  cutoff := clock_timestamp() - interval '10 minutes';
  SELECT count(*) INTO ip_count FROM public.os_lookup_attempts
    WHERE ip_hash = p_ip_hash AND created_at >= cutoff;
  SELECT count(*) INTO tel_count FROM public.os_lookup_attempts
    WHERE telefone_hash = p_telefone_hash AND created_at >= cutoff;
  permitted := ip_count < 12 AND tel_count < 8;
  INSERT INTO public.os_lookup_attempts(ip_hash, telefone_hash, found, path, outcome)
    VALUES (p_ip_hash, p_telefone_hash, false, '/status',
      CASE WHEN permitted THEN 'reserved' ELSE 'rate_limited' END)
    RETURNING id INTO result_id;
  RETURN QUERY SELECT result_id, permitted;
END;
$$;
REVOKE ALL ON FUNCTION public.reserve_os_lookup_r4(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_os_lookup_r4(text,text) TO service_role;
COMMIT;
