// SDK facade: keep the generated API contract, with the OTI lazy-initialization guard.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { brokeredPreviewStorage } from './previewAuthStorage';

// Same project as supabase/config.toml; the regression test checks parity.
const EXPECTED_PROJECT = 'bwyskhzxvgyvyzshxkbf';

class SupabasePublicConfigError extends Error {}

function readPublicConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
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

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_');
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    // New Supabase API keys are opaque strings, not bearer JWTs.
    if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

let instance: SupabaseClient<Database> | undefined;

// Only optional auth attachment may observe an absent client. Data operations
// use the strict facade below, which never returns a fake session or result.
function getConfiguredClient(): SupabaseClient<Database> | undefined {
  if (instance) return instance;
  const config = readPublicConfig();
  if (!config) return undefined;
  const browser = typeof window !== 'undefined';
  instance = createClient<Database>(config.url, config.key, {
    global: { fetch: createSupabaseFetch(config.key) },
    auth: {
      storage: browser ? brokeredPreviewStorage() : undefined,
      persistSession: browser,
      autoRefreshToken: browser,
      detectSessionInUrl: browser,
    },
  });
  return instance;
}

// Public server functions need no remote session. Reject invalid configuration
// for actual data operations, but do not block local RPCs at global attachment.
export function getOptionalSupabaseClient(): SupabaseClient<Database> | undefined {
  try {
    return getConfiguredClient();
  } catch (error) {
    if (error instanceof SupabasePublicConfigError) return undefined;
    throw error;
  }
}

// Retain the synchronous client surface used by analytics and all existing
// callers. No SDK instance or auth storage is touched merely by importing it.
const boundMethods = new Map<PropertyKey, unknown>();
export const supabase = new Proxy({} as SupabaseClient<Database>, {
  get(_, prop) {
    const client = getConfiguredClient();
    if (!client) {
      throw new Error(import.meta.env.VITE_SUPABASE_URL?.trim()
        ? 'VITE_SUPABASE_PUBLISHABLE_KEY_MISSING'
        : 'VITE_SUPABASE_URL_MISSING');
    }
    const value: unknown = Reflect.get(client, prop, client);
    if (typeof value !== 'function') return value;
    if (!boundMethods.has(prop)) boundMethods.set(prop, value.bind(client));
    return boundMethods.get(prop);
  },
});
