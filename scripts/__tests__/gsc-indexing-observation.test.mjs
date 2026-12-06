import assert from "node:assert/strict";
import { test } from "vitest";
import {
  observedIndexState,
  summarizeIndexingObservation,
} from "../lib/gsc-indexing-observation.mjs";

test("falha de acesso/inspeção não equivale a URL desindexada", () => {
  for (const state of [
    null,
    { verdict: "UNKNOWN" },
    { verdict: "VERDICT_UNSPECIFIED" },
    { verdict: "ERROR" },
  ]) {
    assert.equal(observedIndexState(state), null);
  }
  assert.equal(observedIndexState({ verdict: "PASS" }), true);
  assert.equal(observedIndexState({ verdict: "FAIL" }), false);
});

test("somente perda comprovada gera regressão; parcial não calcula cobertura", () => {
  const previous = {
    results: [
      { path: "/a", indexed: true },
      { path: "/b", indexed: true },
    ],
  };
  const actual = [
    { path: "/a", indexed: null },
    { path: "/b", indexed: false },
  ];
  assert.deepEqual(summarizeIndexingObservation(actual, previous), {
    status: "PARTIAL",
    observed: 1,
    unknown: 1,
    indexed: 0,
    coverage: null,
    regressions: [actual[1]],
  });
});
