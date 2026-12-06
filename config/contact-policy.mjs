// Decisão expressa do proprietário em 06/12/2026 (R11).
// A env configura o canal; esta política valida a decisão, nunca é fallback.
export const OWNER_APPROVED_WHATSAPP_NUMBER = "5541997452053";

export function approvedWhatsAppNumber(value) {
  return typeof value === "string" &&
    value.trim() === OWNER_APPROVED_WHATSAPP_NUMBER
    ? value.trim()
    : "";
}
