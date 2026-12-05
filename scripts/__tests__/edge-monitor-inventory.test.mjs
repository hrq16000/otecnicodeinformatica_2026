import assert from "node:assert/strict";
import { test } from "vitest";
import {
  isPermanentRedirect,
  permanentRedirectDestination,
  readEdgeMonitorInventory,
  resolveRemoteMonitorBase,
} from "../lib/edge-monitor-inventory.mjs";

const base = "https://example.test";

test("SSR remoto usa fonte canônica sem manifesto estático", async () => {
  const inventory = await readEdgeMonitorInventory({
    dist: "dist-inexistente-para-teste",
    remote: true,
  });
  assert.ok(inventory.validExact.includes("/"));
  assert.ok(inventory.redirects.length > 0);
});

test("redirect permanente exige destino próprio sem normalização silenciosa", () => {
  assert.equal(permanentRedirectDestination("/servicos", base), "/servicos");
  assert.equal(
    permanentRedirectDestination(`${base}/servicos`, base),
    "/servicos",
  );
  for (const raw of [
    "//example.test/servicos",
    "https://evil.test/servicos",
    "/servicos?x=1",
    "/servicos#x",
    "/x/../servicos",
    "servicos",
    null,
  ]) {
    assert.equal(permanentRedirectDestination(raw, base), null);
  }
  assert.ok(isPermanentRedirect(301));
  assert.ok(isPermanentRedirect(308));
  assert.equal(isPermanentRedirect(302), false);
});

test("base vazia em monitor remoto não cai no manifesto legado", () => {
  assert.equal(
    resolveRemoteMonitorBase({ explicit: "", configured: base }),
    base,
  );
  assert.throws(
    () => resolveRemoteMonitorBase({ explicit: "", configured: "" }),
    /UNKNOWN_HTTP_BASE_UNAVAILABLE/,
  );
  assert.equal(resolveRemoteMonitorBase({ configured: base }), "");
  assert.throws(
    () => resolveRemoteMonitorBase({ explicit: `${base}/qualquer-rota` }),
    /UNKNOWN_HTTP_BASE_INVALID/,
  );
});
