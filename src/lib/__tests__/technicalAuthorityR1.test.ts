import { describe, expect, it } from "vitest";
import {
  validateTechnicalCase,
  getPublishableCases,
  type TechnicalCase,
} from "../technicalCases";
import { casosReais, hasCasos } from "../eeatProofs";
import { CLUSTERS_AUTORIDADE } from "../autoridadeTecnica";
import { TECHNICAL_DECISION_PROTOCOLS } from "../technicalDecisionProtocols";

// Synthetic in-memory test fixture only. Never added to TECHNICAL_CASES.
function fixture(): TechnicalCase {
  return {
    id: "qa-test-only",
    status: "approved",
    occurredAt: "2026-01-01",
    reviewedAt: "2026-01-02",
    title: "Fixture de teste automatizado",
    equipment: { category: "manutencao-de-computador" },
    location: { city: "Localidade de teste" },
    reportedSymptoms: ["fixture"],
    checksPerformed: ["teste A", "teste B"],
    confirmedDiagnosis: ["fixture"],
    proceduresPerformed: ["fixture"],
    observedResult: ["fixture"],
    limitations: ["fixture"],
    recommendations: ["fixture"],
    serviceSlug: "manutencao-de-computador",
    evidence: {
      workOrderReference: "QA-fixture",
      customerAuthorization: true,
      technicalReview: true,
      photos: ["A", "B", "C"].map((key) => ({
        src: `/qa-only-${key}.webp`,
        alt: "fixture",
        caption: "fixture",
        kind: "teste-tecnico",
        fromService: true,
        exifStripped: true,
        screenReviewed: true,
      })),
    },
    privacy: {
      customerNameRemoved: true,
      serialNumberRemoved: true,
      personalDataRemoved: true,
      screenDataReviewed: true,
    },
  };
}

describe("Autoridade técnica F4 #409", () => {
  it("retains five independent, complete decision protocols tied to existing clusters", () => {
    expect(TECHNICAL_DECISION_PROTOCOLS.map((p) => p.id)).toEqual([
      "hardware-desempenho",
      "redes-wifi",
      "dados-backup-recuperacao",
      "eletronica-especializada",
      "continuidade-empresarial",
    ]);
    for (const p of TECHNICAL_DECISION_PROTOCOLS) {
      expect(CLUSTERS_AUTORIDADE.some((c) => c.id === p.clusterId)).toBe(true);
      for (const field of [
        "symptoms",
        "hypotheses",
        "stop",
        "decision",
        "modality",
        "acceptance",
        "privacy",
        "budget",
        "authorization",
        "evidence",
      ] as const) {
        expect(p[field].length).toBeGreaterThan(80);
      }
      expect(p.investigation.length).toBeGreaterThanOrEqual(3);
      expect(p.preparation).toHaveLength(3);
      expect(new Set(p.preparation).size).toBe(3);
      for (const item of p.preparation) expect(item.length).toBeGreaterThan(80);
      expect(p.links).toHaveLength(p.id === "dados-backup-recuperacao" ? 4 : 3);
      expect(p.links.some((link) => link.to.startsWith("/servicos/"))).toBe(
        true,
      );
    }
  });

  it("grounds the new protocols in primary sources and explicit limitations", () => {
    for (const id of ["eletronica-especializada", "continuidade-empresarial"]) {
      const protocol = TECHNICAL_DECISION_PROTOCOLS.find((p) => p.id === id);
      expect(protocol).toBeDefined();
      expect(protocol?.sources?.length).toBeGreaterThanOrEqual(2);
      const urls = protocol?.sources?.map((source) => source.url) ?? [];
      expect(new Set(urls).size).toBe(urls.length);
      expect(urls.every((url) => url.startsWith("https://"))).toBe(true);
    }
    const premium = TECHNICAL_DECISION_PROTOCOLS.find(
      (p) => p.id === "eletronica-especializada",
    );
    expect(premium?.stop).toContain("não tente soldagem");
    expect(premium?.modality).toContain("não declara laboratório próprio");
    const enterprise = TECHNICAL_DECISION_PROTOCOLS.find(
      (p) => p.id === "continuidade-empresarial",
    );
    expect(enterprise?.decision).toContain(
      "condições formalmente acordadas antes da contratação",
    );
    expect(enterprise?.investigation.join(" ")).toContain("destino separado");
  });

  it("does not expose a parallel case inventory in E-E-A-T", () => {
    expect(casosReais.map((c) => c.titulo)).toEqual(
      getPublishableCases().map((c) => c.title),
    );
    expect(hasCasos()).toBe(getPublishableCases().length > 0);
  });

  it("requires an approved record with documented checks and distinct real photos", () => {
    expect(validateTechnicalCase(fixture()).ok).toBe(true);
    const cases: Array<(c: TechnicalCase) => void> = [
      (c) => {
        c.status = "draft";
      },
      (c) => {
        c.evidence.customerAuthorization = false;
      },
      (c) => {
        c.evidence.technicalReview = false;
      },
      (c) => {
        c.evidence.workOrderReference = " ";
      },
      (c) => {
        c.privacy.personalDataRemoved = false;
      },
      (c) => {
        c.evidence.photos = [];
      },
      (c) => {
        c.evidence.photos[0].fromService = false;
      },
      (c) => {
        c.evidence.photos[0].exifStripped = false;
      },
      (c) => {
        c.evidence.photos[0].screenReviewed = false;
      },
      (c) => {
        c.evidence.photos[1].src = c.evidence.photos[0].src;
      },
      (c) => {
        c.checksPerformed = ["only one"];
      },
      (c) => {
        c.limitations = [];
      },
    ];
    for (const change of cases) {
      const record = fixture();
      change(record);
      expect(validateTechnicalCase(record).ok).toBe(false);
    }
  });
});
