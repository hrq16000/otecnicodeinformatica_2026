-- Executed only after the exact versioned 20260813022059 migration.
-- Failure injection is restricted to this test database.
ALTER TABLE public.admin_audit_log ADD CONSTRAINT synthetic_audit_failure
 CHECK (actor_email IS DISTINCT FROM 'synthetic-fail');
