/**
 * Ausência de inspeção não prova desindexação. Estado tri-valuado usado pelo
 * monitor semanal; um baseline só deve ser substituído com cobertura completa.
 */
export function observedIndexState(state) {
  if (state?.verdict === "PASS") return true;
  if (["FAIL", "NEUTRAL"].includes(state?.verdict)) return false;
  return null;
}

export function summarizeIndexingObservation(results, previous) {
  const before = new Map((previous?.results ?? []).map((r) => [r.path, r]));
  const observed = results.filter((r) => r.indexed !== null);
  const unknown = results.length - observed.length;
  const indexed = observed.filter((r) => r.indexed === true).length;
  return {
    status: !observed.length ? "UNKNOWN" : unknown ? "PARTIAL" : "OBSERVED",
    observed: observed.length,
    unknown,
    indexed,
    coverage:
      results.length && !unknown
        ? Number(((indexed / results.length) * 100).toFixed(1))
        : null,
    regressions: results.filter(
      (r) => before.get(r.path)?.indexed === true && r.indexed === false,
    ),
  };
}
