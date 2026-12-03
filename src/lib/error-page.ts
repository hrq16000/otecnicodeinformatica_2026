import { renderRecoveryPage } from "./error-recovery.mjs";
import { brandConfig } from "./config/brand";
import { WHATSAPP_NUMBER } from "./config/contact";
import { BASE_URL } from "./config/domain";

/** Fallback de SSR: documento independente do React, sem JavaScript. */
export function renderErrorPage(): string {
  return renderRecoveryPage("unavailable", {
    baseUrl: BASE_URL,
    logo: brandConfig.logo,
    whatsappNumber: WHATSAPP_NUMBER,
  });
}
