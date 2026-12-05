// Same project as supabase/config.toml; the regression test checks parity.
const EXPECTED_PROJECT = 'bwyskhzxvgyvyzshxkbf';

export class SupabasePublicConfigError extends Error {}

export function resolvePublicSupabaseConfig(rawUrl: string | undefined, rawKey: string | undefined) {
  const url = rawUrl?.trim();
  const key = rawKey?.trim();
  // Unconfigured is a legitimate state for SSR and public, local-only features.
  if (!url || !key) return undefined;
  let parsed: URL;
  try { parsed = new URL(url); } catch { throw new SupabasePublicConfigError('SUPABASE_URL_INVALID'); }
  if (parsed.origin !== `https://${EXPECTED_PROJECT}.supabase.co` || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new SupabasePublicConfigError('SUPABASE_PROJECT_MISMATCH');
  }
  if (!isPublicKey(key)) throw new SupabasePublicConfigError('SUPABASE_PUBLIC_KEY_INVALID');
  return { url: parsed.origin, key };
}

function isPublicKey(key: string): boolean {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  try {
    const parts = key.split('.');
    if (parts.length !== 3 || !parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part))) return false;
    const claims: unknown = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof claims === 'object' && claims !== null && 'role' in claims && claims.role === 'anon' && 'ref' in claims && claims.ref === EXPECTED_PROJECT;
  } catch { return false; }
}
