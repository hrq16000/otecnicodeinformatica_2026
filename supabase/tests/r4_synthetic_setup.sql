-- Only for a fresh, disposable PostgreSQL container. Never run in Supabase.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY, author_name text, author_photo_url text, rating int, comment text,
  service_slug text, city text, neighborhood text, source text, google_review_url text,
  review_date date, created_at timestamptz, verified bool, published bool, client_phone text
);
CREATE TABLE public.og_validation_status (id uuid PRIMARY KEY, url text);
CREATE TABLE public.ordens_servico (id uuid PRIMARY KEY, lead_id uuid);
CREATE VIEW public.reviews_public AS SELECT id, author_name, verified, published FROM public.reviews;
GRANT SELECT ON public.reviews, public.reviews_public TO anon;
GRANT SELECT (client_phone) ON public.reviews TO anon;
GRANT ALL ON public.og_validation_status TO anon;
GRANT SELECT (url), INSERT (url), UPDATE (url) ON public.og_validation_status TO anon;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY synthetic_permissive ON public.reviews FOR SELECT TO anon USING (true);
INSERT INTO public.reviews(id,author_name,verified,published,client_phone) VALUES
  ('10000000-0000-0000-0000-000000000001','Synthetic public',true,true,'fixture'),
  ('10000000-0000-0000-0000-000000000002','Synthetic unpublished',true,false,'fixture'),
  ('10000000-0000-0000-0000-000000000003','Synthetic unverified',false,true,'fixture');

CREATE TABLE public.os_lookup_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(),
  ip_hash text NOT NULL, telefone_hash text NOT NULL, found boolean NOT NULL,
  path text, outcome text, latency_ms int
);
ALTER TABLE public.os_lookup_attempts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.os_lookup_attempts TO service_role;
