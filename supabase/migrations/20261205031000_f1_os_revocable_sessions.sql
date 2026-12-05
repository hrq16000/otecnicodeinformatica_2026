-- R4 isolated: revocable OS sessions. No phone, raw token or code is stored.
-- Deploy only together with all token and endpoint changes after authorized review.
BEGIN;
CREATE TABLE public.os_public_sessions (
  id uuid PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);
ALTER TABLE public.os_public_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.os_public_sessions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.os_public_sessions TO service_role;
CREATE INDEX os_public_sessions_expiry_r4 ON public.os_public_sessions(expires_at);
COMMIT;
