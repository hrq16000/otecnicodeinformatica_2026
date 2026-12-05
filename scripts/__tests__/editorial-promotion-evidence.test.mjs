import { describe, expect, it } from "vitest";
import {
  articleEvidenceIssues,
  isInheritedPromotionDebt,
  readEditorialEvidence,
  repositorySourceIssues,
} from "../lib/editorial-promotion-evidence.mjs";

const url = "https://github.com/systemd/systemd/blob/v257/man/systemctl.xml";
const date = "2026-12-04";
const fixture = `
export const EDITORIAL_SOURCES: Record<string, EditorialSource> = {
  "manual": {
    url: "${url}",
    accessedAt: "${date}",
    supports: ["estado dos serviços"],
  },
};
export const ARTICLE_SOURCE_MANIFEST: Record<string, ArticleSourceManifest> = {
  "guia": {
    sources: ["manual"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "${date}",
    notes: "Consulta documentada",
  },
  "rascunho": {
    sources: ["inexistente"],
    technicalReview: "pending",
    factChecked: false,
  },
};
`;

describe("evidência de promoção", () => {
  it("reconhece revisão documentada e falha para rascunho ou fonte inexistente", () => {
    const evidence = readEditorialEvidence(fixture);
    expect(articleEvidenceIssues(evidence, "guia")).toEqual([]);
    expect(articleEvidenceIssues(evidence, "rascunho")).toContain(
      "revisão técnica não concluída",
    );
    expect(articleEvidenceIssues(evidence, "rascunho")).toContain(
      "fonte inexistente: inexistente",
    );
    expect(
      articleEvidenceIssues(evidence, "desconhecido").length,
    ).toBeGreaterThan(0);
  });
  it("aceita somente o arquivo GitHub realmente registrado com hash e data", () => {
    const evidence = readEditorialEvidence(fixture);
    const registry = [
      { id: "manual", url, blobSha: "a".repeat(40), consultedAt: date },
    ];
    expect(repositorySourceIssues(evidence, registry)).toEqual([]);
    expect(repositorySourceIssues(evidence, [])).toHaveLength(1);
    expect(
      repositorySourceIssues(evidence, [
        { ...registry[0], url: url + "?other" },
      ]).length,
    ).toBeGreaterThan(0);
  });
  it("não esconde similaridade de uma promoção nova atrás de dívida legada", () => {
    const baseline = new Set(["legado", "outro-legado"]);
    expect(isInheritedPromotionDebt(["legado", "novo"], baseline)).toBe(false);
    expect(isInheritedPromotionDebt(["novo", "legado"], baseline)).toBe(false);
    expect(isInheritedPromotionDebt(["legado", "outro-legado"], baseline)).toBe(
      true,
    );
    expect(isInheritedPromotionDebt([], baseline)).toBe(false);
  });
});
