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
    if (!field.options) continue;
    const value = technical.business[field.id];
    if (field.type === "multi" && value) {
      const labels = value.split(",").map(id => field.options?.find(o => o.value === id)?.label).filter(Boolean);
      if (labels.length) add("business." + field.id, field.label, labels.join(", "), undefined, true);
    } else {
      const options = field.id === "biz-modality"
        ? catalog.getBusinessModalityValues(technical.business["biz-intent"], technical.business["biz-engagement"])
        : field.options;
      add("business." + field.id, field.label, value, options);
    }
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
  const customerChanged = "customerType" in edits && edits.customerType !== technical.customerType;
  const equipmentChanged = "equipment" in edits && edits.equipment !== technical.equipment;
  // Changing equipment/customer type invalidates dependent suggestions. Actual
  // resets and business eligibility remain the responsibility of the bridge.
  if (equipmentChanged) {
    delete technical.symptom; technical.fields = {};
    for (const key of Object.keys(provenance)) if (key === "symptom" || key.startsWith("fields.")) delete provenance[key];
  }
  if (customerChanged) {
    delete technical.equipment; delete technical.symptom;
    technical.fields = {}; technical.business = {};
    for (const key of Object.keys(provenance)) if (key === "equipment" || key === "symptom" || key.startsWith("fields.") || key.startsWith("business.")) delete provenance[key];
  }
  for (const [id, value] of Object.entries(edits)) {
    if (customerChanged && id !== "customerType" && id !== "urgency") continue;
    if (id === "customerType") technical.customerType = (value || undefined) as typeof technical.customerType;
    else if (id === "equipment") technical.equipment = (value || undefined) as typeof technical.equipment;
    else if (id === "symptom") {
      if (equipmentChanged) continue;
      if (technical.symptom !== value) {
        delete technical.fields.__event;
        delete provenance["fields.__event"];
      }
      technical.symptom = value || undefined;
    }
    else if (id === "urgency") technical.urgency = (value || undefined) as typeof technical.urgency;
    else if (id.startsWith("fields.")) {
      if (equipmentChanged) continue;
      if (value) technical.fields[id.slice(7)] = value; else delete technical.fields[id.slice(7)];
    } else if (id.startsWith("business.")) {
      if (technical.customerType !== "business") continue;
      if (value) technical.business[id.slice(9)] = value; else delete technical.business[id.slice(9)];
    } else continue;
    if (value) provenance[id] = { source: "confirmed", confirmed: true };
    else delete provenance[id];
  }
  if (Object.keys(edits).length) {
    // Recompute only the derived dimensions; retain independent confirmations.
    delete technical.modality; delete technical.category; delete technical.estimatedUrgency;
    if (customerChanged || equipmentChanged || "symptom" in edits) {
      delete technical.problem; delete technical.purpose;
      delete provenance.problem; delete provenance.purpose;
    }
    if (customerChanged || equipmentChanged || "fields.liga" in edits) {
      delete technical.functioning; delete provenance.functioning;
    }
    delete provenance.modality; delete provenance.category; delete provenance.estimatedUrgency;
  }
  return { ...entry, technical, provenance };
}

/** Bound the complete RPC round trip, including a stalled response. */
function requestWithDeadline<T>(run: (signal: AbortSignal) => Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const cancel = () => { cleanup(); controller.abort(); reject(new Error("analysis unavailable")); };
    const timer = setTimeout(cancel, 2500);
    const cleanup = () => { clearTimeout(timer); signal.removeEventListener("abort", cancel); };
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) { cancel(); cleanup(); return; }
    Promise.resolve().then(() => run(controller.signal)).then(resolve, reject).finally(cleanup);
    // A transport may ignore cancellation; release timers/listeners even then.
    controller.signal.addEventListener("abort", cleanup, { once: true });
  });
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
    if (request.signal.aborted) throw new Error("cancelled");
    const edited = previous ? withCorrections(previous.entry, request) : undefined;
    let known: TriagemChatInput["known"] = {};
    // Only explicit canonical selections become known; no inferred locality.
    if (edited?.provenance.equipment?.confirmed && edited.technical.equipment) known.equipment = edited.technical.equipment;
    if (edited?.provenance.symptom?.confirmed && edited.technical.symptom) known.symptom = edited.technical.symptom;
    if (edited?.provenance["fields.liga"]?.confirmed && edited.technical.fields.liga) known.liga = edited.technical.fields.liga;
    if (edited?.provenance["fields.tipo"]?.confirmed && edited.technical.fields.tipo) known.tipo = edited.technical.fields.tipo;
    if (edited?.provenance.customerType?.confirmed && edited.technical.customerType) known.customerType = edited.technical.customerType;
    if (edited?.provenance.urgency?.confirmed && edited.technical.urgency) known.urgency = edited.technical.urgency;
    if (edited?.provenance["business.biz-intent"]?.confirmed && edited.technical.business["biz-intent"]) known.businessIntent = edited.technical.business["biz-intent"];
    if (edited?.provenance["business.biz-engagement"]?.confirmed && edited.technical.business["biz-engagement"]) known.businessEngagement = edited.technical.business["biz-engagement"];
    if (request.reply) {
      const { reconcileConfirmedCorrection } = await import("@/lib/funnel/entryExtraction");
      known = reconcileConfirmedCorrection(request.reply, known);
    }
    const preset = (request.context.surface === "commercial" || request.context.surface === "campaign") && request.context.route
      ? (await import("@/lib/triagePreset")).resolveTriagePreset(request.context.route) : null;
    if (request.signal.aborted) throw new Error("cancelled");
    // A complete, unambiguous first report already has a canonical path.
    // Avoid loading the RPC/provider path or waiting on a redundant analysis.
    const { resolveEntry } = await import("@/lib/funnel/entryExtraction");
    const description = messages.filter(m => m.role === "user").map(m => m.content).join("\n");
    const local = resolveEntry(description, known, {}, "local", Math.min(2, messages.filter(m => m.role === "assistant").length), preset);
    const t = local.technical;
    const explicit = (key: string) => ["explicit", "confirmed"].includes(local.provenance[key]?.source ?? "");
    const complete = t.customerType === "residential" && explicit("customerType") &&
      t.equipment === "pc" && t.symptom && t.fields.liga && t.fields.tipo && t.urgency &&
      ["equipment", "symptom", "fields.liga", "fields.tipo", "urgency"].every(explicit);
    if (complete && !previous && !request.signal.aborted) {
      return {
        summary: "Entendi seu relato. Vamos continuar com os dados já preenchidos.",
        status: local.status,
        fields: fieldsFor(local, await import("@/lib/funnel/triageConfig")),
        state: { entry: local, messages } satisfies ViewState,
      };
    }
    if (request.signal.aborted) throw new Error("cancelled");
    let result: Result;
    try {
      result = await requestWithDeadline(async signal => {
        const { triagemChat } = await import("@/lib/triagemChat.functions");
        return triagemChat({ data: { mensagens: messages, known, ...(preset ? { preset } : {}) }, signal });
      }, request.signal);
      if (!result.entrada || result.entrada.version !== 1 || !result.entrada.technical?.fields ||
          !result.entrada.technical.business || !result.entrada.provenance ||
          typeof result.motivo !== "string" ||
          !["local","ai","unavailable","rate-limited","quota","invalid-response"].includes(result.entrada.status) ||
          Array.isArray(result.entrada.technical.fields) || Array.isArray(result.entrada.technical.business) ||
          Array.isArray(result.entrada.provenance) ||
          (result.proximaPergunta != null && typeof result.proximaPergunta !== "string")) throw new Error("invalid analysis");
    } catch {
      if (request.signal.aborted) throw new Error("cancelled");
      // Reuse the same deterministic resolver, never retry a failing gateway.
      const entrada = { ...local, status: "unavailable" as const };
      return {
        summary: "Organizamos seu relato localmente. Revise os dados no atendimento.",
        status: entrada.status,
        fields: fieldsFor(entrada, await import("@/lib/funnel/triageConfig")),
        state: { entry: entrada, messages } satisfies ViewState,
      };
    }
    if (request.signal.aborted) throw new Error("cancelled");
    const catalog = await import("@/lib/funnel/triageConfig");
    // Explicit selections remain in request.edits and are applied to the final
    // DTO; the engine owns the remaining questions and all validation.
    return {
      summary: result.motivo,
      status: result.entrada.status,
      fields: fieldsFor(result.entrada, catalog),
      question: messages.filter(m => m.role === "assistant").length >= 2 ||
        messages.some(m => m.role === "assistant" && m.content === result.proximaPergunta)
        ? undefined : result.proximaPergunta || undefined,
      state: { entry: result.entrada, messages } satisfies ViewState,
    };
  },
  async continue(request) {
    const previous = stateFor(request.previous);
    if (request.signal.aborted) return "unavailable";
    // A real runtime failure must keep recovery independent of the bridge.
    // A recoverable 404 uses the same canonical dialog as every healthy route.
    if (request.context.surface === "error" && request.context.ctaLocation !== "recovery_not_found_entry") return "unavailable";
    const transcript = previous
      ? [...previous.messages.filter(({ role }) => role === "user").map(({ content }) => content),
        ...(request.reportedResults ?? []), request.reply].filter(Boolean).join("\n")
      : [request.description, ...(request.reportedResults ?? []), request.reply].filter(Boolean).join("\n");
    if (!previous && !transcript.trim()) {
      // Manual entry without a relato uses the existing contextual route preset.
      // Only static context is emitted, never visitor input.
      window.dispatchEvent(new CustomEvent("wa-funnel:open", {
        detail: { location: request.context.ctaLocation, message: request.context.message },
      }));
      return "requested";
    }
    const { openFunilComChat } = await import("@/lib/funnel/chatBridge");
    if (request.signal.aborted) return "unavailable";
    // The F1 bridge revalidates explicit locality/address from the visitor's
    // own words in memory. Only the bounded CTA ID goes into the open event.
    // Never serialize the transcript or the failed URL here.
    let extraction = previous ? { entrada: withCorrections(previous.entry, request) } : {};
    if (previous && request.reply?.trim()) {
      const corrected = withCorrections(previous.entry, request);
      const t = corrected.technical, p = corrected.provenance;
      const known = {
        equipment: p.equipment?.confirmed ? t.equipment : undefined,
        symptom: p.symptom?.confirmed ? t.symptom : undefined,
        liga: p["fields.liga"]?.confirmed ? t.fields.liga : undefined,
        tipo: p["fields.tipo"]?.confirmed ? t.fields.tipo : undefined,
        customerType: p.customerType?.confirmed ? t.customerType : undefined,
        urgency: p.urgency?.confirmed ? t.urgency : undefined,
        businessIntent: p["business.biz-intent"]?.confirmed ? t.business["biz-intent"] : undefined,
        businessEngagement: p["business.biz-engagement"]?.confirmed ? t.business["biz-engagement"] : undefined,
      };
      const { resolveEntry } = await import("@/lib/funnel/entryExtraction");
      const next = resolveEntry(transcript, known, {}, "local", corrected.questionsAsked);
      // Preserve an explicitly selected locality unless the new turn explicitly
      // corrected locality; never downgrade a visitor choice to a route guess.
      const { parseExplicitLocality } = await import("@/lib/geoContext");
      const latestLocation = parseExplicitLocality(request.reply);
      if (p["locality.city"]?.confirmed && corrected.locality && !latestLocation.locality && !latestLocation.localityPending) {
        next.localityPending = false;
        next.locality = corrected.locality;
        for (const key of Object.keys(p)) if (key.startsWith("locality.")) next.provenance[key] = p[key];
      }
      // Home's selected locality adapter can create a dossier even when the
      // visitor chooses not to run analysis. Do not lose that selection.
      extraction = { entrada: next };
    }
    if (request.signal.aborted) return "unavailable";
    openFunilComChat(extraction, transcript, request.context.ctaLocation);
    return "requested";
  },
};
