import type { DiagnosticoIa } from "@/lib/diagnosticoIa.functions";
import { SERVICOS_IA } from "@/lib/diagnosticoCatalog";
import { resolveEntry, reconcileConfirmedCorrection, NAMED_OTHER_DEVICES, type FlatExtraction } from "./entryExtraction";
import { sanitizeChatTranscript } from "./entryPrivacy";
import { parseExplicitLocality, parsePrivateAddress, validateEntryLocality } from "../geoContext";
import type { ConversationalEntry, EntryOrigin, EntryPrivateAddress, EntryProvenance } from "./entryContract";
import type { TriagePreset } from "@/lib/triagePreset";
import {
  EQUIPMENTS, URGENCY_OPTIONS, EMPTY_ANSWERS, getEquipment, type Field, type TriageAnswers,
} from "./triageConfig";
import {
  getDetailsFields, getIdentityFields, getSteps, normalizeAnswers,
  resetForEquipment, resetForSymptom, resetForCustomerType, resetBusinessDependents, getBusinessNeedFields, getBusinessContextFields, getBusinessModalityFields, determineServiceRoute, validateStep, getEventField,
} from "./triageMachine";

export const CHAT_LOCATION = "home_diagnostico_ia";
export const CHAT_SESSION_KEY = "wa-funnel:chat-intent:v1";
export const CHAT_RESULT_KEY = "triage_data";
const LEGACY_CHAT_RESULT_KEY = "wa-funnel:chat-result:v1";
const TTL = 30 * 60 * 1000;

/** Chat extraction is untrusted input, never a quote or consent. */
export interface ChatExtraction {
  customerType?: unknown;
  equipment?: unknown;
  symptom?: unknown;
  fields?: Record<string, unknown>;
  urgency?: unknown;
  description?: unknown;
  diagnosis?: unknown;
  category?: unknown;
  estimatedUrgency?: unknown;
  entrada?: ConversationalEntry;
  // Only the browser adapter populates this; never persisted or sent to the IA.
  privateAddress?: EntryPrivateAddress;
}

export type Suggestions = Pick<TriagePreset, "equipment" | "symptom"> & Record<string, string | undefined>;
export type SuggestionOrigins = EntryProvenance;
type MergeOptions = {
  routePreset?: TriagePreset | null;
  /** Only values known to have been suggested, not user-entered. Never infer
   * provenance from equality with a route or from restored legacy answers. */
  suggested?: Suggestions;
  provenance?: EntryProvenance;
  /** Only when the current interaction supplies a new explicit correction. */
  allowExplicitCorrection?: boolean;
};

const bounded = (value: unknown, max = 1200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
const allowed = (field: Field, value: unknown): string => {
  const v = field.options ? bounded(value) : sanitizeChatTranscript(value);
  if (!v || v.length < (field.minLength ?? 1)) return "";
  if (field.type === "multi") {
    const values = [...new Set(v.split(",").map((s) => s.trim()))];
    return values.every((s) => field.options?.some((o) => o.value === s)) ? values.join(",") : "";
  }
  if (field.options) return field.options.some((o) => o.value === v) ? v : "";
  return field.type === "text" || field.type === "textarea" ? v : "";
};

const validEquipment = (value: unknown) => EQUIPMENTS.find((eq) => eq.id === value);

/** Only catalog values can appear as symptom dimensions (never free text). */
export function catalogSymptom(answers: TriageAnswers): string | undefined {
  const eq = getEquipment(answers.equipment);
  if (eq?.symptomField.type === "textarea") return answers.symptom ? "outro" : undefined;
  return eq?.symptomField.options?.find((o) => o.value === answers.symptom)?.value;
}

const priority: Record<EntryOrigin["source"], number> = {
  confirmed: 5, explicit: 4, ai: 3, route: 2, default: 1, derived: 1,
};
const validCategory = (value: unknown): value is keyof typeof SERVICOS_IA =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(SERVICOS_IA, value);

/** Adapter for both the legacy flat handoff and the v1 dossier. Deterministic
 * evidence wins; old callers need not know about the new property. */
function enrichChat(extraction: ChatExtraction, transcript?: string): ChatExtraction {
  const raw = bounded(transcript || extraction.description, 7200);
  const dto = extraction.entrada?.version === 1 ? extraction.entrada : undefined;
  const t = dto?.technical;
  const model: FlatExtraction = {
    equipment: bounded(t ? t.equipment : extraction.equipment, 80),
    symptom: bounded(t ? t.symptom : extraction.symptom, 80),
    liga: bounded(t ? t.fields?.liga : extraction.fields?.liga, 80),
    tipo: bounded(t ? t.fields?.tipo : extraction.fields?.tipo, 80),
    urgencia: bounded(t ? t.estimatedUrgency : extraction.estimatedUrgency, 20),
    servicoSlug: validCategory(t ? t.category : extraction.category) ? String(t ? t.category : extraction.category) : undefined,
    businessIntent: bounded(t?.business?.["biz-intent"], 80),
    businessEngagement: bounded(t?.business?.["biz-engagement"], 80),
  };
  // A v1 dossier is the handoff boundary (including edits/cleared fields).
  // Do not re-extract its original relato: that would undo corrections made
  // in the consumer. Revalidate all structured selections against the catalog.
  const selected: FlatExtraction = {};
  if (dto && t) {
    if (t.customerType === "business" || t.customerType === "residential") selected.customerType = t.customerType;
    if (URGENCY_OPTIONS.some(o => o.value === t.urgency)) selected.urgency = t.urgency;
  }
  const entry = resolveEntry(dto && t ? "" : raw, selected, model, dto?.status ?? "local", dto?.questionsAsked ?? 0);
  if (!t) {
    if (!entry.technical.customerType && (extraction.customerType === "business" || extraction.customerType === "residential")) {
      entry.technical.customerType = extraction.customerType;
      if (extraction.customerType === "business") {
        entry.technical = { customerType: "business", fields: {}, business: {}, urgency: entry.technical.urgency, estimatedUrgency: entry.technical.estimatedUrgency };
        for (const key of Object.keys(entry.provenance)) if (["equipment", "symptom", "category", "problem", "purpose", "modality", "functioning"].includes(key) || key.startsWith("fields.")) delete entry.provenance[key];
      }
      entry.provenance.customerType = { source: "ai", confirmed: false };
    }
    if (!entry.technical.urgency && URGENCY_OPTIONS.some(o => o.value === extraction.urgency)) {
      entry.technical.urgency = extraction.urgency as typeof entry.technical.urgency;
      entry.provenance.urgency = { source: "ai", confirmed: false };
    }
  }
  if (dto && t) {
    const validOrigins = ["confirmed", "explicit", "ai", "route", "default", "derived"];
    if (entry.technical.customerType === "business" && t.customerType === "business") {
      const businessAnswers = { ...EMPTY_ANSWERS, customerType: "business" as const, business: entry.technical.business };
      for (const field of [...getBusinessContextFields(businessAnswers), ...getBusinessModalityFields(businessAnswers)]) {
        if (!field.options || (field.id === "biz-modality" && (!entry.technical.business["biz-intent"] || !entry.technical.business["biz-engagement"]))) continue;
        const origin = dto.provenance?.[`business.${field.id}`];
        const value = allowed(field, t.business?.[field.id]);
        if (value && origin && ["explicit", "confirmed"].includes(origin.source)) {
          entry.technical.business[field.id] = value;
          if (field.id === "biz-modality") entry.technical.modality = value as typeof entry.technical.modality;
        }
      }
    }
    // Restore provenance only for validated, matching values. Derived fields
    // (problem/purpose/route) are recomputed, not copied from the consumer.
    const dtoValues: Record<string, unknown> = {
      equipment: t.equipment, symptom: t.symptom, customerType: t.customerType,
      urgency: t.urgency, estimatedUrgency: t.estimatedUrgency, category: t.category,
      ...Object.fromEntries(Object.entries(t.fields ?? {}).map(([key, value]) => [`fields.${key}`, value])),
      ...Object.fromEntries(Object.entries(t.business ?? {}).map(([key, value]) => [`business.${key}`, value])),
    };
    const actual: Record<string, unknown> = {
      equipment: entry.technical.equipment, symptom: entry.technical.symptom, customerType: entry.technical.customerType,
      urgency: entry.technical.urgency, estimatedUrgency: entry.technical.estimatedUrgency, category: entry.technical.category,
      ...Object.fromEntries(Object.entries(entry.technical.fields).map(([key, value]) => [`fields.${key}`, value])),
      ...Object.fromEntries(Object.entries(entry.technical.business).map(([key, value]) => [`business.${key}`, value])),
    };
    for (const [key, value] of Object.entries(actual)) {
      const origin = dto.provenance?.[key];
      if (value !== undefined && value === dtoValues[key] && origin && validOrigins.includes(origin.source)) {
        entry.provenance[key] = { source: origin.source, confirmed: origin.source === "confirmed" && origin.confirmed === true };
      } else if (value !== undefined && entry.provenance[key]?.source === "confirmed") {
        entry.provenance[key] = { source: "explicit", confirmed: false };
      }
    }
    if (entry.technical.purpose) entry.provenance.purpose = entry.provenance[entry.technical.customerType === "business" ? "business.biz-intent" : "symptom"];
    if (entry.technical.functioning) entry.provenance.functioning = entry.provenance["fields.liga"];
    const validatedLocality = validateEntryLocality(dto.locality);
    const localityOrigin = dto.provenance?.["locality.city"];
    entry.localityPending = dto.localityPending === true ||
      Boolean(dto.locality && (!validatedLocality || !localityOrigin || !["explicit", "confirmed", "derived"].includes(localityOrigin.source)));
    if (validatedLocality && !entry.localityPending && localityOrigin) {
      entry.locality = validatedLocality;
      for (const key of ["city", "uf", "ibge", "neighborhood"] as const) {
        if (!validatedLocality[key]) continue;
        const origin = dto.provenance?.[`locality.${key}`] ?? localityOrigin;
        entry.provenance[`locality.${key}`] = {
          source: origin.source === "confirmed" && origin.confirmed ? "confirmed" : origin.source === "derived" ? "derived" : key === "city" || key === "neighborhood" ? "explicit" : "derived",
          confirmed: origin.source === "confirmed" && origin.confirmed === true,
        };
      }
    }
  }
  // Existing browser adapters may pass explicit choices; catalog checks are
  // repeated by applyChatExtraction. Never accept a locality/name from fields.
  const tech = entry.technical;
  const chosen = getEquipment(tech.equipment ?? null);
  const knownFields = chosen ? [...chosen.identityFields, ...chosen.contextFields] : [];
  const inputFields: Record<string, unknown> = {};
  for (const field of knownFields) {
    if (!field.options) continue;
    const value = allowed(field, tech.fields[field.id] ?? (t ? (t.equipment === tech.equipment ? t.fields?.[field.id] : undefined) : !extraction.equipment || extraction.equipment === tech.equipment ? extraction.fields?.[field.id] : undefined));
    if (value) inputFields[field.id] = value;
  }
  for (const field of ["__event"] as const) {
    const eventValue = tech.fields[field] ?? (t ? t.equipment === tech.equipment && t.symptom === tech.symptom ? t.fields?.[field] : undefined : !extraction.symptom || extraction.symptom === tech.symptom ? extraction.fields?.[field] : undefined);
    if (typeof eventValue === "string" && getEventField({ ...EMPTY_ANSWERS, equipment: tech.equipment ?? null, symptom: tech.symptom ?? null, fields: tech.fields })?.options?.some(o => o.value === eventValue)) {
      inputFields[field] = eventValue;
      if (t && dto?.provenance?.["fields.__event"]?.confirmed) entry.provenance["fields.__event"] = { source: "confirmed", confirmed: true };
    }
  }
  if (tech.equipment === "outro" && t?.equipment === "outro") {
    const named = t.fields["equip-nome"];
    const origin = dto?.provenance?.["fields.equip-nome"];
    if (NAMED_OTHER_DEVICES.some(device => device === named) &&
        origin && ["explicit", "confirmed"].includes(origin.source)) {
      inputFields["equip-nome"] = named;
      entry.provenance["fields.equip-nome"] = origin;
    }
  }
  if (entry.locality) inputFields.bairro = entry.locality.label;
  delete inputFields.nome;
  const safeTranscript = sanitizeChatTranscript(raw, 7200);
  const description = safeTranscript.length > 1200
    ? safeTranscript.slice(0, 680) + "\n…\n" + safeTranscript.slice(-510)
    : safeTranscript;
  const reportedLocation = parseExplicitLocality(raw);
  const addressMatches = !reportedLocation.localityPending && (!reportedLocation.locality || reportedLocation.locality.label === entry.locality?.label);
  return {
    customerType: t ? tech.customerType : tech.customerType ?? extraction.customerType,
    equipment: tech.equipment,
    symptom: tech.symptom,
    fields: inputFields,
    urgency: t ? tech.urgency : tech.urgency ?? extraction.urgency,
    description,
    diagnosis: validCategory(tech.category ?? extraction.category) ? SERVICOS_IA[(tech.category ?? extraction.category) as keyof typeof SERVICOS_IA]
      : sanitizeChatTranscript(extraction.diagnosis, 200),
    category: validCategory(tech.category ?? (!t ? extraction.category : undefined)) ? tech.category ?? extraction.category : undefined,
    estimatedUrgency: t ? tech.estimatedUrgency : tech.estimatedUrgency ?? extraction.estimatedUrgency,
    entrada: { ...entry, technical: { ...tech,
      fields: Object.fromEntries(Object.entries(inputFields).filter(([key, value]) => key !== "bairro" && typeof value === "string")) as Record<string, string>,
      customerType: tech.customerType,
      business: Object.fromEntries(Object.entries(tech.business).filter(([key,value]) =>
        [...getBusinessNeedFields(EMPTY_ANSWERS), ...getBusinessContextFields({ ...EMPTY_ANSWERS, business: tech.business }), ...getBusinessModalityFields({ ...EMPTY_ANSWERS, business: tech.business })].some(f => f.id === key && f.options && allowed(f,value)))),
    } },
    privateAddress: entry.locality && !entry.localityPending && addressMatches && (tech.modality === "visita" || tech.modality === "coleta") ? parsePrivateAddress(raw, tech.modality) ?? extraction.privateAddress : undefined,
  };
}

function answerValues(a: TriageAnswers): Record<string, string> {
  return {
    ...(a.customerType ? { customerType: a.customerType } : {}),
    ...(a.equipment ? { equipment: a.equipment } : {}),
    ...(a.symptom ? { symptom: a.symptom } : {}),
    ...(a.urgency ? { urgency: a.urgency } : {}),
    ...Object.fromEntries(Object.entries(a.fields).map(([k,v]) => [`fields.${k}`, v])),
    ...Object.fromEntries(Object.entries(a.business).map(([k,v]) => [`business.${k}`, v])),
  };
}

/** Canonical bridge. Existing answers without explicit suggestion metadata
 * are treated as confirmed, not inferred from equality with a preset. */
export function applyChatExtraction(
  answers: TriageAnswers, extraction: ChatExtraction, options: MergeOptions = {},
): { answers: TriageAnswers; triagePreset: TriagePreset; suggested: Suggestions; provenance: EntryProvenance } {
  const input = enrichChat(extraction);
  let next = normalizeAnswers(answers);
  const provenance: EntryProvenance = {};
  const suggested: Suggestions = {};
  const before = answerValues(next);
  for (const [key, value] of Object.entries(before)) {
    const old = options.provenance?.[key];
    const isSuggested = options.suggested?.[key] === value;
    provenance[key] = isSuggested
      ? old ?? { source: "route", confirmed: false }
      : { source: "confirmed", confirmed: true };
  }
  const source = (key: string, fallback: EntryOrigin["source"] = "ai"): EntryOrigin =>
    input.entrada?.provenance?.[key] ?? { source: fallback, confirmed: false };
  const priorKnown: FlatExtraction = {
    equipment: next.equipment ?? undefined, symptom: next.symptom ?? undefined,
    liga: next.fields.liga, tipo: next.fields.tipo, customerType: next.customerType ?? undefined,
    urgency: next.urgency ?? undefined, businessIntent: next.business["biz-intent"],
    businessEngagement: next.business["biz-engagement"],
  };
  const reconciled = options.allowExplicitCorrection
    ? reconcileConfirmedCorrection(bounded(input.description), priorKnown) : priorKnown;
  const correctionKeys: Record<string, keyof FlatExtraction> = {
    equipment: "equipment", symptom: "symptom", "fields.liga": "liga", "fields.tipo": "tipo",
    customerType: "customerType", urgency: "urgency", "business.biz-intent": "businessIntent",
    "business.biz-engagement": "businessEngagement",
  };
  const canWrite = (key: string, incoming: EntryOrigin) => {
    const previous = provenance[key];
    const corrected = correctionKeys[key];
    // Only evidence in a new explicit correction can supersede confirmed
    // answers; ordinary reports, model output and route presets cannot.
    if (corrected && priorKnown[corrected] && !reconciled[corrected] &&
        (incoming.source === "explicit" || incoming.confirmed)) return true;
    return !previous || (!previous.confirmed && priority[incoming.source] >= priority[previous.source]);
  };
  const mark = (key: string, origin: EntryOrigin) => { provenance[key] = origin; };
  const customer = input.customerType;
  if ((customer === "business" || customer === "residential") && canWrite("customerType", source("customerType"))) {
    // Initial PF classification should not drop valid pre-filled device fields.
    if (next.customerType !== customer) next = !next.customerType && customer === "residential"
      ? { ...next, customerType: customer } : { ...resetForCustomerType(next, customer), finalNotes: next.finalNotes };
    mark("customerType", source("customerType"));
  }
  const chatEq = validEquipment(input.equipment);
  // A validated v1 dossier has already considered route context; absence can be deliberate.
  const routeEq = extraction.entrada?.version === 1 ? undefined : validEquipment(options.routePreset?.equipment);
  if (next.customerType !== "business") {
    const incomingEq = chatEq ?? routeEq;
    const eqOrigin = chatEq ? source("equipment") : { source: "route", confirmed: false } as const;
    if (incomingEq && canWrite("equipment", eqOrigin)) {
      if (next.equipment !== incomingEq.id) {
        next = { ...resetForEquipment(next, incomingEq.id), finalNotes: next.finalNotes };
        for (const key of Object.keys(provenance)) if (key === "symptom" || (key.startsWith("fields.") && !["fields.nome","fields.bairro"].includes(key))) delete provenance[key];
      }
      mark("equipment", eqOrigin);
    }
    const chosen = getEquipment(next.equipment);
    if (chosen) {
      const compatible = !input.equipment || chatEq?.id === chosen.id;
      const chatSymptom = compatible ? allowed(chosen.symptomField, chosen.symptomField.type === "textarea" ? input.description : input.symptom) : "";
      const routeSymptom = routeEq?.id === chosen.id ? allowed(chosen.symptomField, options.routePreset?.symptom) : "";
      const symptom = chatSymptom || routeSymptom;
      const symOrigin = chatSymptom ? source("symptom") : { source: "route", confirmed: false } as const;
      if (!allowed(chosen.symptomField, next.symptom)) { next = { ...next, symptom: null }; delete provenance.symptom; }
      if (symptom && canWrite("symptom", symOrigin)) {
        if (symptom !== next.symptom) {
          const oldFields = next.fields;
          next = resetForSymptom(next, symptom);
          for (const key of Object.keys(oldFields)) if (!(key in next.fields)) delete provenance[`fields.${key}`];
        }
        mark("symptom", symOrigin);
      }
      if (compatible) {
        for (const field of [...getIdentityFields(next), ...(!input.symptom || chatSymptom === next.symptom ? getDetailsFields(next) : [])]) {
          // Only the closed device-name vocabulary above may populate a text field.
          if ((!field.options && !(chosen.id === "outro" && field.id === "equip-nome")) || ["symptom", "bairro", "nome"].includes(field.id)) continue;
          const reported = allowed(field, input.fields?.[field.id]);
          const routeName = !reported && chosen.id === "outro" && routeEq?.id === "outro" && field.id === "equip-nome" &&
            options.routePreset?.namedDevice ? allowed(field, options.routePreset.namedDevice) : "";
          const routeType = !reported && chosen.id === "pc" && routeEq?.id === "pc" && field.id === "tipo"
            ? allowed(field, options.routePreset?.tipo) : "";
          const routeValue = routeName || routeType;
          const value = reported || routeValue;
          const key = `fields.${field.id}`;
          const origin = routeValue ? { source: "route" as const, confirmed: false } : source(key);
          if (value && canWrite(key, origin)) {
            next = { ...next, fields: { ...next.fields, [field.id]: value } };
            mark(key, origin);
          }
        }
      }
    }
  } else {
    const business = input.entrada?.technical.business ?? {};
    for (const field of [...getBusinessNeedFields(next), ...getBusinessContextFields(next)]) {
      if (!field.options || !field.id.startsWith("biz-")) continue;
      const reported = allowed(field, business[field.id]);
      const hinted = !reported ? allowed(field, field.id === "biz-intent" ? options.routePreset?.businessIntent :
        field.id === "biz-impact" ? options.routePreset?.businessImpact : undefined) : "";
      const value = reported || hinted;
      const key = `business.${field.id}`;
      const origin = hinted ? { source: "route" as const, confirmed: false } : source(key);
      if (value && canWrite(key, origin)) {
        next = resetBusinessDependents({ ...next, business: { ...next.business, [field.id]: value } });
        mark(key, origin);
      }
    }
    // A redacted description is private and useful for the already-required PJ field.
    if (!next.business["biz-descricao"] && bounded(input.description).length >= 10) {
      next = { ...next, business: { ...next.business, "biz-descricao": bounded(input.description) } };
      mark("business.biz-descricao", source("business.biz-descricao", "explicit"));
    }
    const explicitModality = business["biz-modality"];
    const selected = explicitModality || (next.business["biz-intent"] === "remoto" && input.entrada?.technical.modality === "remoto" ? "remoto" : undefined);
    const modalityOrigin = explicitModality ? source("business.biz-modality") : source("modality");
    const field = getBusinessModalityFields(next).find(f => f.id === "biz-modality");
    if (selected && field && allowed(field, selected) && canWrite("business.biz-modality", modalityOrigin)) {
      next = { ...next, business: { ...next.business, "biz-modality": selected } };
      mark("business.biz-modality", modalityOrigin);
    }
  }
  if (URGENCY_OPTIONS.some(o => o.value === input.urgency) && canWrite("urgency", source("urgency"))) {
    next = { ...next, urgency: input.urgency as string };
    mark("urgency", source("urgency"));
  }

  const description = bounded(input.description);
  const diagnosis = bounded(input.diagnosis, 200);
  const estimatedUrgency = bounded(input.estimatedUrgency, 20);
  const severity = ({ baixa: "baixa", media: "média", alta: "alta" } as Record<string,string>)[estimatedUrgency];
  const notes = [
    "🛠️ *Solicitação via Triagem IA - Site*",
    description && !(next.equipment === "outro" && next.symptom === description) && next.business["biz-descricao"] !== description ? `• *Sintoma relatado:* ${description}` : "",
    diagnosis ? `• Serviço sugerido (preliminar): ${diagnosis}` : "",
    severity ? `• Nível de urgência estimado (IA): ${severity}` : "",
    "Gostaria de confirmar a avaliação e agendar o atendimento.",
  ].filter(Boolean).join("\n");
  if (description || diagnosis) {
    // Replace only our generated block; manually written notes and the
    // full newest relato stay intact. Never append repeated AI reports.
    const manual = next.finalNotes.replace(/🛠️ \*Solicitação via Triagem IA - Site\*[\s\S]*?Gostaria de confirmar (?:o diagnóstico|a avaliação) e agendar o atendimento\./g, "").trim();
    next = { ...next, finalNotes: [manual, notes].filter(Boolean).join("\n\n") };
  }
  // A new diagnosis never constitutes an acceptance.
  next = { ...next, termsAccepted: {} };
  const values = answerValues(next);
  for (const key of Object.keys(provenance)) if (!(key in values)) delete provenance[key];
  for (const [key, value] of Object.entries(values)) {
    provenance[key] ??= { source: "confirmed", confirmed: true };
    if (!provenance[key]?.confirmed && !["fields.nome","fields.private-address","business.biz-descricao"].includes(key)) {
      suggested[key] = value;
    }
  }
  return { answers: next, triagePreset: { equipment: next.equipment ?? undefined, symptom: catalogSymptom(next), source: "chat_ia" }, suggested, provenance };
}

/** LocalidadeInput adapter, separate from technical/AI extraction. */
export function applyEntryLocation(answers: TriageAnswers, extraction: ChatExtraction, options: MergeOptions = {}): TriageAnswers {
  const entry = enrichChat(extraction);
  const location = validateEntryLocality(entry.entrada?.locality);
  if (!location || entry.entrada?.localityPending) return answers;
  const oldLocation = answers.fields.bairro;
  const changed = Boolean(oldLocation && oldLocation !== location.label);
  const previous = options.provenance?.["fields.bairro"];
  const incoming: EntryOrigin = entry.entrada?.provenance?.["locality.city"] ?? { source: "explicit", confirmed: false };
  if (changed && (!previous || previous.confirmed || options.suggested?.["fields.bairro"] !== oldLocation || priority[incoming.source] < priority[previous.source])) return answers;
  const fields: Record<string, string> = { ...answers.fields, bairro: location.label };
  // An earlier address is not evidence for the newly selected region.
  if (changed) delete fields["private-address"];
  const address = entry.privateAddress;
  const route = determineServiceRoute(answers);
  if (entry.entrada?.technical.modality && !fields["private-address"] && address && (route === "visita" || route === "coleta") &&
    /^(?:rua|avenida|travessa|alameda|rodovia)\s+[\p{L} .'-]{2,80}$/iu.test(address.street) &&
    /^\d{1,6}[a-z]?$/i.test(address.number)) {
    fields["private-address"] = `${address.street}, ${address.number}${address.complement && /^[\p{L}\d ./-]{1,40}$/u.test(address.complement) ? ` · ${address.complement}` : ""}${address.postalCode && /^\d{5}-?\d{3}$/.test(address.postalCode) ? ` · CEP ${address.postalCode}` : ""}`;
  }
  return { ...answers, fields };
}

/** Index understood by the canonical dialog, not a second step machine. */
export function firstMissingStep(answers: TriageAnswers, modalityAcknowledged = false): number {
  const steps = getSteps(answers);
  const missing = steps.findIndex((name, index) => ((name === "modality" || name === "business-modality") && !modalityAcknowledged) || !validateStep(index, answers).ok);
  return missing < 0 ? steps.length - 1 : missing;
}

const SERVICE_SYMPTOM: Partial<Record<DiagnosticoIa["servico"], string>> = {
  "computador-lento": "virus-lentidao",
  "computador-nao-liga": "nao-liga-placa",
  "conserto-placa": "nao-liga-placa",
  formatacao: "windows-sistema",
  "upgrade-ssd-ram": "trocar-componente",
  "remocao-de-virus": "virus-lentidao",
  "recuperacao-de-dados": "recuperar-arquivos",
  "montagem-de-pc": "montagem-de-pc",
  "conserto-monitor": "tela-teclado-bateria",
};

/** Adapter for the current single-message diagnostic. AI service is a
 * suggestion; power state/type are derived only from unambiguous text.
 * Never translate AI severity into the visitor's scheduling preference. */
export function extractDiagnosticChat(result: DiagnosticoIa, description: string): ChatExtraction {
  const normalized = description.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const notebook = /\b(notebook|laptop)\b/.test(normalized);
  const desktop = /\b(desktop)\b/.test(normalized);
  const pc = notebook || desktop || /\b(computador|pc)\b/.test(normalized);
  const fields: Record<string, string> = {};
  if (notebook && !desktop) fields.tipo = "notebook";
  if (desktop && !notebook) fields.tipo = "desktop";
  // Avoid guesses for intermittent failures, screen-only failures,
  // boot problems, or contradictory power descriptions.
  if (pc && /\b(?:notebook|laptop|computador|pc|desktop)\s+nao\s+liga\b/.test(normalized)
    && !/\b(?:as vezes|tela|monitor|windows|sistema|mas liga|volta a ligar|ligou)\b/.test(normalized)) {
    fields.liga = "nao-liga";
  }
  return {
    equipment: pc ? "pc" : undefined,
    symptom: pc ? SERVICE_SYMPTOM[result.servico] : undefined,
    fields,
    description,
    diagnosis: result.nome,
    category: result.servico,
    estimatedUrgency: result.urgencia,
  };
}

type ChatIntent = { path: string; location: string; savedAt: number; extraction: ChatExtraction };
let pending: ChatIntent | null = null;

export type CompletedChatResult = {
  version: 1;
  path: string;
  savedAt: number;
  description: string;
  diagnosis: string;
  category: string;
  extraction: ChatExtraction;
  diagnostic?: DiagnosticoIa;
};

// The live result survives remount; no raw transcript, exact locality, private
// address, arbitrary diagnostic prose or name is serialized to storage.
let completed: CompletedChatResult | null = null;
let storageMarker = false;
const RESULT_MARKER = JSON.stringify({ version: 1, state: "memory-only" });

function clearLegacyStorage() {
  try {
    for (const key of [CHAT_SESSION_KEY, LEGACY_CHAT_RESULT_KEY]) window.sessionStorage.removeItem(key);
    if (window.sessionStorage.getItem(CHAT_RESULT_KEY) !== RESULT_MARKER) window.sessionStorage.removeItem(CHAT_RESULT_KEY);
  } catch { /* storage unavailable */ }
}

export function saveChatResult(
  extraction: ChatExtraction, transcriptResumido: string, diagnostic?: DiagnosticoIa,
): CompletedChatResult | null {
  if (typeof window === "undefined") return null;
  clearLegacyStorage();
  const data = enrichChat(extraction, transcriptResumido);
  completed = {
    version: 1, path: window.location.pathname, savedAt: Date.now(),
    description: bounded(data.description), diagnosis: bounded(data.diagnosis, 200),
    category: bounded(data.category, 100), extraction: data,
    diagnostic: diagnostic && validCategory(diagnostic.servico) &&
      diagnostic.href === `/servicos/${diagnostic.servico}` &&
      ["remoto","domicilio","coleta"].includes(diagnostic.modalidade) && ["baixa","media","alta"].includes(diagnostic.urgencia) ? {
      servico: diagnostic.servico, href: diagnostic.href,
      nome: SERVICOS_IA[diagnostic.servico], motivo: sanitizeChatTranscript(diagnostic.motivo),
      verificacaoSegura: sanitizeChatTranscript(diagnostic.verificacaoSegura),
      modalidade: diagnostic.modalidade, urgencia: diagnostic.urgencia,
    } : undefined,
  };
  storageMarker = false;
  try {
    window.sessionStorage.setItem(CHAT_RESULT_KEY, RESULT_MARKER);
    storageMarker = true;
  } catch { /* private/blocked storage: memory still works */ }
  return completed;
}

export function readChatResult(): CompletedChatResult | null {
  if (typeof window === "undefined") return null;
  clearLegacyStorage();
  // Reset/clear of browser session state invalidates the live tile too.
  if (storageMarker) try {
    if (window.sessionStorage.getItem(CHAT_RESULT_KEY) !== RESULT_MARKER) completed = null;
  } catch { /* optional storage */ }
  if (!completed || completed.path !== window.location.pathname || Date.now() - completed.savedAt > TTL || completed.savedAt > Date.now()) {
    completed = null;
    storageMarker = false;
    try { window.sessionStorage.removeItem(CHAT_RESULT_KEY); } catch { /* optional */ }
    return null;
  }
  return completed;
}

export function clearChatResult(): void {
  completed = null;
  pending = null;
  storageMarker = false;
  if (typeof window !== "undefined") {
    clearLegacyStorage();
    try { window.sessionStorage.removeItem(CHAT_RESULT_KEY); } catch { /* optional */ }
  }
}

export function openFunilComChat(extraction: ChatExtraction, transcriptResumido: string, location = CHAT_LOCATION): void {
  if (typeof window === "undefined") return;
  const enriched = enrichChat(extraction, transcriptResumido);
  // Origin is a bounded CTA ID, never arbitrary text or a URL.
  const safeLocation = /^[a-z0-9_-]{1,80}$/.test(location) ? location : CHAT_LOCATION;
  pending = { path: window.location.pathname, location: safeLocation, savedAt: Date.now(), extraction: enriched };
  window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: safeLocation } }));
}

export const applyTriageToFunnel = (triageResult: ChatExtraction) =>
  openFunilComChat(triageResult, bounded(triageResult.description));

export function consumeChatIntent(location?: string): ChatExtraction | null {
  if (typeof window === "undefined") return null;
  const intent = pending;
  if (location && intent?.location !== location) return null;
  pending = null;
  clearLegacyStorage();
  if (!intent || intent.path !== window.location.pathname || Date.now() - intent.savedAt > TTL || intent.savedAt > Date.now()) return null;
  return intent.extraction;
}

/** URL encoding only, called by the existing final submit after validation.
 * This does not open a window; the canonical message includes official terms,
 * pricing, chat notes and tracking. */
export function generateWhatsAppLink(
  triageResult: { message: string; reviewConfirmed: true },
  phone: string,
): URL {
  if (!triageResult.reviewConfirmed || !triageResult.message.trim()) throw new Error("Revisão obrigatória");
  if (!/^\d{12,15}$/.test(phone)) throw new Error("Número de atendimento inválido");
  const url = new URL(`https://wa.me/${phone}`);
  url.searchParams.set("text", triageResult.message);
  return url;
}
