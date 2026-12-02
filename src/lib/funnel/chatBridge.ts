import type { DiagnosticoIa } from "@/lib/diagnosticoIa.functions";
import type { TriagePreset } from "@/lib/triagePreset";
import {
  EQUIPMENTS, URGENCY_OPTIONS, getEquipment, type Field, type TriageAnswers,
} from "./triageConfig";
import {
  getDetailsFields, getIdentityFields, getSteps, normalizeAnswers,
  resetForEquipment, resetForSymptom, validateStep,
} from "./triageMachine";

export const CHAT_LOCATION = "home_diagnostico_ia";
export const CHAT_SESSION_KEY = "wa-funnel:chat-intent:v1";
export const CHAT_RESULT_KEY = "wa-funnel:chat-result:v1";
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
}

type Suggestions = Pick<TriagePreset, "equipment" | "symptom">;
type MergeOptions = {
  routePreset?: TriagePreset | null;
  /** Only values known to have been suggested, not user-entered. Never infer
   * provenance from equality with a route or from restored legacy answers. */
  suggested?: Suggestions;
};

const bounded = (value: unknown, max = 1200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
const allowed = (field: Field, value: unknown): string => {
  const v = bounded(value);
  if (!v || v.length < (field.minLength ?? 1)) return "";
  if (field.type === "multi") {
    const values = [...new Set(v.split(",").map((s) => s.trim()))];
    return values.every((s) => field.options?.some((o) => o.value === s)) ? values.join(",") : "";
  }
  if (field.options) return field.options.some((o) => o.value === v) ? v : "";
  return field.type === "text" || field.type === "textarea" ? v : "";
};

const validEquipment = (value: unknown) => EQUIPMENTS.find((eq) => eq.id === value);
const matchesSuggestion = (value: string | null, suggestion: string | undefined) =>
  Boolean(value && suggestion && value === suggestion);

/** Only catalog values can appear as symptom dimensions (never free text). */
export function catalogSymptom(answers: TriageAnswers): string | undefined {
  const eq = getEquipment(answers.equipment);
  if (eq?.symptomField.type === "textarea") return answers.symptom ? "outro" : undefined;
  return eq?.symptomField.options?.find((o) => o.value === answers.symptom)?.value;
}

/** Explicit values > validated chat > validated route. Incompatible dependent
 * fields are reset by the same machine used for manual equipment changes. */
export function applyChatExtraction(
  answers: TriageAnswers,
  extraction: ChatExtraction,
  options: MergeOptions = {},
): { answers: TriageAnswers; triagePreset: TriagePreset; suggested: Suggestions } {
  let next = normalizeAnswers(answers);
  const suggested: Suggestions = {};
  const chatEq = validEquipment(extraction.equipment);
  const routeEq = validEquipment(options.routePreset?.equipment);
  const prior = options.suggested;
  const canReplaceEq = matchesSuggestion(next.equipment, prior?.equipment);
  const canReplaceSymptom = matchesSuggestion(next.symptom, prior?.symptom);

  if (!next.customerType &&
      (extraction.customerType === "residential" || extraction.customerType === "business")) {
    next = normalizeAnswers({ ...next, customerType: extraction.customerType });
  }

  if (next.customerType !== "business") {
    const chosen = (!next.equipment || canReplaceEq)
      ? chatEq ?? getEquipment(next.equipment) ?? routeEq
      : getEquipment(next.equipment);
    if (chosen) {
      const changed = next.equipment !== chosen.id;
      if (changed) {
        // Preserve notes written independently of equipment; machine clears
        // all equipment-dependent selections and acceptance.
        next = { ...resetForEquipment(next, chosen.id), finalNotes: next.finalNotes };
        suggested.equipment = chosen.id;
      } else if (canReplaceEq) {
        suggested.equipment = chosen.id;
      }
      // Never apply a symptom or equipment-specific answer from a different device.
      const compatible = !extraction.equipment || chatEq?.id === chosen.id;
      const chatSymptom = compatible
        ? allowed(chosen.symptomField, extraction.symptom ??
          (chosen.symptomField.type === "textarea" ? extraction.description : undefined))
        : "";
      const routeSymptom = routeEq?.id === chosen.id
        ? allowed(chosen.symptomField, options.routePreset?.symptom) : "";
      const currentSymptom = allowed(chosen.symptomField, next.symptom);
      if (!currentSymptom || canReplaceSymptom || changed) {
        const symptom = chatSymptom || currentSymptom || routeSymptom;
        if (symptom && symptom !== next.symptom) {
          next = resetForSymptom(next, symptom);
          suggested.symptom = symptom;
        } else if (symptom && canReplaceSymptom) {
          suggested.symptom = symptom;
        }
      }
      if (!allowed(chosen.symptomField, next.symptom)) next = { ...next, symptom: null };

      const fields = { ...next.fields };
      next = { ...next, fields };
      const mayApplyDetails = compatible &&
        (!extraction.symptom || chatSymptom === next.symptom);
      for (const field of getIdentityFields(next)) {
        if (field.id === "symptom") continue;
        if (fields[field.id]?.trim()) continue;
        if (!compatible && field.id !== "nome" && field.id !== "bairro") continue;
        const value = allowed(field, extraction.fields?.[field.id]);
        if (value) fields[field.id] = value;
      }
      if (mayApplyDetails) {
        for (const field of getDetailsFields(next)) {
          if (fields[field.id]?.trim()) continue;
          const value = allowed(field, extraction.fields?.[field.id]);
          if (value) fields[field.id] = value;
        }
      }
    }
  }
  // Qualification is neutral and is accepted only if explicitly extracted.
  for (const [key, min] of [["nome", 2], ["bairro", 3]] as const) {
    const value = bounded(extraction.fields?.[key], 160);
    if (!next.fields[key]?.trim() && value.length >= min) {
      next = { ...next, fields: { ...next.fields, [key]: value } };
    }
  }
  if (!next.urgency && URGENCY_OPTIONS.some((o) => o.value === extraction.urgency)) {
    next = { ...next, urgency: extraction.urgency as string };
  }

  const description = bounded(extraction.description);
  const diagnosis = bounded(extraction.diagnosis, 200);
  const estimatedUrgency = bounded(extraction.estimatedUrgency, 20);
  const priority = ["baixa", "media", "alta"].includes(estimatedUrgency)
    ? ({ baixa: "baixa", media: "média", alta: "alta" } as Record<string, string>)[estimatedUrgency]
    : undefined;
  const category = bounded(extraction.category, 100);
  const notes = [
    "Olá! Fiz a triagem no site.",
    description && !(next.equipment === "outro" && next.symptom === description)
      ? `Sintoma: ${description}` : "",
    diagnosis ? `Diagnóstico provável (IA): ${diagnosis}` : "",
    category && /^[a-z0-9-]+$/.test(category) ? `Categoria indicada: ${category}` : "",
    priority ? `Nível de urgência estimado (IA): ${priority}` : "",
    "Gostaria de agendar o atendimento.",
  ].filter(Boolean).join("\n");
  if ((description || diagnosis) && !next.finalNotes.includes(notes)) {
    next = { ...next, finalNotes: [next.finalNotes, notes].filter(Boolean).join("\n\n") };
  }
  // A new diagnosis is not new acceptance; category/logistics gates are local
  // to the dialog and must also be revisited.
  next = { ...next, termsAccepted: {} };
  return {
    answers: next,
    triagePreset: { equipment: next.equipment ?? undefined, symptom: catalogSymptom(next), source: "chat_ia" },
    suggested,
  };
}

/** Index understood by the canonical dialog, not a second step machine. */
export function firstMissingStep(answers: TriageAnswers): number {
  const steps = getSteps(answers);
  const missing = steps.findIndex((_, index) => !validateStep(index, answers).ok);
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
  "montagem-de-pc": "trocar-componente",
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

type ChatIntent = { path: string; savedAt: number; extraction: ChatExtraction };
let pending: ChatIntent | null = null;

/** Diagnostic result is saved immediately, even before the Continue click.
 * A separate key prevents a completed diagnosis from opening the modal by itself. */
export function saveChatResult(extraction: ChatExtraction, transcriptResumido: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CHAT_RESULT_KEY, JSON.stringify({
      path: window.location.pathname,
      savedAt: Date.now(),
      description: bounded(transcriptResumido),
      diagnosis: bounded(extraction.diagnosis, 200),
      category: bounded(extraction.category, 100),
    }));
  } catch { /* storage unavailable; explicit click still works in memory */ }
}

export function clearChatResult(): void {
  if (typeof window === "undefined") return;
  try { window.sessionStorage.removeItem(CHAT_RESULT_KEY); } catch { /* optional storage */ }
}

/** One explicit click; only the intent marker reaches the lazy bridge.
 * The transcript remains session-local until canonical reviewed submission. */
export function openFunilComChat(extraction: ChatExtraction, transcriptResumido: string): void {
  if (typeof window === "undefined") return;
  const intent: ChatIntent = {
    path: window.location.pathname,
    savedAt: Date.now(),
    extraction: {
      ...extraction,
      description: bounded(transcriptResumido || extraction.description),
      diagnosis: bounded(extraction.diagnosis, 200),
      category: bounded(extraction.category, 100),
    },
  };
  pending = intent;
  try { window.sessionStorage.setItem(CHAT_SESSION_KEY, JSON.stringify(intent)); } catch { /* memory fallback */ }
  window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: CHAT_LOCATION } }));
}

/** JS integrations can use the same API; no parallel DOM/WhatsApp path. */
export const applyTriageToFunnel = (triageResult: ChatExtraction) =>
  openFunilComChat(triageResult, bounded(triageResult.description));

export function consumeChatIntent(): ChatExtraction | null {
  if (typeof window === "undefined") return null;
  let intent = pending;
  pending = null;
  try {
    const raw = window.sessionStorage.getItem(CHAT_SESSION_KEY);
    window.sessionStorage.removeItem(CHAT_SESSION_KEY);
    if (!intent && raw) intent = JSON.parse(raw) as ChatIntent;
  } catch { /* blocked storage or invalid legacy value */ }
  if (!intent || intent.path !== window.location.pathname ||
      !Number.isFinite(intent.savedAt) || Date.now() - intent.savedAt > TTL ||
      intent.savedAt > Date.now() || !intent.extraction || typeof intent.extraction !== "object") return null;
  clearChatResult(); // canonical persisted answers now own the transcript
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
