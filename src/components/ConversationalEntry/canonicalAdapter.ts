import type { ConversationalEntry as CanonicalEntry, EntryOrigin } from "@/lib/funnel/entryContract";
import type { TriagemChatInput, TriagemChatOutput } from "@/lib/triagemChat.functions";
import type { EntryAdapter, EntryAssessment, EntryField, EntryRequest } from "./ConversationalEntry";

type Message = TriagemChatInput["mensagens"][number];
type Result = TriagemChatOutput & { entrada?: CanonicalEntry };
type ViewState = { entry: CanonicalEntry; messages: Message[] };
type Catalog = typeof import("@/lib/funnel/triageConfig");
const source = (origin?: EntryOrigin): EntryField["source"] =>
  origin?.confirmed ? "confirmed" : origin?.source === "explicit" ? "reported" :
  origin?.source === "route" ? "route" : "suggested";

function fieldsFor(entry: CanonicalEntry, catalog: Catalog): EntryField[] {
  const technical = entry.technical;
  const fields: EntryField[] = [];
  const add = (id: string, label: string, value: string | undefined,
    options?: readonly { value: string; label: string }[], readOnly = false) => {
    if (value !== undefined) fields.push({ id, label, value, source: source(entry.provenance[id]), options, readOnly });
  };
  add("customerType", "Tipo de atendimento", technical.customerType, catalog.CUSTOMER_TYPE_OPTIONS);
  const equipment = catalog.getEquipment(technical.equipment ?? null);
  add("equipment", "Equipamento", technical.equipment, catalog.EQUIPMENTS.map(({ id, label }) => ({ value: id, label })));
  if (equipment) {
    add("symptom", "Sintoma", technical.symptom, equipment.symptomField.options, !equipment.symptomField.options);
    for (const field of equipment.identityFields) {
      if (field.options && field.type !== "multi") add("fields." + field.id, field.label, technical.fields[field.id], field.options);
    }
  }
  for (const field of Object.values(catalog.BUSINESS_FIELDS)) {
    if (field.options && field.type !== "multi") add("business." + field.id, field.label, technical.business[field.id], field.options);
  }
  add("urgency", "Janela de atendimento", technical.urgency, catalog.URGENCY_OPTIONS);
  if (technical.estimatedUrgency) add("estimatedUrgency", "Prioridade técnica preliminar",
    ({ baixa: "Baixa", media: "Média", alta: "Alta" })[technical.estimatedUrgency], undefined, true);
  if (technical.modality) add("modality", "Modalidade sugerida", catalog.ROUTE_LABEL[technical.modality], undefined, true);
  if (entry.locality) add("locality.city", "Localidade informada", entry.locality.label, undefined, true);
  else if (entry.localityPending) add("locality.city", "Localidade", "A confirmar", undefined, true);
  return fields;
}

function stateFor(assessment?: EntryAssessment): ViewState | undefined {
  return assessment?.state as ViewState | undefined;
}

/** Confirmations are accepted only from the options actually rendered by the
 * canonical catalog. The canonical bridge/machine still validate/reset them. */
function confirmedEdits(request: EntryRequest): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of request.previous?.fields ?? []) {
    const value = request.edits[field.id];
    if (field.options && !field.readOnly && value !== undefined &&
      (value === "" || field.options.some((option) => option.value === value))) {
      values[field.id] = value;
    }
  }
  return values;
}
function withCorrections(entry: CanonicalEntry, request: EntryRequest): CanonicalEntry {
  const edits = confirmedEdits(request);
  const technical = { ...entry.technical, fields: { ...entry.technical.fields }, business: { ...entry.technical.business } };
  const provenance = { ...entry.provenance };
  // Changing equipment/customer type invalidates dependent suggestions. Actual
  // resets and business eligibility remain the responsibility of the bridge.
  if ("equipment" in edits && edits.equipment !== technical.equipment) {
    delete technical.symptom; technical.fields = {};
    for (const key of Object.keys(provenance)) if (key === "symptom" || key.startsWith("fields.")) delete provenance[key];
  }
  if ("customerType" in edits && edits.customerType !== technical.customerType) {
    delete technical.equipment; delete technical.symptom;
    technical.fields = {}; technical.business = {};
    for (const key of Object.keys(provenance)) if (key === "equipment" || key === "symptom" || key.startsWith("fields.") || key.startsWith("business.")) delete provenance[key];
  }
  for (const [id, value] of Object.entries(edits)) {
    if (id === "customerType") technical.customerType = (value || undefined) as typeof technical.customerType;
    else if (id === "equipment") technical.equipment = (value || undefined) as typeof technical.equipment;
    else if (id === "symptom") {
      if ("equipment" in edits && edits.equipment !== entry.technical.equipment) continue;
      technical.symptom = value || undefined; technical.fields = {};
      for (const key of Object.keys(provenance)) if (key.startsWith("fields.")) delete provenance[key];
    }
    else if (id === "urgency") technical.urgency = (value || undefined) as typeof technical.urgency;
    else if (id.startsWith("fields.")) {
      if (("equipment" in edits && edits.equipment !== entry.technical.equipment) || ("symptom" in edits && edits.symptom !== entry.technical.symptom)) continue;
      if (value) technical.fields[id.slice(7)] = value; else delete technical.fields[id.slice(7)];
    } else if (id.startsWith("business.")) {
      if (technical.customerType !== "business") continue;
      if (value) technical.business[id.slice(9)] = value; else delete technical.business[id.slice(9)];
    } else continue;
    if (value) provenance[id] = { source: "confirmed", confirmed: true };
    else delete provenance[id];
  }
  if (Object.keys(edits).length) {
    delete technical.modality; delete technical.category; delete technical.estimatedUrgency;
    delete provenance.modality; delete provenance.category; delete provenance.estimatedUrgency;
  }
  return { ...entry, technical, provenance };
}

/**
 * UI adapter of the existing F1 server + canonical chat bridge. Loaded only
 * after an explicit interaction. No persistence or gateway code in F2.
 * The recovery root is coordinated by F3; manual links stay independent.
 */
export const canonicalEntryAdapter: EntryAdapter = {
  async analyze(request) {
    const previous = stateFor(request.previous);
    const messages: Message[] = previous && request.previous?.question && request.reply
      ? [...previous.messages, { role: "assistant", content: request.previous.question }, { role: "user", content: request.reply }]
      : [{ role: "user", content: request.description }];
    const { triagemChat } = await import("@/lib/triagemChat.functions");
    if (request.signal.aborted) throw new Error("cancelled");
    const edited = previous ? withCorrections(previous.entry, request) : undefined;
    const known: TriagemChatInput["known"] = {};
    // Only explicit canonical selections become known; no inferred locality.
    if (edited?.provenance.equipment?.confirmed && edited.technical.equipment) known.equipment = edited.technical.equipment;
    if (edited?.provenance.symptom?.confirmed && edited.technical.symptom) known.symptom = edited.technical.symptom;
    if (edited?.provenance["fields.liga"]?.confirmed && edited.technical.fields.liga) known.liga = edited.technical.fields.liga;
    if (edited?.provenance["fields.tipo"]?.confirmed && edited.technical.fields.tipo) known.tipo = edited.technical.fields.tipo;
    const result: Result = await triagemChat({ data: { mensagens: messages, known } });
    if (request.signal.aborted) throw new Error("cancelled");
    if (!result.entrada || result.entrada.version !== 1) throw new Error("F1 contract unavailable");
    const catalog = await import("@/lib/funnel/triageConfig");
    // Explicit selections remain in request.edits and are applied to the final
    // DTO; the engine owns the remaining questions and all validation.
    return {
      summary: result.motivo,
      fields: fieldsFor(result.entrada, catalog),
      question: result.proximaPergunta || undefined,
      state: { entry: result.entrada, messages } satisfies ViewState,
    };
  },
  async continue(request) {
    const previous = stateFor(request.previous);
    if (request.signal.aborted) return "unavailable";
    // On pre-F1 builds and real errors, never pretend the bridge opened a
    // dialog. Independent HTML recovery remains visible on every surface.
    if (!previous) {
      if (request.context.surface === "error") return "unavailable";
      window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: request.context.ctaLocation, message: request.context.message } }));
      return "requested";
    }
    const entry = withCorrections(previous.entry, request);
    const { openFunilComChat } = await import("@/lib/funnel/chatBridge");
    if (request.signal.aborted) return "unavailable";
    // F1 owns the versioned extension. Do not send free text or the arbitrary
    // failed URL through the legacy session/analytics pathway.
    const extraction = {
      entrada: entry,
      equipment: entry.technical.equipment,
      symptom: entry.technical.symptom,
      customerType: entry.technical.customerType,
      urgency: entry.technical.urgency,
      fields: Object.fromEntries(Object.entries(entry.technical.fields).filter(([key]) => key === "liga" || key === "tipo")),
    };
    openFunilComChat(extraction, "");
    return "requested";
  },
};
