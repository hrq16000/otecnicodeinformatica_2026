// STAGED: no runtime import or browser exposure. Synthetic catalog only.
export type SharedCatalogConfig = Readonly<{
  enabled?: string;
  origin?: string;
  credential?: string;
  protectionBypass?: string;
}>;
type Service = { slug: string; title: string; version: number };
type Result = { status: "shared"; services: Service[] } | { status: "local"; reason: "disabled" | "configuration" | "unavailable" | "invalid" };
const PORTAL = "o-tecnico-de-informatica";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_BYTES = 64 * 1024;
async function readBounded(response: Response): Promise<unknown> {
  if (Number(response.headers.get("content-length")) > MAX_BYTES || !response.body) {
    throw new Error("invalid");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let result = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) throw new Error("invalid");
      result += decoder.decode(value, { stream: true });
    }
    return JSON.parse(result + decoder.decode());
  } catch (error) {
    void reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
}
const credentialPattern = /^[A-Za-z0-9_-]{43,128}$/;
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

/** Only canonical catalog metadata; no customer input, identifiers, location or leads. */
export async function readSharedServiceCatalog(
  config: SharedCatalogConfig,
  fetcher: typeof fetch = fetch,
): Promise<Result> {
  if (config.enabled !== "true" || typeof window !== "undefined") return { status: "local", reason: "disabled" };
  let url: URL;
  try {
    url = new URL(config.origin ?? "");
    if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash ||
        !config.credential || !credentialPattern.test(config.credential)) throw new Error("configuration");
    url.pathname = "/api/portal";
  } catch {
    return { status: "local", reason: "configuration" };
  }
  let data: unknown;
  try {
    const headers: Record<string, string> = { Authorization: "Bearer " + config.credential, Accept: "application/json" };
    if (config.protectionBypass) headers["x-vercel-protection-bypass"] = config.protectionBypass;
    const response = await fetcher(url, {
      method: "GET", headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return { status: "local", reason: "unavailable" };
    if (!/^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type") ?? "")) {
      return { status: "local", reason: "invalid" };
    }
    try {
      data = await readBounded(response);
    } catch {
      return { status: "local", reason: "invalid" };
    }
  } catch {
    return { status: "local", reason: "unavailable" };
  }
  if (!record(data) || data.mode !== "synthetic-pilot" || !record(data.portal) ||
      data.portal.slug !== PORTAL || !Array.isArray(data.services) || data.services.length === 0 || data.services.length > 100) {
    return { status: "local", reason: "invalid" };
  }
  const services: Service[] = [];
  const seen = new Set<string>();
  for (const item of data.services) {
    if (!record(item) || typeof item.slug !== "string" || item.slug.length > 80 || !slugPattern.test(item.slug) || seen.has(item.slug) ||
        typeof item.title !== "string" || !item.title.trim() || item.title.length > 200 || Array.from(item.title).some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) ||
        typeof item.version !== "number" || !Number.isSafeInteger(item.version) || item.version < 1) {
      return { status: "local", reason: "invalid" };
    }
    seen.add(item.slug);
    services.push({ slug: item.slug, title: item.title, version: item.version });
  }
  return { status: "shared", services };
}
