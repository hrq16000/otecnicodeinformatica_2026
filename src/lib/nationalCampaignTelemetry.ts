// Campaign-only attribution. This module has no browser, UI or transport dependency.
export const NATIONAL_CAMPAIGN_PATH = "/oferta-suporte-brasil";
const CAMPAIGN_LOCATIONS = new Set([
  "hero", "final", "composer", "remoto", "presencial", "cobertura",
  "consulta", "computador", "pc", "notebook", "windows", "impressora",
  "internet", "wifi", "wi_fi",
].map((suffix) => `oferta_suporte_brasil_${suffix}`));
const SHELL_LOCATIONS = new Set([
  "header", "header_agendar", "footer", "footer_primary", "float", "whatsapp_float",
  "cta", "programmatic", "deep_link_agendamento", "home_diagnostico_ia",
]);

/** Raw CTA values are static identifiers, not visitor-provided labels. */
export function nationalCampaignCtaLocation(raw?: string): string {
  const location = (raw || "").replace(/^funnel_/, "");
  return CAMPAIGN_LOCATIONS.has(location) || SHELL_LOCATIONS.has(location)
    ? location : "other";
}

/** Only the canonical submit handler uses the funnel_ prefix after review. */
export function isReviewedCampaignClick(raw: string): boolean {
  return raw.startsWith("funnel_");
}
