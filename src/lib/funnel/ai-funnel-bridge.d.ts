import type { DiagnosticoIa } from "@/lib/diagnosticoIa.functions";
import type { ChatExtraction } from "./chatBridge";
import type { CompletedChatResult } from "./chatBridge.browser";

export const AI_FUNNEL_CONFIG: Readonly<{
  event: "chat:triage-completed";
  storageKey: "triage_data";
  whatsappNumber: () => string;
  formSelector: string;
  stepScrollerSelector: string;
}>;
export function publishCompletedTriage(
  extraction: ChatExtraction,
  transcript: string,
  diagnostic?: DiagnosticoIa,
): CompletedChatResult | null;
export function installAiFunnelBridge(
  onCompleted: (result: CompletedChatResult, restored: boolean) => void,
  initialEvent?: Event,
): () => void;
export function continueTriage(
  extraction?: ChatExtraction,
  transcript?: string,
): boolean;
export function clearChatResult(): void;
export function scrollToFunnelStep(): void;
export function buildWhatsAppLink(
  triageResult: { message: string; reviewConfirmed: true },
  whatsappNumber?: string,
): URL;
