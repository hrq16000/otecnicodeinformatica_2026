/** Privacy boundary for attribution. Do not normalize PII into apparently safe slugs. */
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"] as const;
export type UtmPayload = Partial<Record<(typeof UTM_KEYS)[number], string>>;

export function containsTrackingPII(value: string): boolean {
  let decoded = value;
  // Inspect encoded input as well, without ever returning it to a sink.
  for (let i = 0; i < 2; i++) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch { return true; }
  }
  return decoded.includes("@") || /[\x00-\x1f\x7f\\]|\b(?:https?:\/\/|www\.|mailto:|tel:)|\b(?:cpf|cnpj)\b/i.test(decoded)
    || /(?:\d[\s()._-]*){8,}/.test(decoded);
}

export function safeTrackingLabel(value: unknown, max = 64): string | undefined {
  if (typeof value !== "string" || value.length > max || containsTrackingPII(value)) return undefined;
  return /^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(value) ? value : undefined;
}

export function sanitizeUtms(input: unknown): UtmPayload {
  const out: UtmPayload = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const key of UTM_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(input, key)) continue;
    const value = safeTrackingLabel((input as Record<string, unknown>)[key], key === "gclid" ? 200 : 64);
    if (value && (key === "gclid" ? /^[A-Za-z0-9_-]+$/.test(value) : !/\d{6,}/.test(value))) out[key] = value;
  }
  return out;
}

export function utmsFromSearch(search: string | URLSearchParams): UtmPayload {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const input: Record<string, unknown> = {};
  for (const key of UTM_KEYS) {
    // Ambiguous duplicate values are discarded rather than forwarding one.
    const values = params.getAll(key);
    if (values.length === 1) input[key] = values[0];
  }
  return sanitizeUtms(input);
}

export function cleanUrlUtms(url: URL): void {
  const safe = utmsFromSearch(url.searchParams);
  for (const key of UTM_KEYS) {
    url.searchParams.delete(key);
    if (safe[key]) url.searchParams.set(key, safe[key]);
  }
}

/** Only a public-looking internal pathname; never include query, fragments or identifiers. */
export function safeTrackingPath(value: unknown): string {
  if (typeof value !== "string" || value.length > 240) return "/";
  const path = value.split(/[?#]/, 1)[0];
  if (!/^\/(?:[a-zA-Z0-9._~/-]*)$/.test(path) || path.startsWith("//") || containsTrackingPII(path)) return "/";
  // Private status/OS paths can contain short opaque or customer-specific identifiers.
  if (/^\/(?:os|status|ordem-de-servico|admin)(?:\/|$)/i.test(path)) {
    return "/" + path.split("/")[1];
  }
  return path;
}

/** Explicit page location for GA4/Ads: no arbitrary URL parameters or hashes. */
export function safeAnalyticsLocation(path: string, origin: string, search = ""): string {
  const url = new URL(safeTrackingPath(path), origin);
  for (const [key, value] of Object.entries(utmsFromSearch(search))) {
    if (value) url.searchParams.set(key, value);
  }
  return url.toString();
}

/** Preserve broad acquisition origin without transmitting a referral path/query. */
export function safeAnalyticsReferrer(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    const host = url.hostname.replace(/^www\./i, "");
    if (!safeTrackingLabel(host, 100) || url.username || url.password) return "";
    return url.origin + "/";
  } catch { return ""; }
}
