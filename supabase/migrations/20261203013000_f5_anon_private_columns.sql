-- F5: preserve public reviews, remove table- and column-level inherited grants.
-- Existing authenticated/admin and service_role contracts are left unchanged.
BEGIN;

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.og_validation_status ENABLE ROW LEVEL SECURITY;

REVOKE SELECT ON TABLE public.reviews FROM PUBLIC, anon;
REVOKE ALL PRIVILEGES ON TABLE public.og_validation_status FROM PUBLIC, anon;

DO $$
DECLARE
  review_columns text;
  og_columns text;
BEGIN
  SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum)
    INTO STRICT review_columns
    FROM pg_attribute WHERE attrelid = 'public.reviews'::regclass
      AND attnum > 0 AND NOT attisdropped;
  SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum)
    INTO STRICT og_columns
    FROM pg_attribute WHERE attrelid = 'public.og_validation_status'::regclass
      AND attnum > 0 AND NOT attisdropped;

  -- A REVOKE at table level alone does not remove explicit column grants.
  EXECUTE format('REVOKE SELECT (%s) ON TABLE public.reviews FROM PUBLIC, anon', review_columns);
  EXECUTE format('REVOKE SELECT (%1$s), INSERT (%1$s), UPDATE (%1$s), REFERENCES (%1$s) ON TABLE public.og_validation_status FROM PUBLIC, anon', og_columns);
END $$;

GRANT SELECT (
  id, author_name, author_photo_url, rating, comment, service_slug, city,
  neighborhood, source, google_review_url, review_date, created_at, verified, published
) ON public.reviews TO anon;

-- Restrictive policy also protects against a future broadly permissive policy.
DROP POLICY IF EXISTS f5_anon_verified_reviews ON public.reviews;
CREATE POLICY f5_anon_verified_reviews ON public.reviews AS RESTRICTIVE
  FOR SELECT TO anon USING (verified IS TRUE AND published IS TRUE);
DROP POLICY IF EXISTS f5_anon_no_og ON public.og_validation_status;
CREATE POLICY f5_anon_no_og ON public.og_validation_status AS RESTRICTIVE
  FOR ALL TO anon USING (false) WITH CHECK (false);

ALTER VIEW public.reviews_public SET (security_invoker = true);

-- Fail the migration transaction if inherited privileges still bypass the boundary.
DO $$
DECLARE
  safe_columns text[] := ARRAY[
    'id', 'author_name', 'author_photo_url', 'rating', 'comment', 'service_slug',
    'city', 'neighborhood', 'source', 'google_review_url', 'review_date',
    'created_at', 'verified', 'published'
  ];
  col text;
  privilege_name text;
BEGIN
  IF has_table_privilege('anon', 'public.reviews', 'SELECT') THEN
    RAISE EXCEPTION 'F5: anon has table-level review SELECT';
  END IF;
  FOR col IN SELECT attname::text FROM pg_attribute
    WHERE attrelid = 'public.reviews'::regclass AND attnum > 0 AND NOT attisdropped
  LOOP
    IF has_column_privilege('anon', 'public.reviews', col, 'SELECT') <> (col = ANY(safe_columns)) THEN
      RAISE EXCEPTION 'F5: review column privileges do not match allowlist';
    END IF;
  END LOOP;
  FOREACH privilege_name IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']
  LOOP
    IF has_table_privilege('anon', 'public.og_validation_status', privilege_name) THEN
      RAISE EXCEPTION 'F5: anon has OG table privilege';
    END IF;
  END LOOP;
  FOREACH privilege_name IN ARRAY ARRAY['SELECT','INSERT','UPDATE','REFERENCES']
  LOOP
    IF has_any_column_privilege('anon', 'public.og_validation_status', privilege_name) THEN
      RAISE EXCEPTION 'F5: anon has OG column privilege';
    END IF;
  END LOOP;
  IF EXISTS (
    SELECT 1 FROM pg_attribute
    WHERE attrelid = 'public.reviews_public'::regclass AND attnum > 0
      AND NOT attisdropped AND NOT (attname::text = ANY(safe_columns))
  ) THEN
    RAISE EXCEPTION 'F5: review projection exposes non-public columns';
  END IF;
END $$;

COMMIT;
