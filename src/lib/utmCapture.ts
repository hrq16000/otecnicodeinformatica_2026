/**
 * Captura e persiste UTMs + gclid no primeiro hit da sessão.
 * Reutilizado pelo funil, eventos GA4 e links de WhatsApp.
 */

const KEY = "utm_payload_v1";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
] as const;

export type UtmPayload = Partial<Record<(typeof UTM_KEYS)[number], string>>;

/** Only campaign tokens, never arbitrary visitor input or unknown keys. */
export function sanitizeUtms(input: unknown): UtmPayload {
  if (!input || typeof input !== "object") return {};
  const clean: UtmPayload = {};
  for (const key of UTM_KEYS) {
    const value = (input as Record<string, unknown>)[key];
    if (typeof value !== "string") continue;
    if (key === "gclid" ? /^[a-zA-Z0-9_-]{1,200}$/.test(value) :
        /^[a-zA-Z0-9_-]{1,80}$/.test(value) && !/\d{6,}/.test(value)) clean[key] = value;
  }
  return clean;
}

export function captureUtmsFromUrl(): UtmPayload {
  if (typeof window === "undefined") return {};
  try {
    const sp = new URLSearchParams(window.location.search);
    const incoming: UtmPayload = {};
    for (const k of UTM_KEYS) {
      const v = sp.get(k);
      if (v) incoming[k] = v;
    }
    const existing = readUtms();
    // Primeiro hit ganha (atribuição); só sobrescreve se vier algo novo
    const merged: UtmPayload = { ...sanitizeUtms(incoming), ...existing };
    if (Object.keys(merged).length > 0) {
      try { sessionStorage.setItem(KEY, JSON.stringify(merged)); } catch { /* still return campaign tokens */ }
    }
    return merged;
  } catch {
    return {};
  }
}

export function readUtms(): UtmPayload {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return {};
    const clean = sanitizeUtms(JSON.parse(raw));
    try {
      const serialized = JSON.stringify(clean);
      if (!Object.keys(clean).length) sessionStorage.removeItem(KEY);
      else if (serialized !== raw) sessionStorage.setItem(KEY, serialized);
    } catch { /* sanitized payload is still available */ }
    return clean;
  } catch {
    return {};
  }
}

/**
 * Anexa a UTM de aquisição capturada na entrada da sessão a um link de saída
 * (WhatsApp). Quando não houve UTM real de aquisição, o link é marcado como
 * CTA interno — nunca como "organic", que falsificaria a origem da sessão
 * (Rodada 8A: `utm_medium=organic` fixo contaminava o funil).
 */
export function appendUtmsToUrl(url: URL): URL {
  const utms = readUtms();
  for (const [k, v] of Object.entries(utms)) {
    if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
  }
  if (!url.searchParams.has("utm_source")) url.searchParams.set("utm_source", "site");
  if (!url.searchParams.has("utm_medium")) url.searchParams.set("utm_medium", "cta_interno");
  return url;
}
