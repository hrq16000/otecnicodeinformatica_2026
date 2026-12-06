-- Disposable PostgreSQL ONLY. Model prerequisites not present in the versioned
-- migration history; never apply to a hosted project. The tested grants, views,
-- admin RPCs and audit policies are then installed from actual migrations.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE ROLE authenticator LOGIN NOINHERIT;
GRANT anon, authenticated TO authenticator;
CREATE SCHEMA auth;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
INSERT INTO auth.users VALUES
 ('10000000-0000-0000-0000-000000000001'),
 ('10000000-0000-0000-0000-000000000002');
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT COALESCE(NULLIF(current_setting('request.jwt.claim.sub',true),''),
  NULLIF(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid;
$$;
CREATE TYPE public.app_role AS ENUM ('admin','moderator','user');
CREATE TABLE public.fixture_roles (user_id uuid, role app_role, PRIMARY KEY (user_id,role));
INSERT INTO public.fixture_roles VALUES
 ('10000000-0000-0000-0000-000000000001','user'),
 ('10000000-0000-0000-0000-000000000002','admin');
CREATE FUNCTION public.has_role(_user_id uuid, _role app_role) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS(SELECT 1 FROM public.fixture_roles WHERE user_id=_user_id AND role=_role);
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid,app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,app_role) TO authenticated, service_role;
CREATE FUNCTION public.update_updated_at_column() RETURNS trigger LANGUAGE plpgsql AS $$
 BEGIN NEW.updated_at=now(); RETURN NEW; END;
$$;
CREATE TABLE public.reviews (
 id uuid PRIMARY KEY, author_name text, author_photo_url text, rating int, comment text,
 service_slug text, city text, neighborhood text, source text, google_review_url text,
 review_date date, created_at timestamptz, verified bool, published bool, client_phone text,
 origin_protocol text, origin_path text, authorized_publication bool, service_closed_at timestamptz
);
CREATE TABLE public.og_validation_status (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), url text);
CREATE TABLE public.click_events (id uuid PRIMARY KEY);
CREATE TABLE public.funnel_submissions (id uuid PRIMARY KEY);
CREATE TABLE public.ordens_servico (id uuid PRIMARY KEY, protocolo text UNIQUE, updated_at timestamptz);
CREATE TABLE public.os_verification_codes (id uuid PRIMARY KEY, code_plain text, code_hash text NOT NULL);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.og_validation_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ordens_servico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.os_verification_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin reads reviews" ON public.reviews FOR SELECT TO authenticated
 USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin reads OG" ON public.og_validation_status FOR SELECT TO authenticated
 USING (public.has_role(auth.uid(),'admin'));
-- Known historical table grant and review column grant; do not fabricate
-- additional hosted ACLs. The actual migrations must remove these grants.
GRANT ALL ON public.reviews, public.og_validation_status TO anon;
GRANT SELECT (client_phone, origin_protocol, origin_path, authorized_publication, service_closed_at)
 ON public.reviews TO anon;
INSERT INTO public.reviews(id,author_name,rating,comment,city,verified,published,client_phone) VALUES
 ('20000000-0000-0000-0000-000000000001','Public synthetic',5,'Fixture','Fixture',true,true,'private-fixture'),
 ('20000000-0000-0000-0000-000000000002','Unpublished synthetic',5,'Fixture','Fixture',true,false,'private-fixture'),
 ('20000000-0000-0000-0000-000000000003','Unverified synthetic',5,'Fixture','Fixture',false,true,'private-fixture');
INSERT INTO public.og_validation_status(url) VALUES ('synthetic-private');
