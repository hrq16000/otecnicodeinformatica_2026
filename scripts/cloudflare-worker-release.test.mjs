import assert from "node:assert/strict";
import { test } from "node:test";
import { deployment, validateRollback } from "./cloudflare-worker-release.mjs";

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const entry = (n, v = n + 10) => ({
  id: id(n), strategy: "percentage", versions: [{ version_id: id(v), percentage: 100 }],
});
const active = entry(1);
const previous = entry(2);
const check = (history = [active, previous], expected = active.id, target = previous.versions[0].version_id, confirmation = "ROLLBACK WORKER") =>
  validateRollback(history, expected, target, confirmation);

test("aceita apenas o deployment anterior explícito a 100%", () => {
  assert.deepEqual(check(), { active: deployment(active), previous: deployment(previous) });
});
test("recusa lista vazia e primeiro deploy sem retorno", () => {
  assert.throws(() => check([]));
  assert.throws(() => check([active]));
});
test("recusa deploy concorrente", () => assert.throws(() => check([active, previous], id(9)), /mudou/));
test("recusa versão arbitrária ou já ativa", () => {
  assert.throws(() => check([active, previous], active.id, id(9)), /alvo/);
  assert.throws(() => check([active, entry(2, 11)], active.id, id(11)), /alvo/);
});
test("recusa versão dividida ou UUID inválido", () => {
  assert.throws(() => deployment({ ...active, versions: [{ ...active.versions[0], percentage: 50 }, { version_id: id(20), percentage: 50 }] }));
  assert.throws(() => deployment({ ...active, id: "invalid" }));
});
test("recusa sem frase de confirmação", () => assert.throws(() => check([active, previous], active.id, id(12), ""), /Confirmação/));
