import { describe, expect, it } from "vitest";
import { commercialConfig } from "@/lib/config/commercial";
import {
  calcularDeslocamento,
  deslocamentoConfig,
} from "@/lib/deslocamentoConfig";
import {
  REGRA_SUPORTE_REMOTO,
  REGRA_VISITA_PRESENCIAL,
  REGRA_CANCELAMENTO,
} from "@/lib/precosConfig";
import {
  estimateTechnicalBudget,
  type TechnicalBudgetInput,
  type BudgetItemKind,
  type TechnicalBudget,
} from "./technicalBudget";

const cents = (value: number) => Math.round(value * 100);
const normal = commercialConfig.attendanceRates.normal;
const emergency = commercialConfig.attendanceRates.emergency;
const overnight = commercialConfig.attendanceRates.overnight;

const visit: Readonly<TechnicalBudgetInput> = Object.freeze({
  serviceId: "redes-e-wifi",
  kind: "initial-visit",
  equipment: "pc",
  complexity: "simple",
  modality: "visita",
  coverage: "own-operation",
  localMinute: normal.startMinute,
  emergency: false,
  equipmentWorks: true,
  compatibleScopeConfirmed: true,
  stableInternet: true,
  plannedMinutes: normal.unitMinutes,
  distanceKm: deslocamentoConfig.raioLivreKm,
  standardTravelConfirmed: true,
  parts: "not-needed",
  materials: "not-needed",
  consumables: "not-needed",
  risk: "ordinary",
  collectionScopeConfirmed: true,
});

const item = (result: TechnicalBudget, kind: BudgetItemKind) =>
  result.items.find((entry) => entry.kind === kind);
const codes = (result: TechnicalBudget) =>
  result.manualReasons.map((reason) => reason.code);

describe("technical budget — reference-only contract", () => {
  it("returns deterministic, distinct items for a compatible initial visit", () => {
    const result = estimateTechnicalBudget(visit);
    expect(result).toEqual(estimateTechnicalBudget(visit));
    expect(result.status).toBe("reference");
    expect(result.reference).toEqual({
      kind: "initial-window",
      amountCents: cents(normal.priceValue),
      unitMinutes: normal.unitMinutes,
    });
    expect(result.conditions).toContain(REGRA_VISITA_PRESENCIAL);
    expect(result.items.map((entry) => entry.kind)).toEqual([
      "labor",
      "travel",
      "parts",
      "materials",
      "consumables",
      "logistics",
      "complexity",
      "risk",
    ]);
    expect(item(result, "labor")?.reference).toEqual(result.reference);
    expect(item(result, "travel")?.status).toBe("included");
    expect(item(result, "travel")?.reference).toBeNull();
    expect(result.manualReasons).toEqual([]);
    expect(result.requiresApproval).toBe(true);
    expect(result).not.toHaveProperty("total");
    expect(result.equipment).toBe("pc");
    expect(result.modality).toBe("visita");
    expect(result.complexity).toBe("simple");
    expect(result.currency).toBe(commercialConfig.currency);
    expect(result.timezone).toBe(commercialConfig.attendanceRates.timezone);
  });

  it("uses remote billing only for confirmed software-compatible sessions", () => {
    const result = estimateTechnicalBudget({
      ...visit,
      modality: "remoto",
      distanceKm: 999,
    });
    expect(result.status).toBe("reference");
    expect(result.reference?.kind).toBe("initial-window");
    expect(result.conditions).toContain(REGRA_SUPORTE_REMOTO);
    expect(result.conditions).not.toContain(REGRA_VISITA_PRESENCIAL);
    expect(item(result, "travel")?.status).toBe("not-applicable");
    expect(item(result, "travel")?.reference).toBeNull();
    const unstable = estimateTechnicalBudget({
      ...visit,
      modality: "remoto",
      stableInternet: false,
    });
    expect(unstable.reference).toBeNull();
    expect(codes(unstable)).toContain("internet");
    const damaged = estimateTechnicalBudget({
      ...visit,
      modality: "remoto",
      equipmentWorks: false,
    });
    expect(damaged.reference).toBeNull();
    expect(codes(damaged)).toContain("incompatible");
  });

  it.each([
    [normal.startMinute, false, "initial-window"],
    [normal.endMinute - 1, false, "initial-window"],
    [emergency.startMinute, false, "hourly"],
    [emergency.endMinute - 1, false, "hourly"],
    [overnight.startMinute, false, "hourly-range"],
    [overnight.endMinute - 1, false, "hourly-range"],
    [0, true, "hourly-range"],
    [overnight.startMinute, true, "hourly-range"],
    [overnight.endMinute, true, "hourly"],
    [normal.startMinute, true, "hourly"],
  ] as const)(
    "classifies confirmed minute %i, urgency %s",
    (minute, urgent, kind) => {
      const result = estimateTechnicalBudget({
        ...visit,
        localMinute: minute,
        emergency: urgent,
        plannedMinutes: 1,
      });
      expect(result.reference?.kind).toBe(kind);
      if (kind !== "initial-window") {
        expect(result.status).toBe("manual-assessment");
        expect(codes(result)).toContain("hourlyApproval");
      }
    },
  );

  it.each([overnight.endMinute, normal.startMinute - 1])(
    "does not price the undefined ordinary window at minute %i",
    (minute) => {
      const result = estimateTechnicalBudget({ ...visit, localMinute: minute });
      expect(result.reference).toBeNull();
      expect(codes(result)).toContain("unpricedWindow");
    },
  );

  it.each([undefined, -1, 1440, 600.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects unconfirmed or invalid appointment minute %s",
    (minute) => {
      const result = estimateTechnicalBudget({ ...visit, localMinute: minute });
      expect(result.reference).toBeNull();
      expect(codes(result)).toContain("time");
    },
  );

  it("does not assume urgency is ordinary or add hourly charges", () => {
    const missing = estimateTechnicalBudget({ ...visit, emergency: undefined });
    expect(missing.reference).toBeNull();
    expect(codes(missing)).toContain("urgency");
    const hourly = estimateTechnicalBudget({
      ...visit,
      localMinute: emergency.startMinute,
      plannedMinutes: 125,
    });
    expect(hourly.reference).toEqual({
      kind: "hourly",
      amountCents: cents(emergency.priceValue),
      unitMinutes: emergency.unitMinutes,
    });
    const late = estimateTechnicalBudget({
      ...visit,
      localMinute: overnight.startMinute,
      emergency: true,
    });
    expect(late.reference).toEqual({
      kind: "hourly-range",
      minAmountCents: cents(overnight.minPriceValue),
      maxAmountCents: cents(overnight.maxPriceValue),
      unitMinutes: overnight.unitMinutes,
    });
    expect(codes(late)).toContain("overnightRate");
    expect(hourly).not.toHaveProperty("total");
    expect(late).not.toHaveProperty("total");
  });

  it.each([undefined, -1, 0, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "requires evaluation for invalid technical duration %s",
    (duration) => {
      const result = estimateTechnicalBudget({
        ...visit,
        plannedMinutes: duration,
      });
      expect(result.reference).toBeNull();
      expect(codes(result)).toContain("duration");
    },
  );

  it("requires a proposal across tariff boundaries and does not assume holiday rates", () => {
    const crossing = estimateTechnicalBudget({
      ...visit,
      localMinute: normal.endMinute - 1,
      plannedMinutes: 2,
    });
    expect(crossing.reference).toBeNull();
    expect(codes(crossing)).toContain("scheduleBoundary");
    const holiday = estimateTechnicalBudget({ ...visit, specialDay: true });
    expect(holiday.reference).toBeNull();
    expect(codes(holiday)).toContain("specialDay");
    expect(
      estimateTechnicalBudget({
        ...visit,
        localMinute: normal.endMinute - 1,
        plannedMinutes: 1,
      }).reference?.kind,
    ).toBe("initial-window");
  });

  it("does not multiply the initial rate by additional blocks", () => {
    const result = estimateTechnicalBudget({
      ...visit,
      plannedMinutes: normal.unitMinutes + 1,
    });
    expect(result.reference).toBeNull();
    expect(codes(result)).toContain("normalContinuation");
  });

  it.each([
    { equipment: "tv" },
    { equipmentWorks: false },
    { compatibleScopeConfirmed: undefined },
    { complexity: "complex" },
    { complexity: undefined },
    { serviceId: "montagem-de-pc" },
    { serviceId: "conserto-impressora-3d" },
    { serviceId: "conserto-placa" },
    { serviceId: "recuperacao-de-dados" },
  ] satisfies Partial<TechnicalBudgetInput>[])(
    "does not substitute an initial visit for an incompatible or complex service: %j",
    (change) => {
      const result = estimateTechnicalBudget({ ...visit, ...change });
      expect(result.status).toBe("manual-assessment");
      expect(result.reference).toBeNull();
      expect(codes(result)).toContain("incompatible");
    },
  );

  it("loads the existing catalog ID and canonical slug, not arbitrary text", () => {
    const alias = estimateTechnicalBudget({
      ...visit,
      serviceId: "redes-roteadores",
    });
    expect(alias.serviceSlug).toBe("redes-e-wifi");
    expect(alias.reference).toEqual(estimateTechnicalBudget(visit).reference);
    for (const serviceId of [
      "",
      "display-lcd-personalizado",
      "__proto__",
      "toString",
    ]) {
      const result = estimateTechnicalBudget({ ...visit, serviceId });
      expect(result.serviceSlug).toBeNull();
      expect(result.reference).toBeNull();
      expect(codes(result)).toContain("service");
    }
  });

  it("never applies own-operation references or travel to partner/unknown coverage", () => {
    for (const coverage of ["partner", undefined] as const) {
      const result = estimateTechnicalBudget({ ...visit, coverage });
      expect(result.reference).toBeNull();
      expect(item(result, "travel")?.reference).toBeNull();
      expect(codes(result)).toContain("coverage");
    }
  });

  it("uses the existing excess-distance calculation only with confirmed applicability", () => {
    const distanceKm = deslocamentoConfig.raioLivreKm + 2.25;
    const result = estimateTechnicalBudget({ ...visit, distanceKm });
    expect(item(result, "travel")?.reference).toEqual({
      kind: "travel",
      amountCents: cents(calcularDeslocamento(distanceKm).valor),
    });
    expect(result.reference?.kind).toBe("initial-window");
    expect(result).not.toHaveProperty("total");
    const unconfirmed = estimateTechnicalBudget({
      ...visit,
      distanceKm,
      standardTravelConfirmed: undefined,
    });
    expect(item(unconfirmed, "travel")?.reference).toBeNull();
    expect(codes(unconfirmed)).toContain("travel");
  });

  it.each([
    undefined,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_VALUE,
  ])(
    "does not treat missing/invalid distance %s as a free trip",
    (distanceKm) => {
      const result = estimateTechnicalBudget({ ...visit, distanceKm });
      expect(item(result, "travel")?.status).toBe("manual");
      expect(item(result, "travel")?.reference).toBeNull();
      expect(codes(result)).toContain("travel");
    },
  );

  it("does not price or silently include parts, materials or supplied components", () => {
    const result = estimateTechnicalBudget({
      ...visit,
      parts: "customer-supplied",
      materials: "needed",
    });
    expect(result.status).toBe("manual-assessment");
    expect(item(result, "parts")?.status).toBe("customer-supplied");
    expect(item(result, "materials")?.status).toBe("manual");
    expect(item(result, "parts")?.reference).toBeNull();
    expect(item(result, "materials")?.reference).toBeNull();
    expect(codes(result)).toContain("parts");
    expect(codes(result)).toContain("materials");
    expect(
      codes(estimateTechnicalBudget({ ...visit, parts: undefined })),
    ).toContain("parts");
  });

  it("keeps standalone diagnosis independent from collection minimum", () => {
    const base: TechnicalBudgetInput = {
      ...visit,
      serviceId: "manutencao-de-notebook",
      kind: "diagnosis",
      equipment: "notebook",
      equipmentWorks: false,
      complexity: "complex",
      modality: "bancada",
    };
    const bench = estimateTechnicalBudget(base);
    expect(bench.reference).toEqual({
      kind: "diagnosis",
      amountCents: cents(commercialConfig.diagnosis.priceValue),
    });
    expect(bench.status).toBe("manual-assessment");
    const collection = estimateTechnicalBudget({ ...base, modality: "coleta" });
    expect(collection.reference).toEqual({
      kind: "minimum",
      amountCents: cents(commercialConfig.collection.minimumValue),
    });
    expect(
      collection.items.filter((entry) => entry.reference !== null),
    ).toHaveLength(1);
    expect(item(collection, "travel")?.status).toBe("not-applicable");
    expect(item(collection, "logistics")?.status).toBe("included");
    expect(collection.conditions).toContain(REGRA_CANCELAMENTO);
    expect(codes(collection)).toContain("collection");
    expect(codes(collection)).toContain("diagnostic");
  });

  it.each(["conventional", "gamer"] as const)(
    "uses the approved starting reference for %s PC assembly without hourly stacking",
    (assemblyType) => {
      const result = estimateTechnicalBudget({
        ...visit,
        serviceId: "montagem-de-pc",
        kind: "assembly",
        modality: "bancada",
        assemblyType,
        localMinute: emergency.startMinute,
        emergency: true,
      });
      expect(result.reference).toEqual({
        kind: "starting",
        amountCents: cents(commercialConfig.assembly[assemblyType].priceValue),
      });
      expect(
        result.items.filter((entry) => entry.reference !== null),
      ).toHaveLength(1);
      expect(codes(result)).toContain("assembly");
      expect(codes(result)).toContain("nonAttendanceSchedule");
      expect(result.status).toBe("manual-assessment");
    },
  );

  it("does not guess an assembly variant or apply conventional pricing to a gamer request", () => {
    const base: TechnicalBudgetInput = {
      ...visit,
      serviceId: "pc-gamer",
      kind: "assembly",
      modality: "bancada",
    };
    expect(estimateTechnicalBudget(base).reference).toBeNull();
    expect(codes(estimateTechnicalBudget(base))).toContain("assemblyType");
    expect(
      estimateTechnicalBudget({ ...base, assemblyType: "conventional" })
        .reference,
    ).toBeNull();
    expect(
      estimateTechnicalBudget({
        ...base,
        assemblyType: "gamer",
        complexity: "complex",
      }).reference,
    ).toBeNull();
  });

  it("uses the distinct 3D printer minimum, never the generic collection minimum", () => {
    const base: TechnicalBudgetInput = {
      ...visit,
      kind: "specialized",
      serviceId: "conserto-impressora-3d",
      equipment: "impressora-3d",
      modality: "coleta",
      complexity: "complex",
      parts: "needed",
      materials: "needed",
    };
    const result = estimateTechnicalBudget(base);
    expect(result.reference).toEqual({
      kind: "minimum",
      amountCents: cents(
        commercialConfig.specializedServices.printer3dMinimumValue,
      ),
    });
    expect(result.conditions).not.toContain(commercialConfig.policies.coleta);
    expect(
      result.items.filter((entry) => entry.reference !== null),
    ).toHaveLength(1);
    expect(item(result, "travel")?.status).toBe("not-applicable");
    expect(item(result, "logistics")?.status).toBe("manual");
    expect(result.status).toBe("manual-assessment");
    expect(
      estimateTechnicalBudget({ ...base, kind: "diagnosis" }).reference,
    ).toBeNull();
    expect(
      estimateTechnicalBudget({ ...base, equipment: "impressora" }).reference,
    ).toBeNull();
    expect(
      estimateTechnicalBudget({ ...base, modality: "visita" }).reference,
    ).toBeNull();
  });

  it("routes specialized/custom requests lacking approved prices to assessment", () => {
    const generic = estimateTechnicalBudget({
      ...visit,
      kind: "specialized",
      serviceId: "conserto-monitor",
      equipment: "monitor",
      complexity: "complex",
      modality: "bancada",
    });
    expect(generic.reference).toBeNull();
    expect(codes(generic)).toContain("specialized");
    const custom = estimateTechnicalBudget({
      ...visit,
      kind: "custom",
      serviceId: "display-lcd-personalizado",
      complexity: "complex",
    });
    expect(custom.reference).toBeNull();
    expect(custom.items.every((entry) => entry.reference === null)).toBe(true);
    expect(codes(custom)).toContain("custom");
    const unknown = estimateTechnicalBudget({});
    expect(unknown.status).toBe("manual-assessment");
    expect(unknown.reference).toBeNull();
    expect(unknown.requiresApproval).toBe(true);
    expect(codes(unknown)).toContain("service");
    expect(codes(unknown)).toContain("kind");
    expect(codes(unknown)).toContain("equipment");
    expect(codes(unknown)).toContain("modality");
    expect(codes(unknown)).toContain("coverage");
    expect(codes(unknown)).toContain("complexity");
  });
});
