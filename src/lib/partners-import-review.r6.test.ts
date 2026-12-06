import { describe, expect, it } from "vitest";
import {
  ENCONTREY_REVIEW_VERSION,
  ENCONTREY_SOURCE_PORTAL,
  PARTNER_REVIEW_PORTAL,
  reviewEncontreyPartnerImport,
  type EncontreyReviewAuthorization,
} from "./partners-import-review";

const candidate = {
  sourceId: "synthetic_source",
  deduplicationKey: "synthetic_key",
  city: "Curitiba",
  uf: "PR",
  provenance: "authorized-register",
  consentConfirmed: true,
  eligible: true,
  blocked: false,
};
const registry = [{ city: "Curitiba", uf: "PR" }];
const envelope = {
  version: ENCONTREY_REVIEW_VERSION,
  sourcePortal: ENCONTREY_SOURCE_PORTAL,
  destinationPortal: PARTNER_REVIEW_PORTAL,
  candidates: [candidate],
};
const authorization: EncontreyReviewAuthorization = {
  sourcePortal: ENCONTREY_SOURCE_PORTAL,
  destinationPortal: PARTNER_REVIEW_PORTAL,
  sourceAuthorized: true,
  consentPairs: [{ sourceId: candidate.sourceId, deduplicationKey: candidate.deduplicationKey }],
  revokedKeys: [],
};

describe("revisão offline com origem e finalidade vinculadas", () => {
  it("rejeita origem, destino, versão e autorização incompatíveis", () => {
    for (const invalid of [
      { ...envelope, sourcePortal: "other" },
      { ...envelope, destinationPortal: "other" },
      { ...envelope, version: 2 },
      { ...envelope, sourcePortal: undefined },
    ]) {
      expect(reviewEncontreyPartnerImport(invalid, registry, authorization)).toMatchObject({ status: "invalid" });
    }
    expect(reviewEncontreyPartnerImport(envelope, registry, { ...authorization, sourceAuthorized: false }))
      .toMatchObject({ status: "invalid" });
  });

  it("consentimento alegado pela origem sozinho não é suficiente", () => {
    for (const consentPairs of [[], [{ sourceId: "different_source", deduplicationKey: candidate.deduplicationKey }]]) {
      expect(reviewEncontreyPartnerImport(envelope, registry, { ...authorization, consentPairs }))
        .toMatchObject({ status: "review-only", counts: { "no-consent": 1, "manual-review": 0 }, geography: {} });
    }
  });

  it("mantém revisão manual, revogação e deduplicação, sem expor identificadores", () => {
    const result = reviewEncontreyPartnerImport(envelope, registry, authorization);
    expect(result).toMatchObject({ version: 3, status: "review-only", counts: { "manual-review": 1 }, geography: { "PR:curitiba": 1 } });
    expect(JSON.stringify(result)).not.toContain(candidate.sourceId);
    expect(JSON.stringify(result)).not.toContain(candidate.deduplicationKey);
    expect(reviewEncontreyPartnerImport(envelope, registry, { ...authorization, revokedKeys: [candidate.deduplicationKey] }))
      .toMatchObject({ counts: { "no-consent": 1, "manual-review": 0 }, revokedCount: 1 });
    expect(reviewEncontreyPartnerImport(envelope, registry, authorization, [candidate.deduplicationKey]))
      .toMatchObject({ counts: { duplicate: 1, "manual-review": 0 } });
  });
});
