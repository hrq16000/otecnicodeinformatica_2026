import { describe, expect, it } from "vitest";
import { reviewPartnerImport, reviewPartnerImportGeography, type PartnerImportCandidate } from "./partners-import-review";

const candidate = (suffix: string, changes: Partial<PartnerImportCandidate> = {}): PartnerImportCandidate => ({
  sourceId: "synthetic_" + suffix,
  deduplicationKey: "opaque_key_" + suffix,
  consentConfirmed: true,
  eligible: true,
  blocked: false,
  ...changes,
});

describe("pré-análise offline de importação de parceiros", () => {
  it("aplica consentimento, bloqueio, elegibilidade e duplicação, sem retornar identificadores", () => {
    const result = reviewPartnerImport([
      candidate("one"), candidate("two", { consentConfirmed: false }),
      candidate("three", { blocked: true }), candidate("four", { eligible: false }),
      candidate("five"), candidate("six", { deduplicationKey: "opaque_key_five" }),
      candidate("seven"), candidate("eight", { sourceId: "email@example.invalid" }),
    ], ["opaque_key_seven"]);
    expect(result).toEqual({ version: 1, counts: {
      "manual-review": 1, "no-consent": 1, blocked: 1, ineligible: 1, duplicate: 3, invalid: 1,
    } });
    expect(JSON.stringify(result)).not.toContain("opaque_key");
  });
  it("quarentena todas as ocorrências de um identificador repetido", () => {
    expect(reviewPartnerImport([candidate("one"), candidate("one")]).counts.duplicate).toBe(2);
  });
});

it("rejeita linhas nulas e valida versão, geografia, proveniência e consentimento sem importar", () => {
  const city = { city: "São José dos Pinhais", uf: "PR" };
  const result = reviewPartnerImportGeography({ version: 2, candidates: [
    { ...candidate("one"), city: " sao jose dos pinhais ", uf: "pr", provenance: "voluntary" },
    { ...candidate("two"), ...city, uf: "SC", provenance: "voluntary" },
    { ...candidate("three"), ...city, provenance: "authorized-register", consentConfirmed: false },
    null,
    { ...candidate("dupe"), ...city, provenance: "voluntary" },
    { ...candidate("dupe"), ...city, provenance: "invalid" },
  ] }, [city]);
  expect(result).toMatchObject({ status: "review-only", counts: { "manual-review": 1, invalid: 3, duplicate: 1, "no-consent": 1 }, geography: { "PR:sao jose dos pinhais": 1 } });
  expect(JSON.stringify(result)).not.toContain("opaque_key");
  expect(reviewPartnerImportGeography({ version: 99, candidates: [] }, [city])).toMatchObject({ status: "invalid" });
});
