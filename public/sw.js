/* OTI — apenas recursos públicos; HTML dinâmico e dados de atendimento nunca persistem. */
"use strict";

const PREFIX = "cache-";
const SUFFIX = "-otecnico-2026";
const VERSION = PREFIX + "v2" + SUFFIX;
const CACHE = {
  offline: VERSION + ":offline",
  assets: VERSION + ":assets",
  styles: VERSION + ":styles",
  images: VERSION + ":images",
  imageAge: VERSION + ":image-age",
};
const OFFLINE = new URL("/offline.html", self.location.origin).href;
const DAY = 24 * 60 * 60 * 1000;
const IMAGES = { cache: CACHE.images, limit: 80, ttl: 7 * DAY, mime: /^image\//i, age: CACHE.imageAge };
const ASSETS = { cache: CACHE.assets, limit: 96, mime: /^(?:text|application)\/(?:javascript|ecmascript)(?:\s*;|$)/i };
const STYLES = { cache: CACHE.styles, limit: 40, mime: /^(?:text\/css|font\/|application\/(?:font-woff|x-font-woff|octet-stream|vnd.ms-fontobject))/i };
const CACHE_NAMES = new Set(Object.values(CACHE));

const PUBLIC_PAGE = /^(?:\/$|\/(?:servicos|bairros|blog|problemas|equipamentos|solucoes|marcas|guias|cftv|arrumar-pc|glossario|decisoes|entidades|ferramentas)(?:\/[a-z0-9-]+)*\/?$|\/(?:areas-atendidas|atendimento|atendimento-remoto|atendimento-domicilio|assistencia-tecnica-curitiba|oferta-suporte-curitiba|empresas|sobre|faq|como-funciona|precos-e-politicas|contato|anuncie|equipamentos-atendidos|diagnostico-tecnico|coleta-e-entrega|quando-nao-compensa|seguranca-dos-dados|politica-de-pecas-do-cliente|empresa-de-ti-curitiba|guia-tecnico-informatica|autoridade-tecnica|conserto-impressora-curitiba|tecnico-informatica-[a-z0-9-]+)\/?$)/;
const PUBLIC_IMAGE = /^(?:\/(?:assets|blog|editorial|lovable-uploads|fotos)\/[^?#]+\.(?:avif|webp|png|jpe?g|svg|gif|ico)$|\/(?:logo(?:-dark(?:-320|-500)?)?\.(?:png|webp)|favicon(?:-32)?(?:-20260624)?\.(?:png|ico)|apple-touch-icon(?:-20260624)?\.png|icon-512\.png|og-image\.png|placeholder\.svg)$)/i;
const PUBLIC_STYLE = /^\/(?:assets\/[^?#]+\.css|(?:assets|fonts)\/[^?#]+\.(?:woff2?|ttf|otf))$/i;
// Vite's content-hashed assets are safe across app builds; mutable scripts bypass.
const HASHED_SCRIPT = /^\/assets\/(?:[^/]+\/)*[^/]+-[a-z0-9_-]{8,}\.m?js$/i;

function eligible(request, url) {
  return request.method === "GET" && url.origin === self.location.origin &&
    !url.hash && !request.headers.has("authorization") &&
    !request.headers.has("range");
}

// Only public document navigations can carry campaign query strings. They
// remain network-only: never cache the URL, attribution or response.
// Unknown/sensitive query keys and all queried subresources bypass the SW.
const CAMPAIGN_PARAMS = new Set([
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id",
  "utm_source_platform", "utm_creative_format", "utm_marketing_tactic",
]);
function publicNavigationQuery(url) {
  if (!url.search) return true;
  if (url.search.length > 1024) return false;
  const seen = new Set();
  for (const [key, value] of url.searchParams) {
    if (!CAMPAIGN_PARAMS.has(key) || seen.has(key) ||
        value.length > 160 || /[\u0000-\u001f\u007f]/.test(value)) return false;
    seen.add(key);
  }
  return seen.size > 0;
}

function mayCache(response, spec) {
  if (!response || response.status !== 200 || response.redirected ||
      !["basic", "default"].includes(response.type)) return false;
  const policy = response.headers.get("cache-control") || "";
  const vary = response.headers.get("vary") || "";
  return !/(?:^|,)\s*(?:private|no-store|no-cache|must-revalidate)(?:\s*[=,]|\s*$)/i.test(policy) &&
    !/(?:^|,)\s*(?:\*|cookie|authorization)\s*(?:,|$)/i.test(vary) &&
    !response.headers.has("set-cookie") && spec.mime.test(response.headers.get("content-type") || "");
}

async function remove(cache, ages, key) {
  await Promise.all([cache.delete(key), ages ? ages.delete(key) : Promise.resolve()]);
}

async function trim(spec) {
  const cache = await caches.open(spec.cache);
  const ages = spec.age ? await caches.open(spec.age) : null;
  const keys = await cache.keys();
  let remaining = keys;
  if (ages) {
    const now = Date.now();
    const fresh = await Promise.all(keys.map(async key => {
      const meta = await ages.match(key);
      const timestamp = meta ? Number(await meta.text()) : NaN;
      if (!Number.isFinite(timestamp) || timestamp > now || now - timestamp >= spec.ttl) {
        await remove(cache, ages, key);
        return null;
      }
      return { key, timestamp };
    }));
    remaining = fresh.filter(Boolean).sort((a, b) => a.timestamp - b.timestamp).map(item => item.key);
    const live = new Set(remaining.map(key => key.url));
    for (const key of await ages.keys()) if (!live.has(key.url)) await ages.delete(key);
  }
  for (const key of remaining.slice(0, Math.max(0, remaining.length - spec.limit))) {
    await remove(cache, ages, key);
  }
}

// Serialize writes/pruning per cache to keep image timestamps and limits consistent.
const queues = new Map();
function enqueue(spec, operation) {
  const previous = queues.get(spec.cache) || Promise.resolve();
  const current = previous.catch(() => {}).then(operation).catch(() => {});
  queues.set(spec.cache, current);
  return current;
}

async function read(request, spec) {
  try {
    const cache = await caches.open(spec.cache);
    const hit = await cache.match(request);
    if (!hit) return undefined;
    if (spec.age) {
      const ages = await caches.open(spec.age);
      const marker = await ages.match(request);
      const timestamp = marker ? Number(await marker.text()) : NaN;
      if (!Number.isFinite(timestamp) || timestamp > Date.now() || Date.now() - timestamp >= spec.ttl) {
        // Expired images are removed even if the subsequent network fetch fails.
        await enqueue(spec, () => trim(spec));
        return undefined;
      }
    }
    return hit;
  } catch {
    return undefined;
  }
}

function networkResult(request, spec) {
  // Never send cookies when fetching these explicitly public static assets.
  return fetch(new Request(request, { credentials: "omit" })).then(response => {
    // Revalidate invalidated assets, but never store private or unexpected responses.
    const copy = mayCache(response, spec) ? response.clone() : null;
    const write = enqueue(spec, async () => {
      const cache = await caches.open(spec.cache);
      const ages = spec.age ? await caches.open(spec.age) : null;
      if (!copy) {
        if (response.status === 404 || response.status === 410 || response.status === 200) await remove(cache, ages, request);
        return;
      }
      await cache.put(request, copy);
      if (ages) await ages.put(request, new Response(String(Date.now())));
      await trim(spec);
    });
    return { response, write };
  });
}

function cacheFirst(event, request, spec) {
  const result = read(request, spec).then(hit => hit
    ? { response: hit, write: Promise.resolve() }
    : networkResult(request, spec));
  event.respondWith(result.then(item => item.response));
  event.waitUntil(result.then(item => item.write).catch(() => {}));
}

function staleWhileRevalidate(event, request, spec) {
  const refresh = networkResult(request, spec);
  event.waitUntil(refresh.then(item => item.write).catch(() => {}));
  event.respondWith(read(request, spec).then(hit => hit || refresh.then(item => item.response)));
}

async function offlineResponse() {
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  let html = "<!doctype html><html lang=\"pt-BR\"><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>Sem conexão</title><h1>Você está sem conexão</h1><p><a href=\"\">Tentar novamente</a> <a href=\"/\">Início</a></p></html>";
  try {
    const response = await caches.match(OFFLINE, { cacheName: CACHE.offline });
    if (response) html = await response.text();
  } catch {
    // Preserve a useful fallback even when storage is unavailable.
  }
  return new Response(html, { status: 503, statusText: "Service Unavailable", headers });
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const request = new Request(OFFLINE, { cache: "reload", credentials: "omit" });
    const response = await fetch(request);
    if (response.status !== 200 || response.redirected ||
        !/^text\/html\b/i.test(response.headers.get("content-type") || "")) throw new Error("Fallback offline indisponível");
    await (await caches.open(CACHE.offline)).put(OFFLINE, response);
  })());
  // No automatic skipWaiting: avoid changing versions during an active form.
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => /^cache-v\d+-otecnico-2026:/.test(key) && !CACHE_NAMES.has(key)).map(key => caches.delete(key)));
    await Promise.all([ASSETS, STYLES, IMAGES].map(spec => enqueue(spec, () => trim(spec))));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (!eligible(request, url)) return;
  const path = url.pathname;
  if (request.mode === "navigate") {
    if (PUBLIC_PAGE.test(path) && publicNavigationQuery(url)) {
      // Network-first: preserve real status/redirects and never cache SSR/PII.
      event.respondWith(fetch(request).catch(offlineResponse));
    }
    return;
  }
  // Explicit browser reload/no-cache and queried downloads are not cached.
  if (url.search || ["no-store", "reload", "no-cache"].includes(request.cache)) return;
  if (["style", "font"].includes(request.destination) && PUBLIC_STYLE.test(path)) {
    staleWhileRevalidate(event, request, STYLES);
  } else if (request.destination === "image" && PUBLIC_IMAGE.test(path)) {
    cacheFirst(event, request, IMAGES);
  } else if (request.destination === "script" && HASHED_SCRIPT.test(path)) {
    cacheFirst(event, request, ASSETS);
  }
});

self.addEventListener("message", event => {
  if (event.data?.type === "OTI_PWA_SKIP_WAITING" && event.source?.url &&
      new URL(event.source.url).origin === self.location.origin) {
    event.waitUntil(self.skipWaiting());
  }
});
