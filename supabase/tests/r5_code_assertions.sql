-- Direct RPC privileges must fail for public/browser roles.
DO $$
BEGIN
 IF has_function_privilege('anon','public.request_os_code_r5(text,text,text)','EXECUTE')
 OR has_function_privilege('authenticated','public.request_os_code_r5(text,text,text)','EXECUTE')
 OR has_function_privilege('anon','public.issue_os_code_r5(uuid,uuid,text,text,text,text,int,timestamptz)','EXECUTE')
 OR has_function_privilege('authenticated','public.issue_os_code_r5(uuid,uuid,text,text,text,text,int,timestamptz)','EXECUTE')
 OR has_function_privilege('authenticated','public.consume_os_code_r5(uuid,text,int,timestamptz,uuid)','EXECUTE')
 OR has_function_privilege('anon','public.reserve_os_code_attempt_r5(text,text,text)','EXECUTE')
 OR has_table_privilege('anon','public.os_code_attempts_r5','SELECT')
 OR has_table_privilege('authenticated','public.os_code_attempts_r5','INSERT')
 THEN RAISE EXCEPTION 'unexpected browser role privilege'; END IF;
END $$;
SET ROLE service_role;
DO $$
DECLARE row_id uuid; deadline timestamptz; issue_status text; expiry timestamptz;
  actor uuid := '50000000-0000-4000-8000-000000000001';
  sid uuid := '50000000-0000-4000-8000-000000000003';
BEGIN
 IF NOT public.request_os_code_r5(repeat('a',64),repeat('b',64),'(41) *****-1234') THEN RAISE EXCEPTION 'first request denied'; END IF;
 SELECT id,expires_at INTO row_id,deadline FROM public.os_verification_codes WHERE telefone_hash=repeat('b',64);
 SELECT status INTO issue_status FROM public.issue_os_code_r5(row_id,'50000000-0000-4000-8000-000000000002',NULL,repeat('a',64),repeat('c',64),NULL,0,deadline);
 IF issue_status <> 'unauthorized' THEN RAISE EXCEPTION 'non-admin issued'; END IF;
 -- Provoke audit constraint failure; hash and rate reservation must both roll back.
 BEGIN
   PERFORM public.issue_os_code_r5(row_id,actor,'synthetic-fail',repeat('a',64),repeat('c',64),NULL,0,deadline);
   RAISE EXCEPTION 'audit failure did not abort';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 IF EXISTS(SELECT 1 FROM public.os_verification_codes WHERE id=row_id AND code_hash IS NOT NULL)
 OR EXISTS(SELECT 1 FROM public.os_code_attempts_r5 WHERE action='issue' AND telefone_hash=repeat('b',64))
 THEN RAISE EXCEPTION 'unaudited hash or reservation persisted'; END IF;
 SELECT status,expires_at INTO issue_status,expiry FROM public.issue_os_code_r5(row_id,actor,NULL,repeat('a',64),repeat('c',64),NULL,0,deadline);
 IF issue_status <> 'issued' OR NOT EXISTS(SELECT 1 FROM public.admin_audit_log WHERE target=row_id::text AND actor_id=actor AND action='issue_code')
 THEN RAISE EXCEPTION 'issuance or audit missing'; END IF;
 IF NOT public.request_os_code_r5(repeat('a',64),repeat('b',64),'(41) *****-1234')
 OR NOT public.request_os_code_r5(repeat('a',64),repeat('b',64),'(41) *****-1234')
 OR public.request_os_code_r5(repeat('a',64),repeat('b',64),'(41) *****-1234') THEN
 RAISE EXCEPTION 'request budget mismatch'; END IF;
 IF (SELECT count(*) FROM public.os_verification_codes WHERE telefone_hash=repeat('b',64))<>1
 OR NOT EXISTS(SELECT 1 FROM public.os_verification_codes WHERE id=row_id AND code_hash=repeat('c',64) AND expires_at=expiry)
 THEN RAISE EXCEPTION 'retry duplicated or extended issued code'; END IF;
 SELECT status INTO issue_status FROM public.issue_os_code_r5(row_id,actor,NULL,repeat('a',64),repeat('d',64),NULL,0,deadline);
 IF issue_status <> 'changed' THEN RAISE EXCEPTION 'stale issue accepted'; END IF;
 -- A second issue is allowed only with current expected snapshot, fourth denied.
 SELECT status,expires_at INTO issue_status,expiry FROM public.issue_os_code_r5(row_id,actor,NULL,repeat('a',64),repeat('d',64),repeat('c',64),0,expiry);
 IF issue_status <> 'issued' THEN RAISE EXCEPTION 'current issue denied'; END IF;
 SELECT status INTO issue_status FROM public.issue_os_code_r5(row_id,actor,NULL,repeat('a',64),repeat('e',64),repeat('d',64),0,expiry);
 IF issue_status <> 'rate_limited' THEN RAISE EXCEPTION 'issuance budget not enforced'; END IF;
 -- Duplicate registered session forces rollback of the consumption.
 INSERT INTO public.os_public_sessions(id,expires_at) VALUES(sid,now()+interval '30 minutes');
 BEGIN
  PERFORM public.consume_os_code_r5(row_id,repeat('d',64),0,expiry,sid);
  RAISE EXCEPTION 'duplicate session did not fail';
 EXCEPTION WHEN unique_violation THEN NULL; END;
 IF NOT EXISTS(SELECT 1 FROM public.os_verification_codes WHERE id=row_id AND code_hash=repeat('d',64) AND consumed_at IS NULL)
 THEN RAISE EXCEPTION 'failed session burned code'; END IF;
 sid := '50000000-0000-4000-8000-000000000004';
 IF NOT public.consume_os_code_r5(row_id,repeat('d',64),0,expiry,sid)
 OR public.consume_os_code_r5(row_id,repeat('d',64),0,expiry,'50000000-0000-4000-8000-000000000005')
 THEN RAISE EXCEPTION 'one-time consumption failed'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.os_public_sessions WHERE id=sid AND revoked_at IS NULL AND expires_at>now())
 OR NOT EXISTS(SELECT 1 FROM public.os_verification_codes WHERE id=row_id AND code_hash IS NULL AND consumed_at IS NOT NULL)
 THEN RAISE EXCEPTION 'session/consumption not atomic'; END IF;
END $$;
RESET ROLE;
SELECT 'PASS: role, request reuse, issuance limit, transactional audit and consumption';
