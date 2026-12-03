import type { HybridDiagnosis } from "./diagnosticoCatalogo.js";
export const DIAGNOSIS_TIMEOUT_MS: 1800;
export type FallbackReason =
  "timeout" | "unconfigured" | "rate_limit" | "unavailable" | "invalid";
export function fetchAIDiagnosis<T>(
  symptom: string,
  localFallbackFn: (symptom: string, reason: FallbackReason) => T | Promise<T>,
): Promise<HybridDiagnosis | T>;
