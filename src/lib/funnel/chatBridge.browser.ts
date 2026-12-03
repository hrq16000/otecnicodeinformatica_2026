import type { DiagnosticoIa } from "@/lib/diagnosticoIa.functions";
import { CHAT_LOCATION, sanitizeChatTranscript, type ChatExtraction } from "./chatBridge";

export { CHAT_LOCATION };
export const CHAT_SESSION_KEY = "wa-funnel:chat-intent:v1";
export const CHAT_RESULT_KEY = "triage_data";
const LEGACY_CHAT_RESULT_KEY = "wa-funnel:chat-result:v1";
const TTL = 30 * 60 * 1000;
const bounded = (value: unknown, max = 1200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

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

/** Keep only bounded inputs needed to resume the same session. The canonical
 * machine validates the actual catalog/combination again when opening. */
function boundedExtraction(value: ChatExtraction, transcript: string): ChatExtraction {
  const fields = Object.fromEntries(Object.entries(value.fields ?? {}).slice(0, 32)
    .filter(([key, val]) => /^[a-zA-Z0-9_-]{1,80}$/.test(key) && typeof val === "string")
    .map(([key, val]) => [key, sanitizeChatTranscript(val)]));
  return {
    customerType: bounded(value.customerType, 32),
    equipment: bounded(value.equipment, 80) || undefined,
    symptom: sanitizeChatTranscript(value.symptom) || undefined,
    fields,
    urgency: bounded(value.urgency, 80),
    description: sanitizeChatTranscript(transcript || value.description),
    diagnosis: sanitizeChatTranscript(value.diagnosis, 200),
    category: bounded(value.category, 100),
    estimatedUrgency: bounded(value.estimatedUrgency, 20),
    liga: bounded(value.liga, 80),
    tipo: bounded(value.tipo, 80),
    urgencia: bounded(value.urgencia, 20),
  };
}

function safeDiagnostic(value: unknown, category: string): DiagnosticoIa | undefined {
  if (!value || typeof value !== "object") return undefined;
  const d = value as DiagnosticoIa;
  if (!category || !/^[a-z0-9-]+$/.test(category) || d.servico !== category ||
      d.href !== `/servicos/${category}` ||
      !["remoto", "domicilio", "coleta"].includes(d.modalidade) ||
      !["baixa", "media", "alta"].includes(d.urgencia) ||
      !bounded(d.nome, 200)) return undefined;
  return {
    servico: d.servico, href: d.href, nome: sanitizeChatTranscript(d.nome, 200),
    motivo: sanitizeChatTranscript(d.motivo), verificacaoSegura: sanitizeChatTranscript(d.verificacaoSegura),
    modalidade: d.modalidade, urgencia: d.urgencia,
  };
}

/** Diagnosis is saved before Continuar. No modal opens merely by completing
 * the chat; a restored diagnosis is only resumed on an explicit click. */
export function saveChatResult(
  extraction: ChatExtraction, transcriptResumido: string, diagnostic?: DiagnosticoIa,
): CompletedChatResult | null {
  if (typeof window === "undefined") return null;
  const data = boundedExtraction(extraction, transcriptResumido);
  const result: CompletedChatResult = {
    version: 1, path: window.location.pathname, savedAt: Date.now(),
    description: bounded(data.description), diagnosis: bounded(data.diagnosis, 200),
    category: bounded(data.category, 100), extraction: data,
    diagnostic: safeDiagnostic(diagnostic, bounded(data.category, 100)),
  };
  try { window.sessionStorage.setItem(CHAT_RESULT_KEY, JSON.stringify(result)); } catch { /* optional storage */ }
  return result;
}

export function readChatResult(): CompletedChatResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CHAT_RESULT_KEY);
    if (!raw) return null;
    const result = JSON.parse(raw) as CompletedChatResult;
    if (!result || result.version !== 1 || result.path !== window.location.pathname ||
        !Number.isFinite(result.savedAt) || result.savedAt > Date.now() ||
        Date.now() - result.savedAt > TTL ||
        !result.extraction || typeof result.extraction !== "object" ||
        !bounded(result.description)) return null;
    const extraction = boundedExtraction(result.extraction, result.description);
    return { ...result, extraction, description: bounded(extraction.description),
      diagnosis: sanitizeChatTranscript(extraction.diagnosis, 200), category: bounded(extraction.category, 100),
      diagnostic: safeDiagnostic(result.diagnostic, bounded(extraction.category, 100)) };
  } catch { return null; }
}

export function clearChatResult(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CHAT_RESULT_KEY);
    window.sessionStorage.removeItem(LEGACY_CHAT_RESULT_KEY);
  } catch { /* optional storage */ }
}

/** One explicit click; only the intent marker reaches the lazy bridge.
 * The transcript remains session-local until canonical reviewed submission. */
export function openFunilComChat(extraction: ChatExtraction, transcriptResumido: string): void {
  if (typeof window === "undefined") return;
  const intent: ChatIntent = {
    path: window.location.pathname,
    savedAt: Date.now(),
    extraction: boundedExtraction(extraction, transcriptResumido),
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
  // Keep the completed card recoverable until explicit reset or successful handoff.
  return boundedExtraction(intent.extraction, "");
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
