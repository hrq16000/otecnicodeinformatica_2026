-- R5 additions to the disposable R4 fixture, reflecting generated schema types.
CREATE TYPE public.app_role AS ENUM ('admin','moderator','user');
-- Auth identity boundary required by the versioned admin_audit_log foreign key.
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
INSERT INTO auth.users VALUES
 ('50000000-0000-4000-8000-000000000001'),
 ('50000000-0000-4000-8000-000000000002');
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('request.jwt.claim.sub', true),'')::uuid
$$;
CREATE FUNCTION public.update_updated_at_column() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TABLE public.synthetic_roles(user_id uuid PRIMARY KEY, role public.app_role NOT NULL);
INSERT INTO public.synthetic_roles VALUES
 ('50000000-0000-4000-8000-000000000001','admin'),
 ('50000000-0000-4000-8000-000000000002','user'),
 -- Intentionally orphaned role to test actual audit FK rollback, not a real user.
 ('50000000-0000-4000-8000-000000000007','admin');
CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean
LANGUAGE sql STABLE AS $$ SELECT EXISTS(SELECT 1 FROM public.synthetic_roles WHERE user_id=_user_id AND role=_role) $$;
GRANT SELECT ON public.synthetic_roles TO service_role;
CREATE TABLE public.os_verification_codes(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), telefone_hash text NOT NULL, ip_hash text NOT NULL,
 telefone_masked text, code_hash text, created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL, attempts int NOT NULL DEFAULT 0, consumed_at timestamptz
);
-- R6 uses the original versioned migration to create admin_audit_log.
ALTER TABLE public.os_verification_codes ENABLE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.os_verification_codes TO service_role;
