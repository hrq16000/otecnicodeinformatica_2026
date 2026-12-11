/**
 * Orçamento técnico R1 — referências comerciais, nunca cobrança ou promessa.
 * Pureza: mesma entrada e configuração comercial, mesmo resultado; sem relógio,
 * I/O, React, geolocalização, persistência ou inferência de contexto.
 */
import { commercialConfig, getAttendanceRate } from "@/lib/config/commercial";
import {
  REGRA_SUPORTE_REMOTO,
  REGRA_VISITA_PRESENCIAL,
  REGRA_HORARIOS_ATENDIMENTO,
  POLITICA_DESLOCAMENTO,
  REGRA_CANCELAMENTO,
} from "@/lib/precosConfig";
import {
  calcularDeslocamento,
  deslocamentoConfig,
} from "@/lib/deslocamentoConfig";
import { SERVICOS_CORE_ORDER } from "@/lib/servicosCore";
import catalog from "@/features/service-catalog/data/services-catalog.json";

import {
  BUDGET_CONTRACT_VERSION,
  BUDGET_KINDS as KINDS,
  BUDGET_EQUIPMENT as EQUIPMENT,
  BUDGET_MODALITIES as MODALITIES,
  BUDGET_REASONS as REASONS,
  MAX_REFERENCE_CENTS,
  type BudgetKind,
  type BudgetModality,
  type BudgetEquipment,
  type SupplyStatus,
  type BudgetItem,
  type BudgetReasonCode,
  type PriceReference,
  type TechnicalBudget,
} from "./commercialQuoteContract";
export type {
  BudgetKind,
  BudgetModality,
  BudgetEquipment,
  SupplyStatus,
  BudgetItem,
  BudgetItemKind,
  BudgetReasonCode,
  PriceReference,
  TechnicalBudget,
} from "./commercialQuoteContract";

export interface TechnicalBudgetInput {
  /** Exact canonical slug or ID from the existing service catalogue. */
  serviceId?: string;
  kind?: BudgetKind;
  equipment?: BudgetEquipment;
  /** Explicit device count. No multi-device tariff is approved. */
  quantity?: number;
  complexity?: "simple" | "complex";
  modality?: BudgetModality;
  /** Explicitly confirmed applicability of the local commercial policy. */
  coverage?: "own-operation" | "partner";
  /** Minute of the confirmed appointment in the policy timezone. */
  localMinute?: number;
  /** Must be explicit; a missing value is not assumed to be false. */
  emergency?: boolean;
  /** Requested deadline from triage, independent of policy emergency. */
  requestedUrgency?: "72h" | "semana" | "sem-pressa";
  /** If confirmed a holiday or special day, there is no approved special tariff. */
  specialDay?: boolean;
  equipmentWorks?: boolean;
  /** Confirmed by triage, not inferred from a service name or symptom. */
  compatibleScopeConfirmed?: boolean;
  stableInternet?: boolean;
  plannedMinutes?: number;
  assemblyType?: "conventional" | "gamer";
  /** Confirmed road distance using the existing travel methodology. */
  distanceKm?: number;
  standardTravelConfirmed?: boolean;
  parts?: SupplyStatus;
  materials?: SupplyStatus;
  consumables?: SupplyStatus;
  risk?: "ordinary" | "delicate";
  /** Explicitly confirmed purpose: bench diagnosis or collection logistics only. */
  collectionScopeConfirmed?: boolean;
  /** Conflicting or invalid evidence must never produce a monetary reference. */
  evidenceConflict?: boolean;
}

export function resolveBudgetService(id: string | undefined): string | null {
  if (typeof id !== "string" || !id.trim()) return null;
  const match = catalog.services.find((service) => service.id === id);
  const slug = match ? match.path.slice("/servicos/".length) : id;
  return (
    SERVICOS_CORE_ORDER.find((entry) => entry === slug) ??
    (slug === "cabeamento-rede" ? slug : null)
  );
}

const SPECIALIZED = [
  "conserto-tv",
  "conserto-placa",
  "conserto-monitor",
  "conserto-impressora-3d",
  "recuperacao-de-dados",
];
const ASSEMBLY = ["montagem-de-pc", "pc-gamer"];

const isMember = <T extends string>(
  values: readonly T[],
  value: unknown,
): value is T => typeof value === "string" && values.some((v) => v === value);

// The policy exposes BRL values; keep integer cents at the integration boundary.
const toCents = (value: number): number => Math.round(value * 100);

function validMinutes(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function validLocalMinute(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < 24 * 60
  );
}

function supplyItem(
  kind: "parts" | "materials" | "consumables",
  status: SupplyStatus | undefined,
  reasons: Set<BudgetReasonCode>,
): BudgetItem {
  const label =
    kind === "parts"
      ? "Peças e componentes"
      : kind === "materials"
        ? "Materiais e licenças"
        : "Consumíveis";
  if (status === "not-needed") {
    return {
      kind,
      label,
      status: "not-applicable",
      reference: null,
      condition:
        "Não previsto no escopo informado; reavaliar se houver mudança.",
    };
  }
  reasons.add(kind);
  return {
    kind,
    label,
    status: status === "customer-supplied" ? "customer-supplied" : "manual",
    reference: null,
    condition: REASONS[kind],
  };
}

function travelItem(
  input: TechnicalBudgetInput,
  canApplyVisitPolicy: boolean,
  reasons: Set<BudgetReasonCode>,
): BudgetItem {
  const base = { kind: "travel" as const, label: "Deslocamento" };
  if (
    input.modality === "remoto" ||
    input.modality === "bancada" ||
    input.modality === "coleta"
  ) {
    return {
      ...base,
      status: "not-applicable",
      reference: null,
      condition:
        input.modality === "coleta"
          ? "Transporte de retirada e entrega tratado no item de logística."
          : "Sem deslocamento técnico ao endereço nesta modalidade.",
    };
  }
  if (input.modality === "visita" && canApplyVisitPolicy) {
    const distance = input.distanceKm;
    const { raioLivreKm, valorPorKm } = deslocamentoConfig;
    if (
      input.standardTravelConfirmed === true &&
      typeof distance === "number" &&
      Number.isFinite(distance) &&
      distance >= 0 &&
      Number.isFinite(raioLivreKm) &&
      raioLivreKm >= 0 &&
      Number.isFinite(valorPorKm) &&
      valorPorKm >= 0
    ) {
      const travel = calcularDeslocamento(distance);
      if (
        Number.isSafeInteger(Math.round(travel.valor * 100)) &&
        toCents(travel.valor) <= MAX_REFERENCE_CENTS
      ) {
        return {
          ...base,
          status: travel.dentroDoRaio ? "included" : "reference",
          reference: travel.dentroDoRaio
            ? null
            : { kind: "travel", amountCents: toCents(travel.valor) },
          condition: POLITICA_DESLOCAMENTO,
        };
      }
    }
  }
  reasons.add("travel");
  return {
    ...base,
    status: "manual",
    reference: null,
    condition: REASONS.travel,
  };
}

/**
 * Return only applicable, bounded policy references. A manual result may retain
 * a valid reference for an independent, clearly identified item; never a total.
 */
export function estimateTechnicalBudget(
  input: Readonly<TechnicalBudgetInput>,
): TechnicalBudget {
  const reasons = new Set<BudgetReasonCode>();
  const conditions = [
    commercialConfig.pricingDisclaimer,
    commercialConfig.policies.preAprovacao,
    commercialConfig.policies.prazos,
    commercialConfig.policies.garantia,
  ];
  const serviceSlug = resolveBudgetService(input.serviceId);
  const kind = isMember(KINDS, input.kind) ? input.kind : null;
  const equipmentKnown =
    isMember(EQUIPMENT, input.equipment) && input.equipment !== "outro";
  const modalityKnown = isMember(MODALITIES, input.modality);
  const ownOperation = input.coverage === "own-operation";
  const complexityKnown =
    input.complexity === "simple" || input.complexity === "complex";
  const isAssembly = serviceSlug !== null && ASSEMBLY.includes(serviceSlug);
  const isSpecialized =
    serviceSlug !== null && SPECIALIZED.includes(serviceSlug);
  const is3d =
    serviceSlug === "conserto-impressora-3d" ||
    input.equipment === "impressora-3d";

  if (!serviceSlug) reasons.add("service");
  if (!kind) reasons.add("kind");
  if (!equipmentKnown) reasons.add("equipment");
  const singleDevice = input.quantity === undefined || input.quantity === 1;
  if (!singleDevice) reasons.add("equipment");
  if (!complexityKnown || input.complexity === "complex")
    reasons.add("complexity");
  if (!modalityKnown) reasons.add("modality");
  if (!ownOperation) reasons.add("coverage");
  if (input.specialDay === true) reasons.add("specialDay");
  if (input.risk !== "ordinary") reasons.add("risk");
  if (input.evidenceConflict) reasons.add("evidence");

  // Exact equipment requirements for dedicated services. Other catalog services
  // can span multiple devices; compatibility still needs explicit confirmation.
  const specificEquipment: Record<string, BudgetEquipment> = {
    "conserto-tv": "tv",
    "conserto-monitor": "monitor",
    "conserto-placa": "placa",
    "conserto-impressora-3d": "impressora-3d",
    "montagem-de-pc": "pc",
    "pc-gamer": "pc",
    "manutencao-de-notebook": "notebook",
    "cabeamento-rede": "rede",
  };
  const requiresEquipment = serviceSlug
    ? specificEquipment[serviceSlug]
    : undefined;
  const serviceEquipmentAgrees =
    !requiresEquipment ||
    requiresEquipment === input.equipment ||
    (serviceSlug === "conserto-placa" &&
      (input.equipment === "pc" || input.equipment === "notebook"));
  if (!serviceEquipmentAgrees) reasons.add("incompatible");
  const canReference =
    !!serviceSlug &&
    equipmentKnown &&
    singleDevice &&
    modalityKnown &&
    ownOperation &&
    !input.evidenceConflict &&
    serviceEquipmentAgrees;
  let reference: PriceReference | null = null;
  let laborLabel = "Mão de obra técnica";
  let laborCondition = "Escopo e valor sujeitos à avaliação técnica.";
  let collectionIncluded = false;

  if (kind === "initial-visit") {
    const remote = input.modality === "remoto";
    laborLabel = remote ? "Suporte remoto inicial" : "Visita técnica inicial";
    const compatibleEquipment =
      input.equipment === "pc" ||
      input.equipment === "notebook" ||
      (!remote &&
        (input.equipment === "rede" || input.equipment === "impressora"));
    const compatible =
      (remote || input.modality === "visita") &&
      compatibleEquipment &&
      input.equipmentWorks === true &&
      input.compatibleScopeConfirmed === true &&
      input.complexity === "simple" &&
      input.risk === "ordinary" &&
      serviceSlug !== "cabeamento-rede" &&
      serviceSlug !== "manutencao-preventiva-empresas" &&
      serviceSlug !== "backup-para-empresas" &&
      !isAssembly &&
      !isSpecialized &&
      !is3d;

    if (!compatible) reasons.add("incompatible");
    if (remote && input.stableInternet !== true) reasons.add("internet");
    if (!validLocalMinute(input.localMinute)) reasons.add("time");
    if (typeof input.emergency !== "boolean") reasons.add("urgency");
    if (!validLocalMinute(input.localMinute)) reasons.add("time");
    if (!validMinutes(input.plannedMinutes)) reasons.add("duration");

    const rate =
      validLocalMinute(input.localMinute) &&
      typeof input.emergency === "boolean"
        ? getAttendanceRate(input.localMinute, input.emergency)
        : null;
    if (
      !rate &&
      validLocalMinute(input.localMinute) &&
      typeof input.emergency === "boolean"
    )
      reasons.add("unpricedWindow");

    const crossesBoundary =
      rate !== null &&
      validLocalMinute(input.localMinute) &&
      validMinutes(input.plannedMinutes) &&
      input.plannedMinutes >
        (rate.endMinute - input.localMinute + 24 * 60) % (24 * 60);
    if (crossesBoundary) reasons.add("scheduleBoundary");

    if (
      canReference &&
      compatible &&
      (!remote || input.stableInternet === true) &&
      input.specialDay !== true &&
      rate
    ) {
      if (rate.id === "normal") {
        if (
          validMinutes(input.plannedMinutes) &&
          input.plannedMinutes <= rate.unitMinutes &&
          !crossesBoundary
        ) {
          reference = {
            kind: "initial-window",
            amountCents: toCents(rate.priceValue),
            unitMinutes: rate.unitMinutes,
          };
          laborCondition = remote
            ? REGRA_SUPORTE_REMOTO
            : REGRA_VISITA_PRESENCIAL;
          conditions.push(laborCondition);
        } else if (
          validMinutes(input.plannedMinutes) &&
          input.plannedMinutes > rate.unitMinutes
        ) {
          reasons.add("normalContinuation");
        }
      } else {
        laborCondition = REGRA_HORARIOS_ATENDIMENTO;
        conditions.push(laborCondition);
        reasons.add("hourlyApproval");
        reference =
          rate.id === "emergency"
            ? {
                kind: "hourly",
                amountCents: toCents(rate.priceValue),
                unitMinutes: rate.unitMinutes,
              }
            : {
                kind: "hourly-range",
                minAmountCents: toCents(rate.minPriceValue),
                maxAmountCents: toCents(rate.maxPriceValue),
                unitMinutes: rate.unitMinutes,
              };
        if (rate.id === "overnight") reasons.add("overnightRate");
      }
    }
    if (reference && input.modality === "visita")
      conditions.push(POLITICA_DESLOCAMENTO);
  } else {
    // No approved mapping from schedule to assembly, diagnosis or specialized
    // charges. An hourly visit rate is never added to these references.
    if (typeof input.emergency !== "boolean") reasons.add("urgency");
    if (
      input.emergency === true ||
      (input.localMinute !== undefined &&
        (!validLocalMinute(input.localMinute) ||
          getAttendanceRate(input.localMinute, false)?.id !== "normal"))
    ) {
      reasons.add("nonAttendanceSchedule");
    }

    if (kind === "diagnosis") {
      laborLabel = "Diagnóstico técnico";
      reasons.add("diagnostic");
      laborCondition = REASONS.diagnostic;
      const bench = input.modality === "bancada";
      const collection = input.modality === "coleta";
      // The specialized 3D minimum is never replaced by a generic diagnosis.
      if (is3d) reasons.add("specialized");
      if (!bench && !collection) reasons.add("modality");
      if (
        canReference &&
        !is3d &&
        (bench || (collection && input.collectionScopeConfirmed === true))
      ) {
        reference = collection
          ? {
              kind: "minimum",
              amountCents: toCents(commercialConfig.collection.minimumValue),
            }
          : {
              kind: "diagnosis",
              amountCents: toCents(commercialConfig.diagnosis.priceValue),
            };
        collectionIncluded = collection;
        if (collection) {
          laborLabel = "Diagnóstico com coleta e entrega";
          laborCondition = commercialConfig.policies.coleta;
          conditions.push(commercialConfig.policies.coleta);
        }
      }
    } else if (kind === "assembly") {
      laborLabel = "Montagem de PC";
      reasons.add("assembly");
      laborCondition = REASONS.assembly;
      const type = input.assemblyType;
      if (type !== "conventional" && type !== "gamer")
        reasons.add("assemblyType");
      if (
        !isAssembly ||
        input.equipment !== "pc" ||
        (serviceSlug === "pc-gamer" && type !== "gamer") ||
        input.compatibleScopeConfirmed !== true
      )
        reasons.add("incompatible");
      if (input.modality !== "bancada" && input.modality !== "visita")
        reasons.add("modality");
      if (
        canReference &&
        isAssembly &&
        input.equipment === "pc" &&
        (serviceSlug !== "pc-gamer" || type === "gamer") &&
        (input.modality === "bancada" || input.modality === "visita") &&
        input.complexity === "simple" &&
        input.risk === "ordinary" &&
        input.compatibleScopeConfirmed === true &&
        (type === "conventional" || type === "gamer")
      ) {
        reference = {
          kind: "starting",
          amountCents: toCents(commercialConfig.assembly[type].priceValue),
        };
      }
    } else if (kind === "specialized") {
      laborLabel = "Serviço especializado";
      reasons.add("specialized");
      laborCondition = REASONS.specialized;
      if (
        canReference &&
        serviceSlug === "conserto-impressora-3d" &&
        input.equipment === "impressora-3d" &&
        (input.modality === "bancada" || input.modality === "coleta")
      ) {
        reference = {
          kind: "minimum",
          amountCents: toCents(
            commercialConfig.specializedServices.printer3dMinimumValue,
          ),
        };
        laborCondition =
          "Mínimo próprio de bancada de impressora 3D: diagnóstico, calibração e ciclos de teste; peças e materiais são avaliados à parte.";
        // The 3D minimum does not establish a collection/transport tariff.
        collectionIncluded = false;
      }
    } else if (kind === "collection") {
      laborLabel = "Coleta e entrega — avaliação técnica";
      reasons.add("collection");
      laborCondition = commercialConfig.policies.coleta;
      if (
        canReference &&
        !is3d &&
        input.modality === "coleta" &&
        input.collectionScopeConfirmed === true
      ) {
        reference = {
          kind: "minimum",
          amountCents: toCents(commercialConfig.collection.minimumValue),
        };
        collectionIncluded = true;
        conditions.push(commercialConfig.policies.coleta);
      }
    } else if (
      kind === "maintenance" ||
      kind === "infrastructure" ||
      kind === "cabling" ||
      kind === "recurring"
    ) {
      const labels = {
        maintenance: "Manutenção técnica",
        infrastructure: "Infraestrutura",
        cabling: "Cabeamento",
        recurring: "Suporte empresarial recorrente",
      };
      laborLabel = labels[kind];
      reasons.add(kind);
      laborCondition = REASONS[kind];
    } else {
      reasons.add("custom");
    }

    if (input.modality === "coleta" && collectionIncluded)
      conditions.push(REGRA_CANCELAMENTO);
  }

  const items: BudgetItem[] = [
    {
      kind: "labor",
      label: laborLabel,
      status: reference ? "reference" : "manual",
      reference,
      condition: laborCondition,
    },
    travelItem(input, kind === "initial-visit" && reference !== null, reasons),
    supplyItem("parts", input.parts, reasons),
    supplyItem("materials", input.materials, reasons),
    supplyItem("consumables", input.consumables, reasons),
    {
      kind: "logistics",
      label: "Logística de coleta e entrega",
      status:
        input.modality === "coleta"
          ? collectionIncluded
            ? "included"
            : "manual"
          : modalityKnown
            ? "not-applicable"
            : "manual",
      reference: null,
      condition: collectionIncluded
        ? "Coleta e entrega no mínimo de referência, sujeitas à confirmação logística."
        : input.modality === "coleta" || !modalityKnown
          ? REASONS.collection
          : "Sem coleta no escopo informado.",
    },
    {
      kind: "complexity",
      label: "Complexidade técnica",
      status: input.complexity === "simple" ? "not-applicable" : "manual",
      reference: null,
      condition:
        input.complexity === "simple"
          ? "Nenhum adicional de complexidade definido."
          : REASONS.complexity,
    },
    {
      kind: "risk",
      label: "Risco técnico",
      status: input.risk === "ordinary" ? "not-applicable" : "manual",
      reference: null,
      condition:
        input.risk === "ordinary"
          ? "Nenhum adicional de risco definido."
          : REASONS.risk,
    },
  ];

  if (input.modality === "coleta" || !modalityKnown) reasons.add("collection");
  return {
    version: BUDGET_CONTRACT_VERSION,
    status: reasons.size === 0 && reference ? "reference" : "manual-assessment",
    kind,
    serviceSlug,
    equipment: isMember(EQUIPMENT, input.equipment) ? input.equipment : null,
    modality: isMember(MODALITIES, input.modality) ? input.modality : null,
    complexity:
      input.complexity === "simple" || input.complexity === "complex"
        ? input.complexity
        : null,
    facts: {
      requestedUrgency: isMember(
        ["72h", "semana", "sem-pressa"],
        input.requestedUrgency,
      )
        ? input.requestedUrgency
        : null,
      coverage: isMember(["own-operation", "partner"], input.coverage)
        ? input.coverage
        : null,
      localMinute: validLocalMinute(input.localMinute)
        ? input.localMinute
        : null,
      emergency: typeof input.emergency === "boolean" ? input.emergency : null,
      plannedMinutes: validMinutes(input.plannedMinutes)
        ? input.plannedMinutes
        : null,
      risk: isMember(["ordinary", "delicate"], input.risk) ? input.risk : null,
      assemblyType: isMember(["conventional", "gamer"], input.assemblyType)
        ? input.assemblyType
        : null,
    },
    currency: "BRL",
    timezone: commercialConfig.attendanceRates.timezone,
    reference,
    items,
    conditions: [...new Set(conditions)],
    manualReasons: [...reasons].map((code) => ({
      code,
      message: REASONS[code],
    })),
    requiresApproval: true,
  };
}
