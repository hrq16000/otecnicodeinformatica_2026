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

test("entradas locais não pulam triagem no HTML estático", () => {
  for (const path of [
    "/tecnico-informatica-curitiba",
    "/tecnico-informatica-sao-jose-pinhais",
    "/atendimento-domicilio",
  ]) {
    const route = CURATED_ROUTES.find((entry) => entry.path === path);
    assert.ok(route, path);
    const html = staticBodyFor(route);
    const cta = html.match(
      /<a\b[^>]*data-cta-location="noscript_static"[^>]*>/,
    );
    assert.ok(cta, path);
    assert.ok(cta[0].includes('href="/funil-indisponivel"'), path);
    assert.ok(cta[0].includes('data-wa-funnel="required"'), path);
    assert.ok(cta[0].includes(`data-ai-entry-route="${path}"`), path);
    const isHomeVisit = path === "/atendimento-domicilio";
    assert.ok(
      cta[0].includes(
        `data-ai-entry-intent="${isHomeVisit ? "onsite" : "triage"}"`,
      ),
      path,
    );
    assert.ok(
      cta[0].includes(
        `data-ai-entry-surface="${isHomeVisit ? "hub" : "city"}"`,
      ),
      path,
    );
    assert.doesNotMatch(
      html,
      /href="https?:\/\/(?:wa\.me|(?:api\.|web\.)?whatsapp\.com)(?:\/|")/i,
    );
    assert.match(
      html,
      /confirmar a modalidade e revisar as condições antes do contato/,
    );
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1, path);
  }
  const diagnostic = CURATED_ROUTES.find(
    ({ path }) => path === "/diagnostico-360",
  );
  assert.ok(diagnostic);
  assert.match(
    staticBodyFor(diagnostic),
    /href="\/diagnostico360\/v2\/laudo\.html"/,
  );
});
