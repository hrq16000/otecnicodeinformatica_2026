-- R5 additions to the disposable R4 fixture, reflecting generated schema types.
CREATE TYPE public.app_role AS ENUM ('admin','moderator','user');
CREATE TABLE public.synthetic_roles(user_id uuid PRIMARY KEY, role public.app_role NOT NULL);
INSERT INTO public.synthetic_roles VALUES
 ('50000000-0000-4000-8000-000000000001','admin'),
 ('50000000-0000-4000-8000-000000000002','user');
CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean
LANGUAGE sql STABLE AS $$ SELECT EXISTS(SELECT 1 FROM public.synthetic_roles WHERE user_id=_user_id AND role=_role) $$;
GRANT SELECT ON public.synthetic_roles TO service_role;
CREATE TABLE public.os_verification_codes(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), telefone_hash text NOT NULL, ip_hash text NOT NULL,
 telefone_masked text, code_hash text, created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL, attempts int NOT NULL DEFAULT 0, consumed_at timestamptz
);
CREATE TABLE public.admin_audit_log(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid, actor_email text, area text NOT NULL,
 action text NOT NULL, target text, details jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT synthetic_audit_failure CHECK (actor_email IS DISTINCT FROM 'synthetic-fail')
);
ALTER TABLE public.os_verification_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.os_verification_codes TO service_role;
GRANT INSERT,SELECT ON public.admin_audit_log TO service_role;
