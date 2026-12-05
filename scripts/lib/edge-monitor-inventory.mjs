import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURATED_PATHS } from "./curated-urls.mjs";
import { readRedirectMatrix } from "./route-manifest.mjs";

/** SSR remoto não depende do manifesto do prerender estático legado. */
export async function readEdgeMonitorInventory({ dist, remote }) {
  const manifest = remote
    ? { validExact: [...CURATED_PATHS], redirects: await readRedirectMatrix() }
    : JSON.parse(readFileSync(join(dist, "route-manifest.json"), "utf8"));
  if (
    !Array.isArray(manifest.validExact) ||
    !manifest.validExact.length ||
    !manifest.validExact.includes("/") ||
    new Set(manifest.validExact).size !== manifest.validExact.length ||
    !Array.isArray(manifest.redirects) ||
    !manifest.redirects.length
  ) {
    throw new Error("Inventário HTTP vazio, incompleto ou duplicado");
  }
  return manifest;
}

export function isPermanentRedirect(status) {
  return status === 301 || status === 308;
}

/** Aceita só um destino próprio, explícito e sem query/fragmento. */
export function permanentRedirectDestination(raw, base) {
  if (typeof raw !== "string" || !raw || raw.trim() !== raw) return null;
  try {
    const origin = new URL(base).origin;
    const url = new URL(raw, base);
    if (
      url.origin !== origin ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      (raw !== url.pathname && raw !== `${origin}${url.pathname}`)
    ) {
      return null;
    }
    return url.pathname;
  } catch {
    return null;
  }
}

/** Um --base= vazio explicita o monitor remoto; nunca recai no build legado. */
export function resolveRemoteMonitorBase({
  explicit,
  envBase,
  configured,
  defaultRemote = false,
}) {
  const remote = explicit !== undefined || Boolean(envBase) || defaultRemote;
  const raw =
    explicit?.trim() || envBase?.trim() || (remote && configured?.trim());
  if (!raw) {
    if (remote) throw new Error("UNKNOWN_HTTP_BASE_UNAVAILABLE");
    return "";
  }
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("UNKNOWN_HTTP_BASE_INVALID");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("UNKNOWN_HTTP_BASE_INVALID");
  }
  return url.origin;
}
