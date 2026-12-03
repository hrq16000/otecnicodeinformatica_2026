import type { TriageLead } from "../src/lib/funnel/triageLead.js";
export const WHATSAPP_NUMBER: string;
export const STORAGE_KEY: "triage_lead";
export const DIAGNOSIS_EVENT: "ai:diagnostico-concluido";
export function suggestedSymptomId(serviceId: unknown): string | undefined;
export function validateTriageLead(value: unknown, path: string, now?: number): TriageLead | null;
export function clearTriageLead(host: Window): void;
export function installFunnelBridge(host: Window): void;
export function readTriageLead(host: Window): TriageLead | null;
export function leadSummary(lead: TriageLead | null): string;
export function syncInlineForm(host: Window, lead: TriageLead | null): boolean;
export function buildDiagnosisMessage(lead: TriageLead | null, context: {
  symptomLabel: string; estimate: string; route: "visita" | "remoto" | "coleta" | "orientacao";
}): string;
export function buildReviewedWhatsAppUrl(message: string, reviewed: boolean, number?: string): URL | null;
