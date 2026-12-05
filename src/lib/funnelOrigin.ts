import { safeTrackingPath } from "./trackingPrivacy";
import { BASE_URL } from "@/lib/config/domain";

/** Origin may contain private values on unknown/error routes. Only a canonical,
 * same-origin public pathname is propagated; never queries, hash or arbitrary slugs. */
export function safeFunnelOrigin(): string | undefined {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (document.querySelector('[data-testid="error-recovery"], [data-testid="not-found"]')) return;
  if (window.location.pathname === "/") return "/";
  const href = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  if (!href) return;
  try {
    const url = new URL(href, window.location.origin);
    if ((url.origin === window.location.origin || url.origin === new URL(BASE_URL).origin) && url.pathname === window.location.pathname &&
        /^\/[a-z0-9/-]{1,180}$/.test(url.pathname) && !/\d{6,}/.test(url.pathname)) return safeTrackingPath(url.pathname);
  } catch { /* no canonical origin */ }
}

/** Use a neutral sentinel for noncanonical/error paths; never forward the URL. */
export function funnelTelemetryPath(): string {
  return typeof window === "undefined" ? "/" : safeFunnelOrigin() || "/unknown";
}
