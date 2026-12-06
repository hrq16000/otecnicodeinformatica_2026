-- Real PostgreSQL checks with nonempty positive controls.
SET ROLE anon;
DO $$
DECLARE n integer;
BEGIN
 SELECT count(id) INTO n FROM public.reviews;
 IF n <> 1 THEN RAISE EXCEPTION 'R11_ANON_REVIEW_ROWS'; END IF;
 SELECT count(id) INTO n FROM public.reviews_public;
 IF n <> 1 THEN RAISE EXCEPTION 'R11_PUBLIC_VIEW_ROWS'; END IF;
 PERFORM id,author_name,rating,comment,city FROM public.reviews;
 IF EXISTS (SELECT 1 FROM information_schema.column_privileges
  WHERE table_schema='public' AND table_name='reviews' AND grantee='anon'
    AND privilege_type='SELECT' AND column_name NOT IN
    ('id','author_name','author_photo_url','rating','comment','service_slug','city',
     'neighborhood','source','google_review_url','verified','published','review_date','created_at'))
 THEN RAISE EXCEPTION 'R11_PRIVATE_REVIEW_ACL'; END IF;
 BEGIN
  PERFORM client_phone FROM public.reviews;
  RAISE EXCEPTION 'R11_PRIVATE_REVIEW_READ';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM * FROM public.reviews;
  RAISE EXCEPTION 'R11_REVIEW_STAR';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM * FROM public.og_validation_status;
  RAISE EXCEPTION 'R11_OG_READ';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  INSERT INTO public.og_validation_status(url) VALUES ('synthetic-denied');
  RAISE EXCEPTION 'R11_OG_INSERT';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM * FROM public.os_messages;
  RAISE EXCEPTION 'R11_ANON_OS_MESSAGES';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',false);
DO $$
BEGIN
 IF auth.uid() IS NULL OR public.has_role(auth.uid(),'admin') THEN
  RAISE EXCEPTION 'R11_INVALID_NONADMIN_IDENTITY'; END IF;
 IF NOT public.has_role(auth.uid(),'user') THEN RAISE EXCEPTION 'R11_MISSING_USER_ROLE'; END IF;
 BEGIN
  IF EXISTS(SELECT * FROM public.reviews) THEN RAISE EXCEPTION 'R11_NONADMIN_REVIEWS'; END IF;
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  IF EXISTS(SELECT * FROM public.og_validation_status) THEN RAISE EXCEPTION 'R11_NONADMIN_OG'; END IF;
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF EXISTS(SELECT * FROM public.os_threads) OR EXISTS(SELECT * FROM public.os_messages)
 OR EXISTS(SELECT * FROM public.os_attachments) THEN RAISE EXCEPTION 'R11_NONADMIN_OS_PRIVATE'; END IF;
 BEGIN
  INSERT INTO public.os_messages(thread_id,author_type,body)
   VALUES ('50000000-0000-0000-0000-000000000001','admin','synthetic-denied');
  RAISE EXCEPTION 'R11_NONADMIN_OS_WRITE';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF EXISTS(SELECT * FROM public.admin_audit_log) THEN RAISE EXCEPTION 'R11_NONADMIN_AUDIT'; END IF;
 BEGIN
  INSERT INTO public.admin_audit_log(actor_id, area, action)
   VALUES (auth.uid(),'os_verification','issue_code');
  RAISE EXCEPTION 'R11_NONADMIN_AUDIT_WRITE';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',false);
DO $$
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') OR
   (SELECT count(*) FROM public.reviews) <> 3 OR
   (SELECT count(*) FROM public.og_validation_status) <> 1 OR
   (SELECT count(*) FROM public.admin_audit_log) <> 1 OR
   (SELECT count(*) FROM public.os_messages) <> 1 OR
   (SELECT count(*) FROM public.os_threads) <> 1 OR
   (SELECT count(*) FROM public.os_attachments) <> 1
 THEN RAISE EXCEPTION 'R11_ADMIN_POSITIVE_CONTROL'; END IF;
 IF (SELECT count(*) FROM public.admin_list_reviews()) <> 3
 THEN RAISE EXCEPTION 'R11_ADMIN_LIST_POSITIVE'; END IF;
END $$;
RESET ROLE;
SELECT 'PASS: effective anon/authenticated RLS, public columns, OG, administrative audit and positive admin';
