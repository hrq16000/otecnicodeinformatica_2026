import {
  EMPTY_ANSWERS, EQUIPMENTS, URGENCY_OPTIONS, QUALIFICATION_NOME,
  getEquipment, type EquipmentId, type Field, type TriageAnswers,
} from "./triageConfig";
import {
  getDetailsFields, getIdentityFields, getSteps, normalizeAnswers,
  resetForEquipment, resetForSymptom, validateStep,
} from "./triageMachine";

export const CHAT_LOCATION = "home_diagnostico_ia";

/** DTO plano da extração F2. Os enums dinâmicos do servidor são strings;
 * a compatibilidade real é verificada contra o catálogo local. */
export interface ExtracaoDoChat {
  equipment?: string;
  symptom?: string;
  liga?: string;
  tipo?: string;
  urgencia?: "baixa" | "media" | "alta";
  modalidade?: string; // calculada novamente pelo motor canônico
  localidade?: string;
  servicoSlug?: string;
}

/** Compatibilidade com o adaptador legado. Trate todas as entradas como não confiáveis. */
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
  liga?: unknown;
  tipo?: unknown;
  urgencia?: unknown;
  modalidade?: unknown;
  localidade?: unknown;
  servicoSlug?: unknown;
}

export type FieldOrigin = "chat" | "route_preset" | "user_confirmed";
type Origins = Record<string, FieldOrigin>;
type Suggestions = { equipment?: EquipmentId; symptom?: string };
type RoutePreset = Suggestions & { source: string };
export type ChatBridgeAnswers = TriageAnswers & {
  triagePreset?: {
    source: "chat_ia";
    fieldOrigins: Origins;
    /** Snapshot evita tratar um valor editado como sugestão anterior. */
    fieldValues?: Record<string, string>;
  };
};
type MergeOptions = {
  routePreset?: RoutePreset | null;
  /** Quando fornecido, é a fonte de verdade do modal sobre sugestões ainda editáveis. */
  suggested?: Suggestions;
};

const bounded = (value: unknown, max = 1200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** Redação conservadora, não garantia de anonimização. Limite só após redação
 * para não expor identificadores cortados no limite do texto. */
export function sanitizeChatTranscript(value: unknown, max = 1200): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/(?:\b(?:https?|ftp):\/\/|www\.)[^\s<>"']+/gi, " ")
    .replace(/[\p{L}\p{N}._%+-]+@(?:[\p{L}\p{N}-]+\.)+[\p{L}]{2,}/gu, " ")
    .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,63}(?:[/?#][^\s<>"']*)?/gi, " ")
    .replace(/(?<!\d)\d{2}[.\s]?\d{3}[.\s]?\d{3}[/\s]?\d{4}[-\s]?\d{2}(?!\d)/g, " ")
    .replace(/(?<!\d)\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d{2}(?!\d)/g, " ")
    .replace(/\+\d[\d ().-]{7,24}\d(?!\d)/g, " ")
    .replace(/(?<!\d)(?:55[ .-]?)?(?:\(\d{2}\)|\d{2})?[ .-]*9?\d{4}[ .-]?\d{4}(?!\d)/g, " ")
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/ *\r?\n */g, "\n")
    .trim()
    .slice(0, max);
}

const allowed = (field: Field, value: unknown): string => {
  const v = bounded(value);
  if (!v || v.length < (field.minLength ?? 1)) return "";
  if (field.type === "multi") {
    const values = [...new Set(v.split(",").map((s) => s.trim()))];
    return values.every((s) => field.options?.some((o) => o.value === s)) ? values.join(",") : "";
  }
  if (field.options) return field.options.some((o) => o.value === v) ? v : "";
  if (field.type !== "text" && field.type !== "textarea") return "";
  const clean = sanitizeChatTranscript(value);
  return clean.length >= (field.minLength ?? 1) ? clean : "";
};
const validEquipment = (value: unknown) => EQUIPMENTS.find((eq) => eq.id === value);
const matchesSuggestion = (value: string | null, suggestion?: string) =>
  Boolean(value && suggestion && value === suggestion);
const isLocation = (id: string) => /^(bairro|cidade|localidade|uf|cep|endereco|endereço)$/i.test(id);

function valuesOf(answers: TriageAnswers): Record<string, string> {
  return {
    ...answers.fields,
    ...(answers.customerType ? { customerType: answers.customerType } : {}),
    ...(answers.equipment ? { equipment: answers.equipment } : {}),
    ...(answers.symptom ? { symptom: answers.symptom } : {}),
    ...(answers.urgency ? { urgency: answers.urgency } : {}),
  };
}

/** Only catalog values can appear as telemetry dimensions, never free text. */
export function catalogSymptom(answers: TriageAnswers): string | undefined {
  const eq = getEquipment(answers.equipment);
  if (eq?.symptomField.type === "textarea") return answers.symptom ? "outro" : undefined;
  return eq?.symptomField.options?.find((o) => o.value === answers.symptom)?.value;
}

/** Explicit user > validated chat > validated route. Never infer provenance
 * from equality with the current route. Use the canonical dependent resets. */
export function applyChatExtraction(
  answers: ChatBridgeAnswers,
  extraction: ChatExtraction,
  options: MergeOptions = {},
): { answers: ChatBridgeAnswers; triagePreset: RoutePreset; suggested: Suggestions } {
  const original = normalizeAnswers(answers);
  let next = original;
  const prior = answers.triagePreset;
  const origins: Origins = {};
  const previous = valuesOf(next);
  for (const [key, value] of Object.entries(previous)) {
    const origin = prior?.fieldOrigins?.[key];
    const unchanged = !prior?.fieldValues || prior.fieldValues[key] === value;
    // The existing modal clears suggested on a manual edit. Honor that
    // signal even when a React state spread retained old origin metadata.
    const liveSuggestion = key === "equipment" || key === "symptom"
      ? options.suggested?.[key] === value : false;
    if (origin === "user_confirmed" || isLocation(key)) origins[key] = "user_confirmed";
    else if (options.suggested !== undefined)
      origins[key] = liveSuggestion ? (origin === "chat" ? "chat" : "route_preset") : "user_confirmed";
    else if (unchanged && (origin === "chat" || origin === "route_preset"))
      origins[key] = origin;
    else origins[key] = "user_confirmed";
  }

  const replaceable = (key: string) => origins[key] === "chat" || origins[key] === "route_preset";
  const input = { ...extraction.fields };
  for (const key of ["liga", "tipo"] as const) {
    if (input[key] === undefined && extraction[key] !== undefined) input[key] = extraction[key];
  }
  const description = sanitizeChatTranscript(extraction.description);
  const chatEq = validEquipment(extraction.equipment);
  const routeEq = validEquipment(options.routePreset?.equipment);
  const suggested: Suggestions = {};
  const mark = (key: string, origin: FieldOrigin) => { origins[key] = origin; };

  if (!next.customerType &&
      (extraction.customerType === "residential" || extraction.customerType === "business")) {
    next = normalizeAnswers({ ...next, customerType: extraction.customerType });
    mark("customerType", "chat");
  }

  if (next.customerType !== "business") {
    const chosen = (!next.equipment || replaceable("equipment"))
      ? chatEq ?? getEquipment(next.equipment) ?? routeEq
      : getEquipment(next.equipment);
    if (chosen) {
      const changed = next.equipment !== chosen.id;
      if (changed) {
        const before = next;
        next = { ...resetForEquipment(next, chosen.id), finalNotes: next.finalNotes };
        for (const key of Object.keys(before.fields)) if (!(key in next.fields)) delete origins[key];
        delete origins.symptom;
        mark("equipment", chatEq?.id === chosen.id ? "chat" : "route_preset");
      } else if (replaceable("equipment") && chatEq?.id === chosen.id) {
        mark("equipment", "chat");
      }
      if (replaceable("equipment")) suggested.equipment = chosen.id;

      const compatible = !extraction.equipment || chatEq?.id === chosen.id;
      const chatSymptom = compatible ? allowed(chosen.symptomField,
        extraction.symptom ?? (chosen.symptomField.type === "textarea" ? description : undefined)) : "";
      const routeSymptom = routeEq?.id === chosen.id && chosen.symptomField.type !== "textarea"
        ? allowed(chosen.symptomField, options.routePreset?.symptom) : "";
      const currentSymptom = chosen.symptomField.type === "textarea"
        ? bounded(next.symptom) : allowed(chosen.symptomField, next.symptom);
      if (!currentSymptom || replaceable("symptom") || changed) {
        const symptom = chatSymptom || currentSymptom || routeSymptom;
        if (symptom && symptom !== next.symptom) {
          const before = next;
          next = resetForSymptom(next, symptom);
          for (const key of Object.keys(before.fields)) if (!(key in next.fields)) delete origins[key];
          mark("symptom", chatSymptom === symptom ? "chat" : "route_preset");
        } else if (symptom && replaceable("symptom") && chatSymptom === symptom) {
          mark("symptom", "chat");
        }
      }
      if (!next.symptom || (chosen.symptomField.type !== "textarea" && !allowed(chosen.symptomField, next.symptom))) {
        next = { ...next, symptom: null };
        delete origins.symptom;
      }
      if (replaceable("symptom") && next.symptom) suggested.symptom = next.symptom;

      const fields = { ...next.fields };
      next = { ...next, fields };
      const apply = (field: Field) => {
        if (field.id === "symptom" || isLocation(field.id)) return;
        if (fields[field.id]?.trim() && !replaceable(field.id)) return;
        const value = allowed(field, input[field.id]);
        if (value) {
          fields[field.id] = value;
          mark(field.id, "chat");
        }
      };
      for (const field of getIdentityFields(next)) {
        if (compatible || field.id === "nome") apply(field);
      }
      if (compatible && (!extraction.symptom || chatSymptom === next.symptom)) {
        for (const field of getDetailsFields(next)) apply(field);
      }
    }
  }
  // A localidade nunca vem da IA, nem do payload legado fields.bairro.
  const name = allowed(QUALIFICATION_NOME, input.nome);
  if (!next.fields.nome?.trim() && name) {
    next = { ...next, fields: { ...next.fields, nome: name } };
    mark("nome", "chat");
  }

  // F2 urgencia é severidade técnica, não preferência de agendamento.
  if ((!next.urgency || replaceable("urgency")) &&
      URGENCY_OPTIONS.some((o) => o.value === extraction.urgency)) {
    next = { ...next, urgency: extraction.urgency as string };
    mark("urgency", "chat");
  }

  const diagnosis = sanitizeChatTranscript(extraction.diagnosis, 200);
  const estimatedUrgency = bounded(extraction.estimatedUrgency ?? extraction.urgencia, 20);
  const priority = ["baixa", "media", "alta"].includes(estimatedUrgency)
    ? ({ baixa: "baixa", media: "média", alta: "alta" } as Record<string, string>)[estimatedUrgency]
    : undefined;
  const category = bounded(extraction.category, 100);
  const notes = [
    "🛠️ *Solicitação via Triagem IA - Site*",
    description && !(next.equipment === "outro" && next.symptom === description)
      ? "• *Sintoma relatado:* " + description : "",
    diagnosis ? "• Diagnóstico provável (IA): " + diagnosis : "",
    category && /^[a-z0-9-]+$/.test(category) ? "Categoria indicada: " + category : "",
    priority ? "• Nível de urgência estimado (IA): " + priority : "",
    "Gostaria de confirmar o diagnóstico e agendar o atendimento.",
  ].filter(Boolean).join("\n");
  if ((description || diagnosis || priority) && !next.finalNotes.includes(notes)) {
    next = { ...next, finalNotes: [next.finalNotes, notes].filter(Boolean).join("\n\n") };
  }
  // Uma extração sem efeito (inválida ou incompatível) não invalida uma
  // revisão já feita. Qualquer mudança real exige novos aceites.
  const changed = JSON.stringify(next) !== JSON.stringify(original);
  if (changed) next = { ...next, termsAccepted: {} };
  const current = valuesOf(next);
  // No stale metadata for fields removed by the canonical resets.
  const fieldOrigins = Object.fromEntries(Object.entries(origins).filter(([key]) => key in current));
  return {
    answers: (changed || prior) && Object.keys(fieldOrigins).length
      ? { ...next, triagePreset: { source: "chat_ia", fieldOrigins, fieldValues: Object.fromEntries(Object.entries(current).filter(([key]) => replaceable(key))) } }
      : next,
    triagePreset: { equipment: next.equipment ?? undefined, symptom: catalogSymptom(next), source: "chat_ia" },
    suggested,
  };
}

/** The canonical dialog owns step order and validation. */
export function firstMissingStep(answers: TriageAnswers): number {
  const steps = getSteps(answers);
  // A modalidade é informativa na máquina, mas deve ser exibida na
  // entrada pelo chat antes de termos e revisão. Nunca saltar a revisão.
  const missing = steps.findIndex((step, index) =>
    step === "modality" || step === "review" || !validateStep(index, answers).ok);
  return missing < 0 ? Math.max(0, steps.length - 1) : missing;
}

type Transcript = string | readonly { role: "user" | "assistant"; content: string }[];

/** Build a pure draft; caller owns persistence, UI and explicit review. */
export function prepareFunilForChat(
  extracao: ExtracaoDoChat,
  transcript: Transcript,
): { answers: ChatBridgeAnswers; startStep: number } {
  const raw = typeof transcript === "string" ? transcript
    : transcript.filter((message) => message.role === "user").map((message) => message.content).join("\n");
  const resumo = sanitizeChatTranscript(raw, 600);
  const { answers: candidate } = applyChatExtraction(EMPTY_ANSWERS, {
    equipment: extracao.equipment,
    symptom: extracao.equipment === "outro" ? undefined : extracao.symptom,
    liga: extracao.liga,
    tipo: extracao.tipo,
    urgencia: extracao.urgencia,
    description: resumo,
  });
  const answers: ChatBridgeAnswers = {
    ...candidate,
    triagePreset: candidate.triagePreset ?? { source: "chat_ia", fieldOrigins: {} },
  };
  return { answers, startStep: firstMissingStep(answers) };
}
