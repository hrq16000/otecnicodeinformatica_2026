import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { resolveHomeLocalityRequest } from "./homeLocality";

/**
 * Same-origin, explicit POST only. Nitro's Cloudflare runtime may supply cf on
 * the actual Request; proxies/previews may not. Never trust forwarded headers,
 * guess a municipality or send the visitor IP to a new provider.
 */
export const suggestHomeLocality = createServerFn({ method: "POST" }).handler(
  () => {
    return resolveHomeLocalityRequest(getRequest(), (value) =>
      setResponseHeader("cache-control", value),
    );
  },
);
