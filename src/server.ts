import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { resolveRedirect } from "./lib/redirectMatrix";
import { createRetryableLoader } from "./lib/retryable-loader";
import { compressPublicHomeResponse } from "./lib/home-response-compression";
import { prioritizePublicHomeHero } from "./lib/home-hero-preload";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

// Share a successful initialization, never a rejected promise. A transient
// failure must not permanently poison every subsequent route in this worker.
const getServerEntry = createRetryableLoader<ServerEntry>(() =>
  import("@tanstack/react-start/server-entry").then((m) => (m.default ?? m) as ServerEntry),
);

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response, request: Request): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(request), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-oti-recovery": "server-response" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

const CANONICAL_HOST = "otecnicodeinformatica.com.br";

export function canonicalHostRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const isCanonicalDomain =
    url.hostname === CANONICAL_HOST || url.hostname === `www.${CANONICAL_HOST}`;

  // Não interfere em previews, localhost ou domínios internos do provedor.
  if (!isCanonicalDomain) return null;

  if (url.protocol === "https:" && url.hostname === CANONICAL_HOST) return null;

  url.protocol = "https:";
  url.hostname = CANONICAL_HOST;
  url.port = "";

  return Response.redirect(url.toString(), 308);
}

export function legacyAliasRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const url = new URL(request.url);
  const destination = resolveRedirect(url.pathname);
  if (!destination) return null;

  const target = new URL(destination, url);
  target.search = url.search;
  return Response.redirect(target, 301);
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const canonicalRedirect = canonicalHostRedirect(request);
      if (canonicalRedirect) return canonicalRedirect;
      const aliasRedirect = legacyAliasRedirect(request);
      if (aliasRedirect) return aliasRedirect;
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response, request);
      return compressPublicHomeResponse(request, prioritizePublicHomeHero(request, normalized));
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(request), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-oti-recovery": "server-entry" },
      });
    }
  },
};
