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
const isRow = (row: unknown): row is PartnerImportCandidate => !!row && typeof row === "object" && !Array.isArray(row);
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
    if (!isRow(row)) continue;
    ids.set(row.sourceId, (ids.get(row.sourceId) ?? 0) + 1);
    keys.set(row.deduplicationKey, (keys.get(row.deduplicationKey) ?? 0) + 1);
  }
  for (const row of candidates) {
    let result: Decision;
    if (!isRow(row) || typeof row.sourceId !== "string" || typeof row.deduplicationKey !== "string" ||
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

// v2 is an offline review envelope, not an import or an availability assertion.
export const PARTNER_IMPORT_GEOGRAPHY_VERSION = 2;
export const PARTNER_REVIEW_PORTAL = "o-tecnico-de-informatica" as const;
export type PartnerReviewPolicy = Readonly<{portal:typeof PARTNER_REVIEW_PORTAL;revokedKeys:readonly string[]}>;
export type PartnerMunicipality = Readonly<{ city: string; uf: string }>;
type GeographicCandidate = PartnerImportCandidate & { city: string; uf: string; provenance: "voluntary" | "authorized-register" };
const ufs = new Set("AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" "));
const cityKey = (value: unknown): string => typeof value === "string" && value.length <= 120
  ? value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase()
  : "";
const ufKey = (value: unknown): string => typeof value === "string" ? value.trim().toUpperCase() : "";
const municipalityKey = (city: unknown, uf: unknown) => {
  const c = cityKey(city), u = ufKey(uf);
  return c && ufs.has(u) ? u + ":" + c : "";
};

/** A caller supplies a verified local municipality registry; no external resolution or contact data. */
export function reviewPartnerImportGeography(
  input: unknown,
  municipalities: readonly PartnerMunicipality[],
  existingKeys: readonly string[] = [],
  policy: PartnerReviewPolicy = {portal:PARTNER_REVIEW_PORTAL,revokedKeys:[]},
) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { version: 2 as const, status: "invalid" as const };
  if (!Array.isArray(municipalities) || municipalities.length > 10000 ||
      municipalities.some(row => !row || typeof row !== "object" || !municipalityKey(row.city, row.uf)) ||
      !Array.isArray(existingKeys) || existingKeys.length > 50000 || existingKeys.some(key => typeof key !== "string" || !opaque.test(key)) ||
      Object.keys(input).some(key => key !== "version" && key !== "candidates")) return { version: 2 as const, status: "invalid" as const };
  if(!policy || policy.portal!==PARTNER_REVIEW_PORTAL || !Array.isArray(policy.revokedKeys) || policy.revokedKeys.length>50000 || policy.revokedKeys.some(key=>typeof key!=="string"||!opaque.test(key)))return {version:2 as const,status:"invalid" as const};
  const revoked=new Set(policy.revokedKeys);
  let revokedCount=0;
  const envelope = input as { version?: unknown; candidates?: unknown };
  if (envelope.version !== PARTNER_IMPORT_GEOGRAPHY_VERSION || !Array.isArray(envelope.candidates) || envelope.candidates.length > 5000) {
    return { version: 2 as const, status: "invalid" as const };
  }
  const registry = new Set(municipalities.map(row => municipalityKey(row.city, row.uf)).filter(Boolean));
  const allowedFields = new Set(["sourceId", "deduplicationKey", "consentConfirmed", "eligible", "blocked", "city", "uf", "provenance"]);
  const rows = envelope.candidates.map((row: unknown) => {
    if (!isRow(row)) return null;
    if (Object.keys(row).some(key => !allowedFields.has(key))) return null;
    const candidate = row as GeographicCandidate;
    const normalized = municipalityKey(candidate.city, candidate.uf);
    if (!registry.has(normalized) || !["voluntary", "authorized-register"].includes(candidate.provenance)) return null;
    return candidate;
  });
  // Preserve all duplicate evidence, including rows with an invalid location/provenance.
  const ids = new Map<string, number>(), keys = new Map<string, number>();
  for (const row of envelope.candidates) {
    if (!isRow(row)) continue;
    ids.set(row.sourceId, (ids.get(row.sourceId) ?? 0) + 1);
    keys.set(row.deduplicationKey, (keys.get(row.deduplicationKey) ?? 0) + 1);
  }
  const duplicates = new Set(existingKeys);
  for (const row of rows) {
    if (row && ((ids.get(row.sourceId) ?? 0) > 1 || (keys.get(row.deduplicationKey) ?? 0) > 1)) duplicates.add(row.deduplicationKey);
  }
  const counts = { "manual-review": 0, invalid: 0, duplicate: 0, blocked: 0, "no-consent": 0, ineligible: 0 };
  const geography: Record<string, number> = Object.create(null);
  for (const row of rows) {
    if (!row) { counts.invalid++; continue; }
    if(revoked.has(row.deduplicationKey)){counts["no-consent"]++;revokedCount++;continue;}
    const single = reviewPartnerImport([row]).counts;
    const decision = (Object.keys(single) as Decision[]).find(key => single[key] > 0)!;
    const finalDecision = decision === "manual-review" && duplicates.has(row.deduplicationKey) ? "duplicate" : decision;
    counts[finalDecision]++;
    if (finalDecision === "manual-review") {
      const key = municipalityKey(row.city, row.uf);
      geography[key] = (geography[key] ?? 0) + 1;
    }
  }
  return { version: PARTNER_IMPORT_GEOGRAPHY_VERSION, status: "review-only" as const, counts, geography, revokedCount };
}


/**
 * Source-bound staging contract for the Encontrey study (#421).
 * v2 remains available for the previously homologated local review. A source
 * export cannot establish consent for OTI: the operator must supply separately
 * verified, destination-specific consent pairs. This never imports a record.
 */
export const ENCONTREY_REVIEW_VERSION = 3;
export const ENCONTREY_SOURCE_PORTAL = "encontrey" as const;
export type EncontreyReviewAuthorization = Readonly<{
  sourcePortal: typeof ENCONTREY_SOURCE_PORTAL;
  destinationPortal: typeof PARTNER_REVIEW_PORTAL;
  sourceAuthorized: boolean;
  consentPairs: readonly Readonly<{ sourceId: string; deduplicationKey: string }>[];
  revokedKeys: readonly string[];
}>;

export function reviewEncontreyPartnerImport(
  input: unknown,
  municipalities: readonly PartnerMunicipality[],
  authorization: EncontreyReviewAuthorization,
  existingKeys: readonly string[] = [],
) {
  const invalid = { version: ENCONTREY_REVIEW_VERSION, status: "invalid" as const };
  if (
    !input || typeof input !== "object" || Array.isArray(input) ||
    !authorization || authorization.sourcePortal !== ENCONTREY_SOURCE_PORTAL ||
    authorization.destinationPortal !== PARTNER_REVIEW_PORTAL ||
    authorization.sourceAuthorized !== true ||
    !Array.isArray(authorization.consentPairs) || authorization.consentPairs.length > 50000
  ) return invalid;
  const envelope = input as Record<string, unknown>;
  const fields = new Set(["version", "sourcePortal", "destinationPortal", "candidates"]);
  if (
    Object.keys(envelope).some(key => !fields.has(key)) ||
    envelope.version !== ENCONTREY_REVIEW_VERSION ||
    envelope.sourcePortal !== ENCONTREY_SOURCE_PORTAL ||
    envelope.destinationPortal !== PARTNER_REVIEW_PORTAL ||
    !Array.isArray(envelope.candidates) || envelope.candidates.length > 5000
  ) return invalid;
  const consent = new Set<string>();
  for (const pair of authorization.consentPairs) {
    if (
      !pair || typeof pair !== "object" || Array.isArray(pair) ||
      Object.keys(pair).some(key => key !== "sourceId" && key !== "deduplicationKey") ||
      typeof pair.sourceId !== "string" || !opaque.test(pair.sourceId) ||
      typeof pair.deduplicationKey !== "string" || !opaque.test(pair.deduplicationKey)
    ) return invalid;
    consent.add(pair.sourceId + ":" + pair.deduplicationKey);
  }
  const candidates = envelope.candidates.map((row: unknown) => {
    if (!isRow(row)) return row;
    // Preserve malformed rows for v2 validation, and retain duplicate evidence.
    if (typeof row.sourceId !== "string" || typeof row.deduplicationKey !== "string" ||
        typeof row.consentConfirmed !== "boolean") return row;
    return {
      ...row,
      consentConfirmed: row.consentConfirmed && consent.has(row.sourceId + ":" + row.deduplicationKey),
    };
  });
  const reviewed = reviewPartnerImportGeography(
    { version: PARTNER_IMPORT_GEOGRAPHY_VERSION, candidates },
    municipalities,
    existingKeys,
    { portal: PARTNER_REVIEW_PORTAL, revokedKeys: authorization.revokedKeys },
  );
  return { ...reviewed, version: ENCONTREY_REVIEW_VERSION };
}
