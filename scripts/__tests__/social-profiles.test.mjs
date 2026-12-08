import { test } from "vitest";
import assert from "node:assert/strict";
import { CURATED_ROUTES } from "../curated-routes-meta.mjs";
import { jsonLdFor, staticBodyFor } from "../curated-static-body.mjs";
import { socialProfiles } from "../../config/social-profiles.mjs";

const expected = [
  "https://www.instagram.com/otecnicoinformatica",
  "https://www.facebook.com/OtecnicoDaInformatica/",
];

test("perfis oficiais no fallback estático", () => {
  assert.deepEqual(
    socialProfiles.map(({ url }) => url),
    expected,
  );
  const route = CURATED_ROUTES.find(({ path }) => path === "/");
  assert.ok(route, "rota da Home");
  const html = staticBodyFor(route);
  const nav = html.match(
    /<nav aria-label="Redes sociais oficiais">([\s\S]*?)<\/nav>/,
  );
  assert.ok(nav);
  assert.deepEqual(
    Array.from(nav[1].matchAll(/href="([^"]+)"/g), (match) => match[1]),
    expected,
  );
  const schemas = jsonLdFor(route);
  const organization = schemas.find((node) => node["@type"] === "Organization");
  const local = schemas.find((node) =>
    [node["@type"]].flat().includes("LocalBusiness"),
  );
  assert.deepEqual(organization?.sameAs, expected);
  assert.deepEqual(local?.sameAs, expected);
});
