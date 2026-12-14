/** Pure bridge: observations are not confirmations, and hints never set prices. */
import {
  EMPTY_ANSWERS,
  URGENCY_OPTIONS,
  getEquipment,
  getBusinessModalityValues,
  BUSINESS_INTENT_OPTIONS,
  BUSINESS_ENGAGEMENT_OPTIONS,
  type TriageAnswers,
} from "./funnel/triageConfig";
import { determineServiceRoute } from "./funnel/triageMachine";
import type {
  ConversationalEntry,
  EntryProvenance,
} from "./funnel/entryContract";
import type { TriagePreset } from "./funnel/routePresetHint";
import { parseExplicitLocality, validateEntryLocality } from "./geoContext";
import { AREA_ATENDIMENTO } from "./politicaComercial";
import { requiresManualScopeAssessment } from "./funnel/entryExtraction";
import type { EntryLocality } from "./funnel/entryContract";
import {
  BUDGET_EQUIPMENT,
  BUDGET_KINDS,
  BUDGET_MODALITIES,
  type BudgetEquipment,
  type BudgetKind,
  type BudgetModality,
} from "./commercialQuoteContract";
import {
  estimateTechnicalBudget,
  resolveBudgetService,
  type TechnicalBudgetInput,
} from "./technicalBudget";

type ConfirmedFacts = Omit<TechnicalBudgetInput, "evidenceConflict">;
type FactKey = keyof ConfirmedFacts;
type FactSource =
  "confirmed" | "triage-confirmed" | "triage-explicit" | "triage-derived";
export interface TriageBudgetRequest {
  answers: Readonly<TriageAnswers>;
  /** If absent, restored/preset answers are not assumed confirmed. */
  provenance?: EntryProvenance;
  entry?: ConversationalEntry;
  /** Structured facts explicitly confirmed for this revision; no AI or route values here. */
  confirmed?: Readonly<ConfirmedFacts>;
  /** Interactive quotes require explicit single-device confirmation. */
  requireQuantityConfirmation?: boolean;
  /** Private report for the safety gate; never serialized into the quote. */
  reportedScope?: string;
  /** Only a suggestion: never confirms scope, coverage, time or urgency. */
  context?: { serviceId?: string };
  preset?: TriagePreset | null;
}
export interface TriageBudgetAdaptation {
  input: TechnicalBudgetInput;
  provenance: Partial<Record<FactKey, FactSource>>;
  hints: {
    serviceSlug: string | null;
    equipment: BudgetEquipment | null;
    source: "context" | "preset" | null;
  };
}
const member = <T extends string>(a: readonly T[], v: unknown): v is T =>
  typeof v === "string" && a.some((x) => x === v);
const bool = (v: unknown) => typeof v === "boolean";
const positiveInt = (v: unknown) =>
  typeof v === "number" && Number.isSafeInteger(v) && v > 0;
const supply = (v: unknown) =>
  member(["not-needed", "customer-supplied", "needed"], v);
const validators: Record<FactKey, (v: unknown) => boolean> = {
  serviceId: (v) => typeof v === "string" && resolveBudgetService(v) !== null,
  kind: (v) => member(BUDGET_KINDS, v),
  equipment: (v) => member(BUDGET_EQUIPMENT, v),
  quantity: positiveInt,
  modality: (v) => member(BUDGET_MODALITIES, v),
  complexity: (v) => member(["simple", "complex"], v),
  coverage: (v) => member(["own-operation", "partner"], v),
  localMinute: (v) =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 1440,
  emergency: bool,
  requestedUrgency: (v) => member(["72h", "semana", "sem-pressa"], v),
  specialDay: bool,
  equipmentWorks: bool,
  compatibleScopeConfirmed: bool,
  stableInternet: bool,
  plannedMinutes: positiveInt,
  assemblyType: (v) => member(["conventional", "gamer"], v),
  distanceKm: (v) => typeof v === "number" && Number.isFinite(v) && v >= 0,
  standardTravelConfirmed: bool,
  collectionScopeConfirmed: bool,
  parts: supply,
  materials: supply,
  consumables: supply,
  risk: (v) => member(["ordinary", "delicate"], v),
};
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const namedEquipment = (
  value: string | undefined,
): BudgetEquipment | undefined => {
  switch (value && normalize(value)) {
    case "monitor":
      return "monitor";
    case "impressora":
      return "impressora";
    case "impressora 3d":
      return "impressora-3d";
    case "roteador":
    case "modem":
      return "rede";
  }
};
function equipmentFor(
  eq: TriageAnswers["equipment"],
  type?: string,
  name?: string,
): BudgetEquipment | undefined {
  if (eq === "pc")
    return type === "notebook"
      ? "notebook"
      : type === "desktop" || type === "all-in-one"
        ? "pc"
        : undefined;
  if (eq === "cabeamento" || eq === "rede") return "rede";
  if (eq === "outro") return namedEquipment(name);
  return member(BUDGET_EQUIPMENT, eq) ? eq : undefined;
}
function maintenanceService(equipment?: BudgetEquipment): string | undefined {
  return equipment === "notebook"
    ? "manutencao-de-notebook"
    : equipment === "pc"
      ? "manutencao-de-computador"
      : undefined;
}
const specializedEquipment: Partial<Record<BudgetEquipment, string>> = {
  tv: "conserto-tv",
  monitor: "conserto-monitor",
  "impressora-3d": "conserto-impressora-3d",
  placa: "conserto-placa",
};
const hintEquipment = (preset?: TriagePreset | null) =>
  preset?.equipment === "pc"
    ? "pc"
    : equipmentFor(preset?.equipment ?? null, undefined, preset?.namedDevice);

/**
 * Precedence per fact: explicit confirmed input > confirmed answer > explicit
 * validated triage evidence > contextual hint > preset. Hints are separate,
 * never populate input. A conflicting safety-critical fact blocks references.
 */
export function adaptTriageToBudget(
  request: TriageBudgetRequest,
): TriageBudgetAdaptation {
  const { answers, entry, confirmed = {} } = request;
  const input: TechnicalBudgetInput = {};
  const provenance: TriageBudgetAdaptation["provenance"] = {};
  const invalid = new Set<FactKey>();
  let conflict = requiresManualScopeAssessment(request.reportedScope ?? "");
  function set<K extends FactKey>(
    key: K,
    value: ConfirmedFacts[K],
    source: FactSource = "triage-derived",
  ) {
    if (
      value === undefined ||
      invalid.has(key) ||
      provenance[key] === "confirmed"
    )
      return;
    if (!validators[key](value)) {
      conflict = true;
      return;
    }
    Object.assign(input, { [key]: value });
    provenance[key] = source;
  }
  for (const k of Object.keys(validators) as FactKey[]) {
    const value = confirmed[k];
    if (value === undefined) continue;
    if (!validators[k](value)) {
      invalid.add(k);
      conflict = true;
      continue;
    }
    Object.assign(input, {
      [k]: k === "serviceId" ? resolveBudgetService(value as string) : value,
    });
    provenance[k] = "confirmed";
  }
  const origin = (
    key: string,
    value: unknown,
    entryValue?: unknown,
  ): FactSource | undefined => {
    if (value === undefined || value === null || value === "") return;
    const o =
      request.provenance?.[key] ??
      (value === entryValue ? entry?.provenance[key] : undefined);
    if (o?.source === "confirmed" && o.confirmed === true)
      return "triage-confirmed";
    if (o?.source === "explicit") return "triage-explicit";
  };
  const a: TriageAnswers = {
    ...EMPTY_ANSWERS,
    fields: {},
    business: {},
    termsAccepted: {},
  };
  const choose = (
    key: string,
    value: string | null | undefined,
    entryValue: string | undefined,
    allowed: (v: string) => boolean,
  ) => {
    const rank = (source: FactSource | undefined) =>
      source === "triage-confirmed" ? 2 : source === "triage-explicit" ? 1 : 0;
    const selectedSource = origin(key, value, entryValue);
    const e = entry?.provenance[key];
    const entrySource =
      e?.source === "confirmed" && e.confirmed === true
        ? "triage-confirmed"
        : e?.source === "explicit"
          ? "triage-explicit"
          : undefined;
    const selected =
      value && selectedSource && allowed(value)
        ? { value, source: selectedSource }
        : undefined;
    const incoming =
      entryValue && entrySource && allowed(entryValue)
        ? { value: entryValue, source: entrySource as FactSource }
        : undefined;
    if (value && selectedSource && !allowed(value)) conflict = true;
    if (entryValue && entrySource && !allowed(entryValue) && !selected)
      conflict = true;
    if (
      selected &&
      incoming &&
      selected.value !== incoming.value &&
      rank(selected.source) === 2 &&
      rank(incoming.source) === 2
    )
      conflict = true;
    return rank(selected?.source) >= rank(incoming?.source)
      ? selected
      : incoming;
  };
  const customer = choose(
    "customerType",
    answers.customerType,
    entry?.technical.customerType,
    (v) => v === "residential" || v === "business",
  );
  if (customer)
    a.customerType = customer.value as TriageAnswers["customerType"];
  const eq = choose(
    "equipment",
    answers.equipment,
    entry?.technical.equipment,
    (v) => !!getEquipment(v as TriageAnswers["equipment"]),
  );
  if (eq) a.equipment = eq.value as TriageAnswers["equipment"];
  const config = getEquipment(a.equipment);
  for (const field of config?.identityFields ?? []) {
    // No name/address/model/free prose in the commercial contract. Named-device allowlist only.
    if (!["tipo", "liga", "equip-nome"].includes(field.id)) continue;
    const selected = choose(
      "fields." + field.id,
      answers.fields[field.id],
      entry?.technical.fields[field.id],
      (v) =>
        field.id === "equip-nome"
          ? !!namedEquipment(v)
          : !!field.options?.some((o) => o.value === v),
    );
    if (selected) a.fields[field.id] = selected.value;
  }
  const inferredEquipment = equipmentFor(
    a.equipment,
    a.fields.tipo,
    a.fields["equip-nome"],
  );
  if (
    inferredEquipment &&
    input.equipment &&
    input.equipment !== inferredEquipment
  )
    conflict = true;
  set("equipment", inferredEquipment, eq?.source);
  const symptom = choose(
    "symptom",
    answers.symptom,
    entry?.technical.symptom,
    (v) =>
      !!config?.symptomField.options?.some((o) => o.value === v) ||
      (config?.symptomField.type === "textarea" &&
        v.trim().length >= (config.symptomField.minLength ?? 1)),
  );
  if (symptom) a.symptom = symptom.value;
  const working =
    a.equipment === "pc" && a.fields.liga
      ? a.fields.liga === "liga-normal"
        ? true
        : ["liga-nao-inicia", "liga-desliga", "nao-liga"].includes(
              a.fields.liga,
            )
          ? false
          : undefined
      : undefined;
  if (
    working !== undefined &&
    input.equipmentWorks !== undefined &&
    input.equipmentWorks !== working
  )
    conflict = true;
  set(
    "equipmentWorks",
    symptom?.value === "montagem-de-pc" ? undefined : working,
    origin("fields.liga", a.fields.liga, entry?.technical.fields.liga),
  );

  let inferredKind: BudgetKind | undefined;
  let inferredService: string | undefined;
  let delicate = false;
  if (a.customerType === "business") {
    for (const [key, options] of [
      ["biz-intent", BUSINESS_INTENT_OPTIONS],
      ["biz-engagement", BUSINESS_ENGAGEMENT_OPTIONS],
    ] as const) {
      const selected = choose(
        "business." + key,
        answers.business[key],
        entry?.technical.business[key],
        (v) => options.some((o) => o.value === v),
      );
      if (selected) a.business[key] = selected.value;
    }
    const intent = a.business["biz-intent"];
    const engagement = a.business["biz-engagement"];
    const modality = choose(
      "business.biz-modality",
      answers.business["biz-modality"],
      entry?.technical.business["biz-modality"],
      (v) =>
        !!intent &&
        !!engagement &&
        getBusinessModalityValues(intent, engagement).some(
          (o) => o.value === v,
        ),
    );
    if (modality) a.business["biz-modality"] = modality.value;
    if (intent || engagement) inferredService = "suporte-tecnico-empresarial";
    if (intent === "recorrente" || engagement === "recurring_evaluation")
      inferredKind = "recurring";
    else if (intent === "rede") {
      inferredKind = "infrastructure";
      inferredService = "redes-e-wifi";
      set("equipment", "rede");
    } else if (intent === "dados") {
      inferredKind = "custom";
      delicate = true;
    } else if (intent === "pontual" || intent === "remoto")
      inferredKind = "maintenance";
    else if (intent) inferredKind = "custom";
  } else if (a.customerType === "residential" && a.equipment) {
    if (a.equipment === "rede") {
      inferredService = "redes-e-wifi";
      inferredKind = "infrastructure";
    } else if (a.equipment === "cabeamento") {
      inferredService = "cabeamento-rede";
      inferredKind = "cabling";
    } else if (a.equipment === "pc" && symptom) {
      inferredService = maintenanceService(input.equipment);
      switch (symptom.value) {
        case "recuperar-arquivos":
          inferredService = "recuperacao-de-dados";
          inferredKind = "specialized";
          delicate = true;
          break;
        case "tela-teclado-bateria":
          inferredKind = "specialized";
          delicate = true;
          break;
        case "nao-liga-placa":
          inferredKind = "specialized";
          delicate = true;
          break;
        case "instalar-configurar":
          inferredKind = "initial-visit";
          break;
        case "rede-wifi":
          inferredService = "redes-e-wifi";
          inferredKind = "maintenance";
          break;
        case "montagem-de-pc":
          inferredService = "montagem-de-pc";
          inferredKind = "assembly";
          break;
        case "upgrade-componente":
        case "impressora-periferico":
        case "virus-lentidao":
        case "windows-sistema":
        case "trocar-componente":
          inferredKind = "maintenance";
          break;
        default:
          inferredKind = "custom";
      }
      if (working === false && inferredKind === "initial-visit")
        inferredKind = "specialized";
    } else if (input.equipment && specializedEquipment[input.equipment]) {
      inferredService = specializedEquipment[input.equipment];
      inferredKind = "specialized";
      delicate = true;
    } else if (a.equipment !== "pc") {
      inferredKind = "specialized";
      delicate = true;
    }
  }

  // An explicit catalogue service is accepted only through validated provenance.
  // Inferred purpose is deliberately conservative: PC component replacement is not assembly.
  const entryService = entry?.technical.category;
  const entryServiceOrigin = origin("category", entryService, entryService);
  const candidate =
    entryServiceOrigin && entryService
      ? resolveBudgetService(entryService)
      : null;
  if (candidate && !input.serviceId)
    set("serviceId", candidate, entryServiceOrigin);
  else set("serviceId", inferredService);
  // Confirmed service selections may refine a broad maintenance symptom, but cannot override an identified delicate procedure.
  const selectedService = input.serviceId;
  // A current dedicated service cannot be reclassified as an initial visit by a lower-level hint.
  if (selectedService === "cabeamento-rede") inferredKind = "cabling";
  if (
    selectedService === "manutencao-preventiva-empresas" &&
    inferredKind !== "recurring"
  )
    inferredKind = "maintenance";
  if (
    selectedService === "backup-para-empresas" &&
    inferredKind !== "recurring"
  )
    inferredKind = "infrastructure";
  if (selectedService === "montagem-de-pc" || selectedService === "pc-gamer") {
    if (
      inferredKind === "specialized" ||
      inferredKind === "cabling" ||
      inferredKind === "recurring"
    )
      conflict = true;
    else inferredKind = "assembly";
  }
  if (
    selectedService &&
    [
      "conserto-tv",
      "conserto-placa",
      "conserto-monitor",
      "conserto-impressora-3d",
      "recuperacao-de-dados",
    ].includes(selectedService)
  ) {
    delicate = true;
    if (input.kind !== "diagnosis" && input.kind !== "collection")
      inferredKind = "specialized";
  }
  // A confirmed visit or assembly may never override a safety-critical triage classification.
  if (
    input.kind === "initial-visit" &&
    (delicate ||
      inferredKind === "cabling" ||
      inferredKind === "recurring" ||
      inferredKind === "infrastructure" ||
      inferredKind === "assembly")
  )
    conflict = true;
  if (
    input.kind === "assembly" &&
    (delicate ||
      inferredKind === "recurring" ||
      inferredKind === "cabling" ||
      inferredKind === "infrastructure")
  )
    conflict = true;
  if (
    inferredService &&
    selectedService !== inferredService &&
    (inferredKind === "cabling" ||
      inferredKind === "recurring" ||
      specializedEquipment[input.equipment ?? "outro"])
  )
    conflict = true;
  if (delicate) {
    if (
      input.risk === "ordinary" ||
      input.complexity === "simple" ||
      input.compatibleScopeConfirmed === true
    )
      conflict = true;
    set("risk", "delicate");
    set("complexity", "complex");
  }
  set("kind", inferredKind);
  const routeKnown =
    a.customerType === "business"
      ? !!a.business["biz-modality"]
      : a.customerType === "residential" &&
        !!a.equipment &&
        (a.equipment === "cabeamento" ||
          a.equipment !== "pc" ||
          (!!symptom && working !== undefined));
  if (routeKnown) {
    const route = determineServiceRoute(a);
    if (route !== "orientacao") {
      // Bench and collection are different, but compatible refinements of the collection route.
      if (
        input.modality &&
        route !== input.modality &&
        !(route === "coleta" && input.modality === "bancada")
      )
        conflict = true;
      set("modality", route as BudgetModality);
    }
  }
  // City confirmation is not availability, distance or national partner eligibility.
  const locality =
    origin("fields.bairro", answers.fields.bairro, undefined) ===
    "triage-confirmed"
      ? parseExplicitLocality(answers.fields.bairro).locality
      : undefined;
  const entryLocality =
    entry &&
    !entry.localityPending &&
    entry.provenance["locality.city"]?.source === "confirmed" &&
    entry.provenance["locality.city"]?.confirmed
      ? validateEntryLocality(entry.locality)
      : undefined;
  if (locality && entryLocality && locality.ibge !== entryLocality.ibge)
    conflict = true;
  // Only the documented operating seat can supply the local policy by
  // geography alone. Other recognized municipalities require operational
  // confirmation; a geographic match never overrides a confirmed partner.
  if (input.coverage === undefined && isOwnOperationPolicySeat(locality ?? entryLocality)) {
    set("coverage", "own-operation", "triage-confirmed");
  }
  const urgency = choose(
    "urgency",
    answers.urgency,
    entry?.technical.urgency,
    (v) => URGENCY_OPTIONS.some((o) => o.value === v),
  );
  if (urgency && member(["72h", "semana", "sem-pressa"], urgency.value))
    set("requestedUrgency", urgency.value, urgency.source);
  // A requested deadline (72h/week/no rush) is not the emergency tariff or an appointment.
  // Duration, scope compatibility, travel confirmation, risk, schedule and supplies have no
  // equivalent confirmed triage fields. They come ONLY from structured confirmed facts.
  if (request.requireQuantityConfirmation && input.quantity !== 1) conflict = true;
  if (conflict) input.evidenceConflict = true;
  const contextSlug = resolveBudgetService(request.context?.serviceId);
  return {
    input,
    provenance,
    hints: {
      serviceSlug: contextSlug,
      equipment: hintEquipment(request.preset) ?? null,
      source: contextSlug ? "context" : request.preset ? "preset" : null,
    },
  };
}

/** Geographic identity of the documented seat, not an availability promise. */
export function isOwnOperationPolicySeat(locality: EntryLocality | undefined): boolean {
  return locality?.city === AREA_ATENDIMENTO.sede;
}

export function estimateTriageBudget(request: TriageBudgetRequest) {
  return estimateTechnicalBudget(adaptTriageToBudget(request).input);
}
