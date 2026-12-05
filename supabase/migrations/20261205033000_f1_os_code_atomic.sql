-- R5 isolated: atomic rate reservation, request reuse and audited admin issuance.
-- No raw phone, code or bearer token is stored in these counters.
BEGIN;
CREATE TABLE public.os_code_attempts_r5 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL CHECK (action IN ('request','issue','verify')),
  principal_hash text NOT NULL,
  telefone_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE public.os_code_attempts_r5 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.os_code_attempts_r5 FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.os_code_attempts_r5 TO service_role;
CREATE INDEX os_code_attempts_r5_principal ON public.os_code_attempts_r5(action,principal_hash,created_at);
CREATE INDEX os_code_attempts_r5_phone ON public.os_code_attempts_r5(action,telefone_hash,created_at);
CREATE INDEX os_code_attempts_r5_expiry ON public.os_code_attempts_r5(created_at);

-- Preserve the existing last-hour request budget at migration time.
INSERT INTO public.os_code_attempts_r5(action,principal_hash,telefone_hash,created_at)
SELECT 'request',ip_hash,telefone_hash,created_at FROM public.os_verification_codes
WHERE created_at >= clock_timestamp() - interval '1 hour';

CREATE FUNCTION public.reserve_os_code_attempt_r5(p_action text,p_principal_hash text,p_telefone_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, public AS $$
DECLARE
  a bigint; b bigint; cutoff timestamptz; phone_limit int; principal_limit int;
BEGIN
  IF p_action IS NULL OR p_action NOT IN ('request','issue','verify')
    OR p_principal_hash IS NULL OR p_principal_hash !~ '^[a-f0-9]{64}$'
    OR p_telefone_hash IS NULL OR p_telefone_hash !~ '^[a-f0-9]{64}$' THEN
    RAISE EXCEPTION 'invalid code reservation' USING ERRCODE='22023';
  END IF;
  a := hashtextextended('oti-code:' || p_action || ':principal:' || p_principal_hash,0);
  b := hashtextextended('oti-code:' || p_action || ':phone:' || p_telefone_hash,0);
  PERFORM pg_advisory_xact_lock(least(a,b));
  IF a <> b THEN PERFORM pg_advisory_xact_lock(greatest(a,b)); END IF;
  cutoff := clock_timestamp() - CASE WHEN p_action='verify' THEN interval '10 minutes' ELSE interval '1 hour' END;
  phone_limit := CASE WHEN p_action='verify' THEN 8 ELSE 3 END;
  principal_limit := CASE p_action WHEN 'issue' THEN 30 WHEN 'verify' THEN 12 ELSE 8 END;
  IF (SELECT count(*) FROM public.os_code_attempts_r5
      WHERE action=p_action AND principal_hash=p_principal_hash AND created_at>=cutoff) >= principal_limit
    OR (SELECT count(*) FROM public.os_code_attempts_r5
      WHERE action=p_action AND telefone_hash=p_telefone_hash AND created_at>=cutoff) >= phone_limit THEN
    RETURN false;
  END IF;
  INSERT INTO public.os_code_attempts_r5(action,principal_hash,telefone_hash)
    VALUES(p_action,p_principal_hash,p_telefone_hash);
  -- Expired entries for this phone are no longer needed for enforcement.
  DELETE FROM public.os_code_attempts_r5 WHERE action=p_action AND telefone_hash=p_telefone_hash
    AND created_at<clock_timestamp()-interval '24 hours';
  RETURN true;
END $$;

CREATE FUNCTION public.request_os_code_r5(p_ip_hash text,p_telefone_hash text,p_telefone_masked text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE current_row public.os_verification_codes%ROWTYPE;
BEGIN
  IF p_telefone_masked IS NULL OR p_telefone_masked !~ '^\([0-9]{2}\) \*{5}-[0-9]{4}$' THEN
    RAISE EXCEPTION 'invalid phone mask' USING ERRCODE='22023';
  END IF;
  IF NOT public.reserve_os_code_attempt_r5('request',p_ip_hash,p_telefone_hash) THEN RETURN false; END IF;
  -- Phone advisory lock is held until commit. A retry cannot create a second open row.
  SELECT * INTO current_row FROM public.os_verification_codes
    WHERE telefone_hash=p_telefone_hash AND consumed_at IS NULL
    ORDER BY created_at DESC,id DESC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.os_verification_codes(telefone_hash,ip_hash,code_hash,telefone_masked,expires_at)
      VALUES(p_telefone_hash,p_ip_hash,NULL,p_telefone_masked,clock_timestamp()+interval '180 minutes');
  ELSIF current_row.expires_at <= clock_timestamp() THEN
    UPDATE public.os_verification_codes SET expires_at=clock_timestamp()+interval '180 minutes',
      code_hash=NULL,attempts=0 WHERE id=current_row.id;
  END IF;
  RETURN true;
END $$;

CREATE FUNCTION public.issue_os_code_r5(
  p_id uuid,p_actor_id uuid,p_actor_email text,p_actor_hash text,p_code_hash text,
  p_expected_hash text,p_expected_attempts int,p_expected_expiry timestamptz)
RETURNS TABLE(status text,telefone_masked text,expires_at timestamptz,issued_at timestamptz)
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE current_row public.os_verification_codes%ROWTYPE; issued_time timestamptz; expiry timestamptz;
BEGIN
  -- In addition to the Edge getUser/role check, verify the current database role.
  IF p_actor_id IS NULL OR public.has_role(p_actor_id,'admin'::public.app_role) IS DISTINCT FROM true THEN
    RETURN QUERY SELECT 'unauthorized'::text,NULL::text,NULL::timestamptz,NULL::timestamptz; RETURN;
  END IF;
  IF p_code_hash IS NULL OR p_code_hash !~ '^[a-f0-9]{64}$' THEN
    RAISE EXCEPTION 'invalid issuance digest' USING ERRCODE='22023';
  END IF;
  SELECT * INTO current_row FROM public.os_verification_codes WHERE id=p_id AND consumed_at IS NULL;
  IF NOT FOUND THEN
    RETURN QUERY SELECT 'not_found'::text,NULL::text,NULL::timestamptz,NULL::timestamptz; RETURN;
  END IF;
  IF NOT public.reserve_os_code_attempt_r5('issue',p_actor_hash,current_row.telefone_hash) THEN
    RETURN QUERY SELECT 'rate_limited'::text,NULL::text,NULL::timestamptz,NULL::timestamptz; RETURN;
  END IF;
  SELECT * INTO current_row FROM public.os_verification_codes WHERE id=p_id AND consumed_at IS NULL FOR UPDATE;
  IF NOT FOUND OR current_row.expires_at IS DISTINCT FROM p_expected_expiry
    OR current_row.code_hash IS DISTINCT FROM p_expected_hash
    OR current_row.attempts IS DISTINCT FROM p_expected_attempts THEN
    RETURN QUERY SELECT 'changed'::text,NULL::text,NULL::timestamptz,NULL::timestamptz; RETURN;
  END IF;
  issued_time := clock_timestamp(); expiry := issued_time+interval '10 minutes';
  UPDATE public.os_verification_codes SET code_hash=p_code_hash,attempts=0,expires_at=expiry WHERE id=p_id;
  INSERT INTO public.admin_audit_log(actor_id,actor_email,area,action,target,details)
    VALUES(p_actor_id,p_actor_email,'os_verification','issue_code',p_id::text,
      jsonb_build_object('issuedAt',issued_time,'telefoneMascarado',current_row.telefone_masked,
        'expiresAt',expiry,'codeStorage','sha256_hash_only'));
  -- An audit failure aborts the entire transaction, including the hash update.
  RETURN QUERY SELECT 'issued'::text,current_row.telefone_masked,expiry,issued_time;
END $$;

-- Consume and register the revocable session as one transaction.
CREATE FUNCTION public.consume_os_code_r5(p_id uuid,p_expected_hash text,p_expected_attempts int,
  p_expected_expiry timestamptz,p_sid uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE consumed_id uuid;
BEGIN
  UPDATE public.os_verification_codes SET consumed_at=clock_timestamp(),code_hash=NULL
    WHERE id=p_id AND code_hash=p_expected_hash AND attempts IS NOT DISTINCT FROM p_expected_attempts
    AND expires_at=p_expected_expiry AND expires_at>clock_timestamp()
    AND consumed_at IS NULL AND coalesce(attempts,0)<5
    RETURNING id INTO consumed_id;
  IF consumed_id IS NULL THEN RETURN false; END IF;
  INSERT INTO public.os_public_sessions(id,expires_at) VALUES(p_sid,clock_timestamp()+interval '30 minutes');
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.consume_os_code_r5(uuid,text,int,timestamptz,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_os_code_r5(uuid,text,int,timestamptz,uuid) TO service_role;

REVOKE ALL ON FUNCTION public.reserve_os_code_attempt_r5(text,text,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.request_os_code_r5(text,text,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.issue_os_code_r5(uuid,uuid,text,text,text,text,int,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_os_code_attempt_r5(text,text,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.request_os_code_r5(text,text,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.issue_os_code_r5(uuid,uuid,text,text,text,text,int,timestamptz) TO service_role;
COMMIT;
