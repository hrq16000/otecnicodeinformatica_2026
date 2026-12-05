// Global optional attachment; the protected server middleware remains mandatory.
import { createMiddleware } from '@tanstack/react-start'
import { getOptionalSupabaseClient } from './client'

// Must be registered as a global `functionMiddleware` in `src/start.ts`; otherwise
// the browser never attaches the bearer token to serverFn RPCs.
export const attachSupabaseAuth = createMiddleware({ type: 'function' }).client(
  async ({ next }) => {
    const client = getOptionalSupabaseClient()
    // A public RPC can proceed without a token. Protected RPCs still require
    // server-side authorization; no synthetic or privileged identity is attached.
    const token = client ? (await client.auth.getSession()).data.session?.access_token : undefined
    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
  },
)
