-- Inspect the actual proposed migration catalog. Do not run on a linked database.
DO $$
DECLARE expected record; actual record; target regprocedure; col record;
BEGIN
 FOR expected IN SELECT * FROM (VALUES
  ('public.reserve_os_lookup_r4(text,text)', ARRAY['p_ip_hash','p_telefone_hash','attempt_id','allowed'], 'TABLE(attempt_id uuid, allowed boolean)'),
  ('public.reserve_os_code_attempt_r5(text,text,text)', ARRAY['p_action','p_principal_hash','p_telefone_hash'], 'boolean'),
  ('public.request_os_code_r5(text,text,text)', ARRAY['p_ip_hash','p_telefone_hash','p_telefone_masked'], 'boolean'),
  ('public.issue_os_code_r5(uuid,uuid,text,text,text,text,integer,timestamptz)', ARRAY['p_id','p_actor_id','p_actor_email','p_actor_hash','p_code_hash','p_expected_hash','p_expected_attempts','p_expected_expiry','status','telefone_masked','expires_at','issued_at'], 'TABLE(status text, telefone_masked text, expires_at timestamp with time zone, issued_at timestamp with time zone)'),
  ('public.consume_os_code_r5(uuid,text,integer,timestamptz,uuid)', ARRAY['p_id','p_expected_hash','p_expected_attempts','p_expected_expiry','p_sid'], 'boolean')
 ) AS e(signature,names,result)
 LOOP
  target := to_regprocedure(expected.signature);
  IF target IS NULL THEN RAISE EXCEPTION 'missing RPC %',expected.signature; END IF;
  SELECT proargnames, pg_get_function_result(oid) AS result, prosecdef INTO actual FROM pg_proc WHERE oid=target;
  IF actual.proargnames IS DISTINCT FROM expected.names OR actual.result IS DISTINCT FROM expected.result
    OR actual.prosecdef THEN RAISE EXCEPTION 'RPC contract mismatch %',expected.signature; END IF;
  IF NOT has_function_privilege('service_role',target,'EXECUTE')
      OR has_function_privilege('anon',target,'EXECUTE')
      OR has_function_privilege('authenticated',target,'EXECUTE') THEN
   RAISE EXCEPTION 'RPC privilege mismatch %',expected.signature;
  END IF;
 END LOOP;
 FOR col IN SELECT * FROM (VALUES
  ('os_public_sessions','id','uuid',false), ('os_public_sessions','expires_at','timestamp with time zone',false),
  ('os_public_sessions','revoked_at','timestamp with time zone',true),
  ('os_code_attempts_r5','id','uuid',false), ('os_code_attempts_r5','action','text',false),
  ('os_code_attempts_r5','principal_hash','text',false), ('os_code_attempts_r5','telefone_hash','text',false),
  ('os_code_attempts_r5','created_at','timestamp with time zone',false),
  ('os_verification_codes','attempts','integer',false), ('os_verification_codes','code_hash','text',true),
  ('os_verification_codes','expires_at','timestamp with time zone',false),
  ('os_lookup_attempts','found','boolean',false), ('os_lookup_attempts','latency_ms','integer',true),
  ('admin_audit_log','actor_id','uuid',true), ('admin_audit_log','actor_email','text',true),
  ('admin_audit_log','details','jsonb',false)
 ) AS e(t,c,typ,nullable)
 LOOP
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name=col.t AND column_name=col.c
    AND data_type=col.typ AND (is_nullable='YES')=col.nullable) THEN
    RAISE EXCEPTION 'column contract mismatch %.%',col.t,col.c;
  END IF;
 END LOOP;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.admin_audit_log'::regclass
    AND confrelid='auth.users'::regclass AND contype='f') THEN
  RAISE EXCEPTION 'versioned audit actor FK not present';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.os_public_sessions'::regclass AND relrowsecurity)
  OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.os_code_attempts_r5'::regclass AND relrowsecurity)
  OR has_table_privilege('anon','public.os_public_sessions','SELECT')
  OR has_table_privilege('authenticated','public.os_code_attempts_r5','SELECT')
 THEN RAISE EXCEPTION 'private registry contract mismatch'; END IF;
END $$;
SET ROLE service_role;
DO $$
DECLARE row_id uuid; deadline timestamptz;
BEGIN
 -- A role entry alone cannot replace a real identity in the versioned audit FK.
 IF NOT public.request_os_code_r5(repeat('a',64),repeat('2',64),'(41) *****-1234') THEN
  RAISE EXCEPTION 'fixture reservation failed';
 END IF;
 SELECT id,expires_at INTO row_id,deadline FROM public.os_verification_codes WHERE telefone_hash=repeat('2',64);
 BEGIN
  PERFORM public.issue_os_code_r5(row_id,'50000000-0000-4000-8000-000000000007',NULL,repeat('a',64),repeat('b',64),NULL,0,deadline);
  RAISE EXCEPTION 'issuance with missing auth identity succeeded';
 EXCEPTION WHEN foreign_key_violation THEN NULL;
 END;
 IF EXISTS(SELECT 1 FROM public.os_verification_codes WHERE id=row_id AND code_hash IS NOT NULL)
 OR EXISTS(SELECT 1 FROM public.admin_audit_log WHERE target=row_id::text)
 OR EXISTS(SELECT 1 FROM public.os_code_attempts_r5 WHERE action='issue' AND telefone_hash=repeat('2',64))
 THEN RAISE EXCEPTION 'orphan actor caused partial issuance'; END IF;
END $$;
RESET ROLE;
SELECT 'PASS: proposed SQL RPC signatures, permissions, nullable types and versioned audit foreign key rollback';
