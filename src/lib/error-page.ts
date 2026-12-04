import { renderRecoveryPage } from "./error-recovery.mjs";
import { brandConfig } from "./config/brand";
import { WHATSAPP_NUMBER } from "./config/contact";
import { APP_BUILD_INFO } from "./errorReporter";
import { BASE_URL } from "./config/domain";

/** Fallback de SSR: documento independente do React, sem JavaScript. */
export function renderErrorPage(request?: Request): string {
  // Compare origins only; the incoming URL is never rendered in the document.
  let externalNavigation = false;
  try {
    externalNavigation =
      request !== undefined &&
      new URL(request.url).origin !== new URL(BASE_URL).origin;
  } catch {
    // Even malformed configuration must not prevent the emergency document.
  }
  return renderRecoveryPage("unavailable", {
    baseUrl: BASE_URL,
    logo: brandConfig.logo,
    whatsappNumber: WHATSAPP_NUMBER,
    externalNavigation,
    buildVersion: APP_BUILD_INFO.version,
  });
}
