/**
 * Captura e persiste UTMs + gclid no primeiro hit da sessão.
 * Reutilizado pelo funil, eventos GA4 e links de WhatsApp.
 */

const KEY = "utm_payload_v1";
import { cleanUrlUtms, sanitizeUtms, utmsFromSearch, type UtmPayload } from "./trackingPrivacy";
export { sanitizeUtms } from "./trackingPrivacy";
export type { UtmPayload } from "./trackingPrivacy";

export function captureUtmsFromUrl(): UtmPayload {
  if (typeof window === "undefined") return {};
  try {
    const incoming = utmsFromSearch(window.location.search);
    const existing = readUtms();
    // Primeiro hit ganha (atribuição); só sobrescreve se vier algo novo
    const merged: UtmPayload = { ...incoming, ...existing };
    if (Object.keys(merged).length > 0) {
      try { sessionStorage.setItem(KEY, JSON.stringify(merged)); } catch { /* still return safe campaign tokens */ }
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
    const safe = sanitizeUtms(JSON.parse(raw));
    try {
      if (Object.keys(safe).length) sessionStorage.setItem(KEY, JSON.stringify(safe));
      else sessionStorage.removeItem(KEY);
    } catch { /* safe result remains usable */ }
    return safe;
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
  cleanUrlUtms(url);
  const utms = readUtms();
  for (const [k, v] of Object.entries(utms)) {
    if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
  }
  if (!url.searchParams.has("utm_source")) url.searchParams.set("utm_source", "site");
  if (!url.searchParams.has("utm_medium")) url.searchParams.set("utm_medium", "cta_interno");
  return url;
}
