/**
 * Thin browser adapter. The catalog, selected service, fields, proposal and
 * final submission remain owned by chatBridge/WhatsAppFunnel, not by DOM writes.
 */
import { DIAGNOSIS_EVENT, installFunnelBridge, readTriageLead, syncInlineForm } from "../../../js/funnel-bridge.js";
import { getTriageWhatsappNumber } from "./triageConfig";
import {
  clearChatResult,
  generateWhatsAppLink,
  openFunilComChat,
  readChatResult,
  saveChatResult,
} from "./chatBridge";

export const AI_FUNNEL_CONFIG = Object.freeze({
  event: "chat:triage-completed",
  storageKey: "triage_data",
  // Use VITE_WHATSAPP_NUMBER (canonical contact configuration).
  whatsappNumber: getTriageWhatsappNumber,
  // The form is the canonical modal; never select an unrelated page form.
  formSelector: '[data-triage="1"]',
  stepScrollerSelector: "[data-chat-step-scroll]",
});

/** Publish without exposing the transcript in the event, URL or analytics. */
export function publishCompletedTriage(extraction, transcript, diagnostic, source = "ia") {
  const result = saveChatResult({ ...extraction, diagnosisSource: source }, transcript, diagnostic);
  if (result) {
    installFunnelBridge(window);
    const urgency = { baixa: "Baixa", media: "Média", alta: "Alta", critica: "Crítica" }[extraction.estimatedUrgency];
    window.dispatchEvent(new CustomEvent(DIAGNOSIS_EVENT, {
      detail: { servicoId: extraction.category, urgencia: urgency, source },
    }));
  }
  if (result)
    window.dispatchEvent(
      new CustomEvent(AI_FUNNEL_CONFIG.event, {
        detail: { source: "chat_ia" },
      }),
    );
  return result;
}

/** Subscribe from the Home chat. Returns cleanup and restores after reload.
 * Missing/blocked storage is non-fatal; the live chat still owns its result.
 */
export function installAiFunnelBridge(onCompleted, initialEvent) {
  if (typeof window === "undefined") return () => {};
  const sync = (event) => {
    // Also accept a completion from another chat implementation. The
    // preferred publisher above sends only a marker, not personal text.
    const detail = event?.detail;
    const result =
      detail?.extraction && typeof detail.extraction === "object"
        ? saveChatResult(
            detail.extraction,
            detail.transcriptResumido,
            detail.diagnostic,
          )
        : readChatResult();
    if (result && result.description) onCompleted(result, !event);
  };
  window.addEventListener(AI_FUNNEL_CONFIG.event, sync);
  sync(initialEvent);
  return () => window.removeEventListener(AI_FUNNEL_CONFIG.event, sync);
}

/** Explicit Continue click. React's canonical machine performs auto-selection
 * and opens at firstMissingStep; empty state never opens an unrelated form. */
export function continueTriage(extraction, transcript) {
  const saved = readChatResult();
  const useSaved =
    saved &&
    (!extraction ||
      (saved.description === transcript &&
        saved.category === extraction.category));
  const result = useSaved ? saved.extraction : extraction;
  if (!result) return false;
  syncInlineForm(window, readTriageLead(window));
  openFunilComChat(result, transcript || (useSaved ? saved.description : ""));
  return true;
}

export { clearChatResult };

/** Scroll only within the existing dialog; preserving the origin page scroll
 * is required. Missing selectors or unsupported DOM APIs safely do nothing. */
export function scrollToFunnelStep() {
  if (typeof document === "undefined") return;
  const form = document.querySelector(AI_FUNNEL_CONFIG.formSelector);
  const scroller = form?.querySelector(AI_FUNNEL_CONFIG.stepScrollerSelector);
  if (!scroller || typeof scroller.scrollTo !== "function") return;
  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  scroller.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

/** Encode the canonical reviewed message (includes structured IA notes,
 * official proposal and canonical triage ID). Never opens WhatsApp itself. */
export function buildWhatsAppLink(
  triageResult,
  whatsappNumber = AI_FUNNEL_CONFIG.whatsappNumber(),
) {
  return generateWhatsAppLink(triageResult, whatsappNumber);
}
