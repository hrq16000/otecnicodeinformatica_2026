// SDK facade: keep the generated API contract, with the OTI lazy-initialization guard.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { brokeredPreviewStorage } from './previewAuthStorage';

import { resolvePublicSupabaseConfig, SupabasePublicConfigError } from './publicConfig';

function readPublicConfig() {
  return resolvePublicSupabaseConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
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
