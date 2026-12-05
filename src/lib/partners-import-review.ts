/**
 * Offline review contract for a possible future partner import (#421).
 * Input contains only opaque source identifiers/deduplication keys and eligibility flags.
 * No raw contact, source access, network, writes, billing, invitations or publication.
 */
export const PARTNER_IMPORT_CONTRACT_VERSION = 1;
export type PartnerImportCandidate = Readonly<{
  sourceId: string;
  deduplicationKey: string;
  consentConfirmed: boolean;
  eligible: boolean;
  blocked: boolean;
}>;
type Decision = "manual-review" | "invalid" | "duplicate" | "blocked" | "no-consent" | "ineligible";
const opaque = /^[a-zA-Z0-9_-]{8,128}$/;

/** All repetitions are quarantined, even if a previous occurrence was eligible. */
export function reviewPartnerImport(
  candidates: readonly PartnerImportCandidate[],
  existingKeys: readonly string[] = [],
): { version: number; counts: Record<Decision, number> } {
  const counts: Record<Decision, number> = {
    "manual-review": 0, invalid: 0, duplicate: 0, blocked: 0, "no-consent": 0, ineligible: 0,
  };
  const ids = new Map<string, number>();
  const keys = new Map<string, number>();
  const existing = new Set(existingKeys);
  for (const row of candidates) {
    ids.set(row.sourceId, (ids.get(row.sourceId) ?? 0) + 1);
    keys.set(row.deduplicationKey, (keys.get(row.deduplicationKey) ?? 0) + 1);
  }
  for (const row of candidates) {
    let result: Decision;
    if (typeof row.sourceId !== "string" || typeof row.deduplicationKey !== "string" ||
        !opaque.test(row.sourceId) || !opaque.test(row.deduplicationKey) ||
        typeof row.blocked !== "boolean" || typeof row.consentConfirmed !== "boolean" ||
        typeof row.eligible !== "boolean") result = "invalid";
    else if (row.blocked) result = "blocked";
    else if (!row.consentConfirmed) result = "no-consent";
    else if (!row.eligible) result = "ineligible";
    else if (existing.has(row.deduplicationKey) || (ids.get(row.sourceId) ?? 0) > 1 ||
        (keys.get(row.deduplicationKey) ?? 0) > 1) result = "duplicate";
    else result = "manual-review";
    counts[result]++;
  }
  return { version: PARTNER_IMPORT_CONTRACT_VERSION, counts };
}
