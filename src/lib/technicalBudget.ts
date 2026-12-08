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

export type BudgetKind =
  "initial-visit" | "diagnosis" | "assembly" | "specialized" | "custom";
export type BudgetModality = "remoto" | "visita" | "coleta" | "bancada";
export type BudgetEquipment =
  | "pc"
  | "notebook"
  | "impressora"
  | "rede"
  | "impressora-3d"
  | "tv"
  | "monitor"
  | "placa"
  | "celular"
  | "surface"
  | "som"
  | "videogame"
  | "outro";
export type SupplyStatus = "not-needed" | "customer-supplied" | "needed";

export interface TechnicalBudgetInput {
  /** Exact canonical slug or ID from the existing service catalogue. */
  serviceId?: string;
  kind?: BudgetKind;
  equipment?: BudgetEquipment;
  complexity?: "simple" | "complex";
  modality?: BudgetModality;
  /** Explicitly confirmed applicability of the local commercial policy. */
  coverage?: "own-operation" | "partner";
  /** Minute of the confirmed appointment in the policy timezone. */
  localMinute?: number;
  /** Must be explicit; a missing value is not assumed to be false. */
  emergency?: boolean;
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
}

/** Monetary references in integer BRL cents; never a payable amount. */
export type PriceReference =
  | {
      kind: "starting" | "minimum" | "diagnosis" | "travel";
      amountCents: number;
    }
  | {
      kind: "initial-window" | "hourly";
      amountCents: number;
      unitMinutes: number;
    }
  | {
      kind: "hourly-range";
      minAmountCents: number;
      maxAmountCents: number;
      unitMinutes: number;
    };

export type BudgetItemKind = "labor" | "travel" | "parts" | "materials";
export interface BudgetItem {
  kind: BudgetItemKind;
  label: string;
  status:
    | "reference"
    | "manual"
    | "included"
    | "not-applicable"
    | "customer-supplied";
  reference: PriceReference | null;
  /** References are non-additive; never sum items into an approved price. */
  condition: string;
}

const REASONS = {
  service: "Identificar o serviço no catálogo existente.",
  kind: "Confirmar a finalidade do orçamento.",
  equipment: "Confirmar o equipamento e sua compatibilidade.",
  complexity: "Avaliar a complexidade e o risco técnico.",
  modality: "Confirmar a modalidade adequada ao serviço.",
  coverage:
    "Confirmar cobertura e aplicação da política comercial local; parceiros exigem avaliação própria.",
  time: "Confirmar o horário local do atendimento.",
  urgency: "Confirmar a urgência expressamente.",
  unpricedWindow: "A faixa informada não tem tarifa ordinária definida.",
  specialDay: "Não há tarifa específica aprovada para dia especial ou feriado.",
  scheduleBoundary:
    "O atendimento previsto atravessa uma mudança de faixa; confirmar a proposta sem combinar tarifas.",
  incompatible:
    "O escopo ou o estado do equipamento não confirma atendimento inicial compatível.",
  internet: "Confirmar conexão estável para o suporte remoto.",
  duration: "Confirmar o tempo técnico necessário.",
  normalContinuation:
    "Tempo acima do limite inicial exige nova proposta; não há tarifa automática de continuidade.",
  hourlyApproval:
    "Confirmar duração e valor antes da execução; não há regra automática de fracionamento de hora.",
  overnightRate: "Definir tecnicamente a tarifa dentro da faixa da madrugada.",
  diagnostic:
    "Confirmar diagnóstico, escopo do reparo e eventual abatimento; não somar mínimos automaticamente.",
  assembly:
    "Confirmar configuração, compatibilidade, montagem e escopo; a referência não é preço fechado.",
  assemblyType: "Confirmar se a montagem é convencional ou gamer.",
  specialized: "Avaliar o serviço especializado e seu escopo real.",
  custom: "Elaborar orçamento personalizado após avaliação técnica.",
  nonAttendanceSchedule:
    "Confirmar horário e urgência do serviço; não aplicar tarifas horárias de visita automaticamente.",
  travel:
    "Confirmar distância, cobertura e condições de deslocamento antes de informar adicional.",
  collection: "Confirmar disponibilidade e logística de coleta e entrega.",
  parts:
    "Identificar peças e compatibilidade; definir valores separadamente quando necessário.",
  materials:
    "Identificar materiais, consumíveis e licenças; definir valores separadamente quando necessário.",
} as const;

export type BudgetReasonCode = keyof typeof REASONS;

export interface TechnicalBudget {
  status: "reference" | "manual-assessment";
  kind: BudgetKind | null;
  serviceSlug: string | null;
  equipment: BudgetEquipment | null;
  modality: BudgetModality | null;
  complexity: "simple" | "complex" | null;
  currency: string;
  timezone: typeof commercialConfig.attendanceRates.timezone;
  /** Main service reference only; no total or payment authorization. */
  reference: PriceReference | null;
  items: BudgetItem[];
  conditions: string[];
  manualReasons: { code: BudgetReasonCode; message: string }[];
  requiresApproval: true;
}

function findService(id: string | undefined): string | null {
  if (typeof id !== "string" || !id.trim()) return null;
  const match = catalog.services.find((service) => service.id === id);
  const slug = match ? match.path.slice("/servicos/".length) : id;
  return SERVICOS_CORE_ORDER.find((entry) => entry === slug) ?? null;
}

const KINDS = [
  "initial-visit",
  "diagnosis",
  "assembly",
  "specialized",
  "custom",
] as const;
const EQUIPMENT = [
  "pc",
  "notebook",
  "impressora",
  "rede",
  "impressora-3d",
  "tv",
  "monitor",
  "placa",
  "celular",
  "surface",
  "som",
  "videogame",
  "outro",
] as const;
const MODALITIES = ["remoto", "visita", "coleta", "bancada"] as const;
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
  kind: "parts" | "materials",
  status: SupplyStatus | undefined,
  reasons: Set<BudgetReasonCode>,
): BudgetItem {
  const label =
    kind === "parts" ? "Peças e componentes" : "Materiais e licenças";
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
  collectionIncluded: boolean,
  reasons: Set<BudgetReasonCode>,
): BudgetItem {
  const base = { kind: "travel" as const, label: "Deslocamento e logística" };
  if (input.modality === "remoto" || input.modality === "bancada") {
    return {
      ...base,
      status: "not-applicable",
      reference: null,
      condition: "Sem deslocamento técnico ao endereço nesta modalidade.",
    };
  }
  if (input.modality === "coleta") {
    reasons.add("collection");
    return {
      ...base,
      status: collectionIncluded ? "included" : "manual",
      reference: null,
      condition: collectionIncluded
        ? "Coleta e entrega no mínimo de referência, sujeitas à confirmação da logística."
        : REASONS.collection,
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
      if (Number.isSafeInteger(Math.round(travel.valor * 100))) {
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
  const serviceSlug = findService(input.serviceId);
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
  if (!complexityKnown || input.complexity === "complex")
    reasons.add("complexity");
  if (!modalityKnown) reasons.add("modality");
  if (!ownOperation) reasons.add("coverage");
  if (input.specialDay === true) reasons.add("specialDay");

  const canReference =
    !!serviceSlug && equipmentKnown && modalityKnown && ownOperation;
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
      !isAssembly &&
      !isSpecialized &&
      !is3d;

    if (!compatible) reasons.add("incompatible");
    if (remote && input.stableInternet !== true) reasons.add("internet");
    if (!validLocalMinute(input.localMinute)) reasons.add("time");
    if (typeof input.emergency !== "boolean") reasons.add("urgency");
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
      if (canReference && !is3d && (bench || collection)) {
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
        collectionIncluded = input.modality === "coleta";
      }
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
    travelItem(
      input,
      kind === "initial-visit" && reference !== null,
      collectionIncluded,
      reasons,
    ),
    supplyItem("parts", input.parts, reasons),
    supplyItem("materials", input.materials, reasons),
  ];

  return {
    status: reasons.size === 0 && reference ? "reference" : "manual-assessment",
    kind,
    serviceSlug,
    equipment: isMember(EQUIPMENT, input.equipment) ? input.equipment : null,
    modality: isMember(MODALITIES, input.modality) ? input.modality : null,
    complexity:
      input.complexity === "simple" || input.complexity === "complex"
        ? input.complexity
        : null,
    currency: commercialConfig.currency,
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
