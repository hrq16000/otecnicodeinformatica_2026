-- Check catalog and actual execution: a business-error or missing function is
-- NOT a substitute for SQLSTATE 42501 on an existing function.
DO $$
BEGIN
 IF has_function_privilege('anon','public.admin_link_os_lead(text,uuid)','EXECUTE')
 OR has_function_privilege('authenticated','public.admin_link_os_lead(text,uuid)','EXECUTE')
 OR NOT has_function_privilege('service_role','public.admin_link_os_lead(text,uuid)','EXECUTE')
 THEN RAISE EXCEPTION 'R11_RPC_ACL'; END IF;
 IF has_function_privilege('authenticated','public.admin_list_partners()','EXECUTE')
 OR has_function_privilege('anon','public.admin_list_partners()','EXECUTE')
 THEN RAISE EXCEPTION 'R11_PARTNER_ADMIN_ACL'; END IF;
 IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public'
 AND table_name='os_verification_codes' AND column_name='code_plain')
 OR NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public'
 AND table_name='os_verification_codes' AND column_name='code_hash' AND is_nullable='YES')
 THEN RAISE EXCEPTION 'R11_OS_HASH_SCHEMA'; END IF;
END $$;
SET ROLE anon;
DO $$
BEGIN
 BEGIN
  PERFORM public.admin_link_os_lead('SYNTHETIC-OS','30000000-0000-0000-0000-000000000001');
  RAISE EXCEPTION 'R11_ANON_ADMIN_RPC';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',false);
DO $$
BEGIN
 IF NOT public.has_role(auth.uid(),'user') OR public.has_role(auth.uid(),'admin')
 THEN RAISE EXCEPTION 'R11_INVALID_RPC_IDENTITY'; END IF;
 BEGIN
  PERFORM public.admin_link_os_lead('SYNTHETIC-OS','30000000-0000-0000-0000-000000000001');
  RAISE EXCEPTION 'R11_NONADMIN_RPC';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM * FROM public.admin_list_reviews();
  RAISE EXCEPTION 'R11_NONADMIN_LIST_REVIEWS';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'Acesso restrito a administradores' THEN RAISE; END IF;
 END;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',false);
DO $$
BEGIN
 BEGIN
  PERFORM public.admin_link_os_lead('SYNTHETIC-OS','30000000-0000-0000-0000-000000000001');
  RAISE EXCEPTION 'R11_BROWSER_ADMIN_RPC';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
-- Positive server-side execution under a role that is never issued by REST.
BEGIN;
SET LOCAL ROLE service_role;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',true);
DO $$
DECLARE linked public.ordens_servico;
BEGIN
 SELECT * INTO linked FROM public.admin_link_os_lead('SYNTHETIC-OS','30000000-0000-0000-0000-000000000001');
 IF linked.lead_id IS DISTINCT FROM '30000000-0000-0000-0000-000000000001'::uuid
 OR linked.journey_id IS DISTINCT FROM 'synthetic-journey'
 THEN RAISE EXCEPTION 'R11_SERVER_POSITIVE_CONTROL'; END IF;
END $$;
ROLLBACK;
SELECT 'PASS: real admin definer ACL, authenticated denial and positive server-side OS linking';
