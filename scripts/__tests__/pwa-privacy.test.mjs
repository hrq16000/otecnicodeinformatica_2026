import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

// Load the actual production service worker without browser/network or storage.
const source = readFileSync(
  new URL("../../public/sw.js", import.meta.url),
  "utf8",
);
const origin = "https://oti.test";
function worker(
  fetch = vi.fn(async () => new Response("public", { status: 200 })),
) {
  const listeners = new Map();
  const cache = {
    match: vi.fn(async () => undefined),
    keys: vi.fn(async () => []),
    put: vi.fn(async () => {}),
    delete: vi.fn(async () => true),
  };
  const caches = {
    open: vi.fn(async () => cache),
    match: vi.fn(async () => undefined),
    keys: vi.fn(async () => [
      "cache-v1-otecnico-2026:offline",
      "unrelated-cache",
    ]),
    delete: vi.fn(async () => true),
  };
  runInNewContext(source, {
    self: {
      location: { origin },
      addEventListener: (name, handler) => listeners.set(name, handler),
      clients: { claim: vi.fn(async () => {}) },
    },
    URL,
    Request,
    Response,
    fetch,
    caches,
  });
  function request(path, options = {}) {
    const { destination = "", mode = "navigate", ...rest } = options;
    const req = {
      ...rest,
      url: new URL(path, origin).href,
      method: rest.method || "GET",
      headers: new Headers(rest.headers),
      destination,
      mode,
      cache: rest.cache || "default",
    };
    const respondWith = vi.fn();
    const waitUntil = vi.fn();
    listeners.get("fetch")({ request: req, respondWith, waitUntil });
    return { respondWith, waitUntil, req };
  }
  return { fetch, request, listeners, caches, cache };
}

describe("PWA: public-only cache boundary", () => {
  it("never intercepts administrative, personal, API or non-GET requests", () => {
    const sw = worker();
    for (const route of [
      "/admin",
      "/admin/editorial-ondas",
      "/os/abc",
      "/status/abc",
      "/ordem-de-servico/abc",
      "/api/private",
      "/unknown-route",
      "https://other.test/",
    ]) {
      expect(sw.request(route).respondWith).not.toHaveBeenCalled();
    }
    expect(
      sw.request("/", { method: "POST" }).respondWith,
    ).not.toHaveBeenCalled();
    expect(
      sw.request("/", { headers: { authorization: "Bearer fixture" } })
        .respondWith,
    ).not.toHaveBeenCalled();
    expect(
      sw.request("/assets/photo.webp", {
        mode: "cors",
        destination: "image",
        headers: { range: "bytes=0-10" },
      }).respondWith,
    ).not.toHaveBeenCalled();
    expect(sw.fetch).not.toHaveBeenCalled();
    expect(sw.caches.open).not.toHaveBeenCalled();
  });

  it("rejects sensitive, duplicate and unknown query parameters; public navigation is network-only", async () => {
    const sw = worker();
    for (const route of [
      "/?email=fixture",
      "/?utm_source=a&utm_source=b",
      "/?token=fixture",
    ]) {
      expect(sw.request(route).respondWith).not.toHaveBeenCalled();
    }
    expect(
      sw.request("/assets/photo.webp?session=fixture", {
        mode: "cors",
        destination: "image",
      }).respondWith,
    ).not.toHaveBeenCalled();
    const nav = sw.request("/servicos?utm_source=site");
    expect(await nav.respondWith.mock.calls[0][0]).toBeInstanceOf(Response);
    expect(sw.fetch).toHaveBeenCalledOnce();
    expect(sw.caches.open).not.toHaveBeenCalled();
  });

  it("preserves real HTTP errors, produces noindex 503 only on network failure", async () => {
    const failedPage = new Response("Not found", { status: 404 });
    const sw = worker(
      vi
        .fn()
        .mockResolvedValueOnce(failedPage)
        .mockRejectedValueOnce(new Error("offline")),
    );
    const first = sw.request("/servicos/notebook");
    expect(await first.respondWith.mock.calls[0][0]).toBe(failedPage);
    const second = sw.request("/");
    const offline = await second.respondWith.mock.calls[0][0];
    expect(offline.status).toBe(503);
    expect(offline.headers.get("cache-control")).toBe("no-store");
    expect(offline.headers.get("x-robots-tag")).toContain("noindex");
    expect(sw.caches.open).not.toHaveBeenCalled();
  });

  it("purges only obsolete service-worker caches during activation", async () => {
    const sw = worker();
    const waitUntil = vi.fn();
    sw.listeners.get("activate")({ waitUntil });
    await waitUntil.mock.calls[0][0];
    expect(sw.caches.delete).toHaveBeenCalledWith(
      "cache-v1-otecnico-2026:offline",
    );
    expect(sw.caches.delete).not.toHaveBeenCalledWith("unrelated-cache");
  });
});
