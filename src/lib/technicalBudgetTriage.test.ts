import { describe, expect, it } from "vitest";
import { EMPTY_ANSWERS, type TriageAnswers } from "./funnel/triageConfig";
import type {
  ConversationalEntry,
  EntryProvenance,
} from "./funnel/entryContract";
import { resolveTriagePresetHint } from "./funnel/routePresetHint";
import { commercialConfig } from "./config/commercial";
import {
  adaptTriageToBudget,
  estimateTriageBudget,
  type TriageBudgetRequest,
} from "./technicalBudgetTriage";
import {
  technicalBudgetSchema,
  commercialQuoteHandoffSchema,
  createCommercialQuoteHandoff,
  commercialApprovalEvidenceSchema,
  commercialChargeEvidenceSchema,
  priceReferenceSchema,
} from "./commercialQuoteContract";
import { projectTechnicalQuote } from "./commercialQuotePresentation";
import { requiresManualScopeAssessment } from "./funnel/entryExtraction";
import { parseExplicitLocality } from "./geoContext";

const confirmedOrigin = { source: "confirmed", confirmed: true } as const;
const prov = (...keys: string[]): EntryProvenance =>
  Object.fromEntries(keys.map((k) => [k, confirmedOrigin]));
const answers = (overrides: Partial<TriageAnswers> = {}): TriageAnswers => ({
  ...EMPTY_ANSWERS,
  fields: {},
  business: {},
  termsAccepted: {},
  ...overrides,
});
const normal = commercialConfig.attendanceRates.normal;
const cents = (n: number) => Math.round(n * 100);
const visit: TriageBudgetRequest = {
  answers: answers({
    customerType: "residential",
    equipment: "pc",
    symptom: "instalar-configurar",
    urgency: "72h",
    fields: {
      tipo: "desktop",
      liga: "liga-normal",
      bairro: "Água Verde, Curitiba",
    },
  }),
  provenance: prov(
    "customerType",
    "equipment",
    "symptom",
    "urgency",
    "fields.tipo",
    "fields.liga",
    "fields.bairro",
  ),
  confirmed: {
    complexity: "simple",
    risk: "ordinary",
    compatibleScopeConfirmed: true,
    stableInternet: true,
    localMinute: 600,
    emergency: false,
    plannedMinutes: 20,
    parts: "not-needed",
    materials: "not-needed",
    consumables: "not-needed",
  },
};
const handoffIds = {
  leadId: "F08E31D5-3E2A-4C51-8BEC-1E2374834301",
  revisionId: "CD6F844D-6BB5-4F68-A8A9-420CD8D27E1B",
};
const item = (q: ReturnType<typeof estimateTriageBudget>, kind: string) =>
  q.items.find((i) => i.kind === kind);
const reason = (q: ReturnType<typeof estimateTriageBudget>, code: string) =>
  q.manualReasons.some((r) => r.code === code);
function withFacts(
  updates: TriageBudgetRequest["confirmed"],
): TriageBudgetRequest {
  return { ...visit, confirmed: { ...visit.confirmed, ...updates } };
}
describe("triagem -> orçamento canônico V1 (R2)", () => {
  it("classifies real selected software scope, confirmed locality and deadline without conflating tariff", () => {
    const a = adaptTriageToBudget(visit);
    expect(a.input).toMatchObject({
      kind: "initial-visit",
      equipment: "pc",
      serviceId: "manutencao-de-computador",
      modality: "remoto",
      equipmentWorks: true,
      coverage: "own-operation",
      requestedUrgency: "72h",
      emergency: false,
    });
    expect(a.provenance.coverage).toBe("triage-confirmed");
    expect(a.provenance.emergency).toBe("confirmed");
    const q = estimateTriageBudget(visit);
    expect(q.status).toBe("reference");
    expect(q.reference).toEqual({
      kind: "initial-window",
      amountCents: cents(normal.priceValue),
      unitMinutes: 20,
    });
    expect(technicalBudgetSchema.safeParse(q).success).toBe(true);
    expect(Object.keys(q.facts)).toContain("requestedUrgency");
    expect(JSON.stringify(q)).not.toContain("Água Verde");
  });
  it("does not convert a route, preset, AI suggestion or deadline to confirmed scope/rate", () => {
    const q = {
      ...visit,
      provenance: {
        ...visit.provenance,
        "fields.bairro": { source: "route" as const, confirmed: false },
      },
      confirmed: undefined,
      context: { serviceId: "montagem-de-pc" },
      preset: resolveTriagePresetHint("/servicos/pc-gamer"),
    };
    const a = adaptTriageToBudget(q);
    expect(a.input).not.toHaveProperty("coverage");
    expect(a.input).not.toHaveProperty("emergency");
    expect(a.input).not.toHaveProperty("localMinute");
    expect(a.input.requestedUrgency).toBe("72h");
    expect(a.hints.serviceSlug).toBe("montagem-de-pc");
    expect(estimateTriageBudget(q).reference).toBeNull();
    const restored = adaptTriageToBudget({
      ...visit,
      provenance: undefined,
      confirmed: undefined,
    });
    expect(restored.input).toEqual({});
  });
  it("uses confirmed data above landing/preset and does not let stale AI answers mask confirmed DTO values", () => {
    const entry: ConversationalEntry = {
      version: 1,
      status: "local",
      technical: {
        customerType: "residential",
        equipment: "pc",
        fields: { tipo: "desktop", liga: "liga-normal" },
        business: {},
        symptom: "instalar-configurar",
      },
      localityPending: true,
      questionsAsked: 0,
      provenance: prov(
        "customerType",
        "equipment",
        "fields.tipo",
        "fields.liga",
        "symptom",
      ),
    };
    const a = adaptTriageToBudget({
      answers: answers({ equipment: "tv" }),
      provenance: { equipment: { source: "route", confirmed: false } },
      entry,
      context: { serviceId: "conserto-tv" },
    });
    expect(a.input.equipment).toBe("pc");
    expect(a.input.kind).toBe("initial-visit");
    expect(a.input.coverage).toBeUndefined();
    expect(a.hints.serviceSlug).toBe("conserto-tv");
  });
  it.each([
    [480, false, null],
    [600, false, "initial-window"],
    [1020, false, "hourly"],
    [1320, false, "hourly-range"],
    [0, false, "hourly-range"],
    [480, true, "hourly"],
    [479, false, "hourly-range"],
  ] as const)(
    "preserves time band at minute %i, emergency %s",
    (localMinute, emergency, kind) => {
      const q = estimateTriageBudget(withFacts({ localMinute, emergency }));
      expect(q.reference?.kind ?? null).toBe(kind);
      expect(technicalBudgetSchema.safeParse(q).success).toBe(true);
    },
  );
  it.each([479, 1010, 1319, 1439])(
    "does not make a fixed total when crossing a band at %i",
    (localMinute) => {
      const q = estimateTriageBudget(
        withFacts({ localMinute, plannedMinutes: 30 }),
      );
      expect(q.status).toBe("manual-assessment");
      if (localMinute !== 1439)
        expect(reason(q, "scheduleBoundary")).toBe(true);
      expect(q).not.toHaveProperty("total");
      expect(projectTechnicalQuote(q, "r1").pricing.kind).toBe(
        "assessment_required",
      );
    },
  );
  it.each([
    { localMinute: 1440 },
    { localMinute: -1 },
    { plannedMinutes: 0 },
    { plannedMinutes: NaN },
    { distanceKm: Infinity },
    { distanceKm: -0.01 },
    { serviceId: "inventado" },
    { emergency: "false" as unknown as boolean },
  ])(
    "rejects invalid confirmed facts without filling a default: %o",
    (invalid) => {
      const q = estimateTriageBudget(withFacts(invalid));
      expect(q.reference).toBeNull();
      expect(reason(q, "evidence")).toBe(true);
    },
  );
  it("does not apply local price to a national partner or ambiguous locality", () => {
    const req = {
      ...visit,
      answers: answers({
        ...visit.answers,
        fields: { ...visit.answers.fields, bairro: "São Paulo, SP" },
      }),
      confirmed: { ...visit.confirmed, coverage: "partner" as const },
    };
    expect(estimateTriageBudget(req).reference).toBeNull();
    expect(estimateTriageBudget(req).facts.coverage).toBe("partner");
    expect(
      estimateTriageBudget({ ...req, confirmed: visit.confirmed }).facts
        .coverage,
    ).toBeNull();
  });
  it.each([
    ["tv", "tela-quebrada"],
    ["pc", "tela-teclado-bateria"],
    ["celular", "tela-quebrou"],
    ["outro", "Troca complexa de display OLED"],
  ] as const)(
    "display repair on %s never becomes a R$99.99 initial visit",
    (equipment, symptom) => {
      const request: TriageBudgetRequest = {
        answers: answers({
          customerType: "residential",
          equipment,
          symptom,
          fields: {
            tipo: "notebook",
            liga: "liga-normal",
            "equip-nome": "monitor",
            bairro: "Curitiba",
          },
        }),
        provenance: prov(
          "customerType",
          "equipment",
          "symptom",
          "fields.tipo",
          "fields.liga",
          "fields.equip-nome",
          "fields.bairro",
        ),
        confirmed: { localMinute: 600, emergency: false },
        context: { serviceId: "manutencao-de-computador" },
        preset: resolveTriagePresetHint("/servicos/formatacao"),
      };
      const q = estimateTriageBudget(request);
      expect(q.kind).toBe("specialized");
      expect(q.reference).toBeNull();
      expect(q.facts.risk).toBe("delicate");
      expect(q.complexity).toBe("complex");
      expect(q.items.every((i) => i.reference === null)).toBe(true);
      expect(projectTechnicalQuote(q, "r2").pricing.kind).toBe(
        "assessment_required",
      );
      const forced = estimateTriageBudget({
        ...request,
        confirmed: {
          ...visit.confirmed,
          kind: "initial-visit",
          serviceId: "manutencao-de-computador",
          modality: "visita",
        },
      });
      expect(forced.reference).toBeNull();
      expect(reason(forced, "evidence")).toBe(true);
    },
  );
  it("differentiates an explicit bench diagnostic and separately confirmed collection logistics", () => {
    const req: TriageBudgetRequest = {
      answers: answers(),
      confirmed: {
        serviceId: "manutencao-de-notebook",
        equipment: "notebook",
        kind: "diagnosis",
        modality: "bancada",
        coverage: "own-operation",
      },
    };
    const bench = estimateTriageBudget(req);
    expect(bench.reference?.kind).toBe("diagnosis");
    const pickup = {
      ...req,
      confirmed: {
        ...req.confirmed,
        kind: "collection" as const,
        modality: "coleta" as const,
      },
    };
    expect(estimateTriageBudget(pickup).reference).toBeNull();
    const collection = estimateTriageBudget({
      ...pickup,
      confirmed: { ...pickup.confirmed, collectionScopeConfirmed: true },
    });
    expect(collection.reference).toEqual({
      kind: "minimum",
      amountCents: cents(commercialConfig.collection.minimumValue),
    });
    expect(item(collection, "logistics")?.status).toBe("included");
    expect(item(collection, "travel")?.status).toBe("not-applicable");
  });
  it.each(["conventional", "gamer"] as const)(
    "requires explicit assembly and variant %s without inventing compatibility",
    (assemblyType) => {
      const request: TriageBudgetRequest = {
        answers: answers(),
        confirmed: {
          serviceId: "montagem-de-pc",
          kind: "assembly",
          equipment: "pc",
          modality: "bancada",
          coverage: "own-operation",
          risk: "ordinary",
          complexity: "simple",
          compatibleScopeConfirmed: true,
          assemblyType,
        },
      };
      expect(estimateTriageBudget(request).reference).toEqual({
        kind: "starting",
        amountCents: cents(commercialConfig.assembly[assemblyType].priceValue),
      });
      expect(
        estimateTriageBudget({
          ...request,
          confirmed: { ...request.confirmed, assemblyType: undefined },
        }).reference,
      ).toBeNull();
    },
  );
  it.each([
    ["recorrente", "recurring_evaluation", "recurring"],
    ["rede", "one_time", "infrastructure"],
    ["pontual", "one_time", "maintenance"],
    ["dados", "one_time", "custom"],
  ] as const)(
    "maps business intent %s / engagement %s to %s",
    (intent, engagement, kind) => {
      const q = estimateTriageBudget({
        answers: answers({
          customerType: "business",
          business: {
            "biz-intent": intent,
            "biz-engagement": engagement,
            "biz-modality": "visita",
          },
        }),
        provenance: prov(
          "customerType",
          "business.biz-intent",
          "business.biz-engagement",
          "business.biz-modality",
        ),
        confirmed: { coverage: "own-operation" },
      });
      expect(q.kind).toBe(kind);
      expect(q.reference).toBeNull();
    },
  );
  it("keeps cabling a dimensioned infrastructure proposal, not a visit tariff", () => {
    const q = estimateTriageBudget({
      answers: answers({
        customerType: "residential",
        equipment: "cabeamento",
        symptom: "Dois pontos no escritório",
      }),
      provenance: prov("customerType", "equipment", "symptom"),
      confirmed: { coverage: "own-operation" },
    });
    expect(q.kind).toBe("cabling");
    expect(q.serviceSlug).toBe("cabeamento-rede");
    expect(q.modality).toBe("visita");
    expect(q.reference).toBeNull();
  });
  it("separates travel from attendance by approved distance only and leaves unspecified supplies manual", () => {
    const req: TriageBudgetRequest = {
      answers: answers(),
      confirmed: {
        ...visit.confirmed,
        serviceId: "redes-e-wifi",
        kind: "initial-visit",
        equipment: "pc",
        equipmentWorks: true,
        modality: "visita",
        coverage: "own-operation",
        standardTravelConfirmed: true,
        distanceKm: 20,
        parts: undefined,
        materials: undefined,
        consumables: undefined,
      },
    };
    const q = estimateTriageBudget(req);
    expect(q.reference?.kind).toBe("initial-window");
    expect(item(q, "travel")?.reference).toEqual({
      kind: "travel",
      amountCents: 1000,
    });
    expect(item(q, "parts")?.reference).toBeNull();
    expect(item(q, "materials")?.status).toBe("manual");
    expect(item(q, "consumables")?.status).toBe("manual");
    expect(q.status).toBe("manual-assessment");
    expect(
      estimateTriageBudget({
        ...req,
        confirmed: { ...req.confirmed, standardTravelConfirmed: undefined },
      }).items.find((i) => i.kind === "travel")?.reference,
    ).toBeNull();
  });
});

describe("F2/F5 shared versioned contracts", () => {
  it.each([600, 1020, 1320])(
    "round-trips precise reference and unit at minute %i without approved/charged amount",
    (minute) => {
      const q = estimateTriageBudget(withFacts({ localMinute: minute }));
      const h = createCommercialQuoteHandoff(q, handoffIds);
      expect(
        commercialQuoteHandoffSchema.parse(JSON.parse(JSON.stringify(h))),
      ).toEqual(h);
      expect(h).not.toHaveProperty("approvedAmountCents");
      expect(h).not.toHaveProperty("chargedAmountCents");
      const v = projectTechnicalQuote(q, "opaque-r1");
      const labor = v.items.find((i) => i.id === "labor")?.pricing;
      expect(labor?.kind).toBe("estimated");
      if (labor?.kind === "estimated") {
        expect(labor.reference).toEqual(q.reference);
        expect(labor.amountLabel).toContain(
          minute === 600 ? "/ até 20 min" : "/ hora",
        );
      }
      if (minute !== 600) expect(v.pricing.kind).toBe("assessment_required");
      expect(v.items).toHaveLength(8);
    },
  );
  it("rejects old scalar-only quote, invalid references, unexpected totals and injected identifiers", () => {
    const h = createCommercialQuoteHandoff(
      estimateTriageBudget(visit),
      handoffIds,
    );
    expect(
      commercialQuoteHandoffSchema.safeParse({
        ...h,
        reference: { kind: "initial", amountCents: 9999 },
      }).success,
    ).toBe(false);
    expect(
      commercialQuoteHandoffSchema.safeParse({
        ...h,
        approvedAmountCents: 9999,
      }).success,
    ).toBe(false);
    expect(
      commercialQuoteHandoffSchema.safeParse({ ...h, leadId: "not-uuid" })
        .success,
    ).toBe(false);
    expect(
      commercialQuoteHandoffSchema.safeParse({
        ...h,
        items: [...h.items.slice(0, -1), h.items[0]],
      }).success,
    ).toBe(false);
    expect(
      priceReferenceSchema.safeParse({ kind: "hourly", amountCents: 29900 })
        .success,
    ).toBe(false);
    expect(
      priceReferenceSchema.safeParse({
        kind: "hourly-range",
        minAmountCents: 59900,
        maxAmountCents: 49900,
        unitMinutes: 60,
      }).success,
    ).toBe(false);
    expect(
      priceReferenceSchema.safeParse({ kind: "starting", amountCents: 99.99 })
        .success,
    ).toBe(false);
    expect(commercialApprovalEvidenceSchema.safeParse(h).success).toBe(false);
    expect(commercialChargeEvidenceSchema.safeParse(h).success).toBe(false);
  });
});


describe("R15 commercial scope and shared territorial boundary", () => {
  it.each([
    "Tenho três computadores. Um não liga, outro está lento e o terceiro precisa de upgrade.",
    "O Wi-Fi da empresa caiu e ninguém consegue imprimir.",
    "Meu notebook funciona, mas preciso trocar a bateria e recuperar arquivos de um HD antigo.",
    "Meu PC gamer desliga quando estou jogando.",
    "Meu MacBook molhou e não posso perder os arquivos.",
    "Tenho dois notebooks com problemas diferentes.",
    "Equipamento com dados críticos e falha física.",
    "Dois computadores com defeitos diferentes.",
    "Notebook lento e impressora offline.",
    "Empresa com cinco estações sem acesso a arquivos.",
    "MacBook molhado com dados críticos.",
    "PC gamer com superaquecimento e falha de vídeo.",
  ])("requires human evaluation instead of one automatic reference: %s", (report) => {
    expect(requiresManualScopeAssessment(report)).toBe(true);
    const q = estimateTriageBudget({ ...visit, reportedScope: report, confirmed: { ...visit.confirmed, quantity: 1 } });
    expect(q.reference).toBeNull();
    expect(reason(q, "evidence")).toBe(true);
    expect(JSON.stringify(q)).not.toContain(report);
  });
  it("does not change an uncomplicated single-scope reference", () => {
    const report = "Meu computador liga normalmente, preciso instalar um programa.";
    expect(requiresManualScopeAssessment(report)).toBe(false);
    expect(estimateTriageBudget({ ...visit, reportedScope: report }).reference).toEqual(estimateTriageBudget(visit).reference);
  });
  it.each(["SJP", "São José dos Pinhais", "Balsa Nova, PR", "Quatro Barras, PR"])(
    "recognizes %s without assuming applicability of local prices",
    (locality) => {
      expect(parseExplicitLocality(locality).locality).toBeDefined();
      const req = { ...visit, answers: { ...visit.answers, fields: { ...visit.answers.fields, bairro: locality } } };
      expect(adaptTriageToBudget(req).input.coverage).toBeUndefined();
      expect(estimateTriageBudget(req).reference).toBeNull();
      expect(adaptTriageToBudget({ ...req, confirmed: { ...visit.confirmed, coverage: "partner" } }).input.coverage).toBe("partner");
    },
  );
  it.each(["Centro, SJP", "Afonso Pena, SJP", "Colônia Murici, SJP", "Balsa Nova, SC", "São Paulo, SP"])(
    "does not assign a local price to pending or external locality %s",
    (locality) => {
      expect(parseExplicitLocality(locality).locality).toBeUndefined();
      const req = { ...visit, answers: { ...visit.answers, fields: { ...visit.answers.fields, bairro: locality } } };
      expect(estimateTriageBudget(req).facts.coverage).toBeNull();
      expect(estimateTriageBudget(req).reference).toBeNull();
    },
  );
  it("preserves the documented seat but does not override explicit partner evidence", () => {
    expect(estimateTriageBudget(visit).facts.coverage).toBe("own-operation");
    const partner = { ...visit, confirmed: { ...visit.confirmed, coverage: "partner" as const } };
    expect(estimateTriageBudget(partner).facts.coverage).toBe("partner");
    expect(estimateTriageBudget(partner).reference).toBeNull();
  });
});
