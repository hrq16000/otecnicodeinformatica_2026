import { renderRecoveryPage } from "./error-recovery.mjs";

/** Fallback de SSR: documento independente da aplicação, sem JavaScript. */
export function renderErrorPage(): string {
  return renderRecoveryPage("unavailable");
}
