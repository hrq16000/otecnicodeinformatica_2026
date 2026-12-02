import { test } from "vitest";
import assert from "node:assert/strict";
import { jsonLdEntities, jsonLdTypes, isSharedLocalBusiness, sharedHomeLocalBusiness } from "../lib/curated-jsonld.mjs";

const site = "https://example.test";
const business = { "@type": ["LocalBusiness"], "@id": site + "/#localbusiness", name: "Marca", url: site + "/" };
const block = (data) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

test("arrays e @graph percorrem entidades sem exigir @type no envelope", () => {
  const service = { "@type": "Service" };
  const faq = { "@type": "FAQPage" };
  const { nodes, errors } = jsonLdEntities([{ "@context": "https://schema.org", "@graph": [service, faq] }, business]);
  assert.deepEqual(nodes, [service, faq, business]);
  assert.deepEqual(errors, []);
  // Os requisitos de Service, inclusive @id, serão aplicados pelo validador.
  assert.deepEqual(jsonLdTypes(nodes[0]), ["Service"]);
  assert.equal(nodes[0]["@id"], undefined);
});

test("grafo vazio, malformado e entradas primitivas são falhas explícitas", () => {
  for (const bad of [null, 7, [], { "@graph": [] }, { "@graph": {} }, { "@graph": [null, 7] }]) {
    assert.ok(jsonLdEntities(bad).errors.length > 0);
  }
});

test("entidade sem tipo ou tipo inválido não é descartada", () => {
  const a = { "@graph": [{ name: "sem tipo" }, { "@type": [] }, { "@type": [1] }] };
  const { nodes, errors } = jsonLdEntities(a);
  assert.equal(errors.length, 0);
  assert.equal(nodes.length, 3);
  assert.ok(nodes.every((n) => jsonLdTypes(n).length === 0));
  const envelope = { "@graph": [business], name: "entidade sem tipo" };
  assert.equal(jsonLdEntities(envelope).nodes.length, 2);
});

test("LocalBusiness institucional reutiliza o ID e identidade exatos da home", () => {
  const home = sharedHomeLocalBusiness(block(business), site);
  assert.ok(home);
  assert.equal(isSharedLocalBusiness({ ...business, url: site }, site, home), true);
  assert.equal(isSharedLocalBusiness(business, site, sharedHomeLocalBusiness(block({ "@graph": [business] }), site)), true);
});

test("nome divergente, URL local ou de terceiro, tipo/ID errado não recebem exceção", () => {
  const home = sharedHomeLocalBusiness(block(business), site);
  for (const diff of [{ name: "Outra marca" }, { url: site + "/cidade" }, { url: "https://other.test" }, { "@type": "Service" }, { "@type": ["LocalBusiness", "Service"] }, { "@id": site + "/cidade#localbusiness" }, { "@id": site + ".other.test/#localbusiness" }]) {
    assert.equal(isSharedLocalBusiness({ ...business, ...diff }, site, home), false);
  }
});

test("home ausente, ambígua ou contexto inválido falha fechado", () => {
  assert.equal(sharedHomeLocalBusiness("", site), null);
  assert.equal(sharedHomeLocalBusiness(block([business, business]), site), null);
  assert.equal(sharedHomeLocalBusiness(block({ "@graph": [business, null] }), site), null);
  assert.equal(isSharedLocalBusiness(business, site, null), false);
  assert.equal(sharedHomeLocalBusiness(block(business), ""), null);
});
