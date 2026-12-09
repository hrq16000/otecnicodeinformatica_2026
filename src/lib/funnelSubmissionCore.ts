import { sanitizeUtms, type UtmPayload } from "./utmCapture";
import { LOCALIDADES } from "./bairrosSelect";
import { parseExplicitLocality } from "./geoContext";
import { catalogLocalidadeContext } from "./localidade-filter";
import { normalizeTrackingLabel } from "./trackingTaxonomy";
import { safeTrackingLabel, safeTrackingPath } from "./trackingPrivacy";

export type SubmissionReceipt =
  | { status: "persisted"; leadId: string }
  | { status: "unconfirmed" };

export type SubmissionPayload = {
  /** Opaque UUID, issued for one reviewed attempt; never derived from PII. */
  submissionId: string | undefined;
  sessionId: string;
  equipamento?: string;
  marca?: string;
  sintoma?: string;
  requiresColeta?: boolean;
  minimumAccepted?: boolean;
  ctaLocation?: string;
  waMessage: string;
  /** Locality exactly as shown in the explicitly reviewed form. */
  reviewedLocality?: string;
  /** Captured from a validated public origin when the funnel opens. */
  originPath?: string;
  utms?: UtmPayload;
};

/** In-memory only, by review ID (not by hashes of private messages).
 * A failed or ambiguous attempt can be retried with the same UUID; the
 * existing primary key prevents a second lead even if the first response
 * was lost. A conflict is NOT proof of a successful insert. */
const TTL = 30 * 60 * 1000;

export function makeSubmissionId(): string | undefined {
  try { return globalThis.crypto.randomUUID(); } catch { return undefined; }
}

export function createSubmissionRecorder(
  insert: (payload: SubmissionPayload & { submissionId: string }) => Promise<SubmissionReceipt>,
) {
  const attempts = new Map<string, { promise: Promise<SubmissionReceipt>; expiresAt: number }>();
  return (payload: SubmissionPayload): Promise<SubmissionReceipt> => {
    const id = payload.submissionId;
    if (payload.minimumAccepted !== true || !id || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
      return Promise.resolve({ status: "unconfirmed" });
    // The existing public INSERT limit is not authorization to corrupt the dossier.
    // The caller still retains the full reviewed WhatsApp text on unconfirmed receipt.
    if (!reviewMessageFits(payload.waMessage, payload.ctaLocation)) return Promise.resolve({ status: "unconfirmed" });
    const now = Date.now();
    for (const [key, attempt] of attempts) if (attempt.expiresAt <= now) attempts.delete(key);
    const known = attempts.get(id);
    if (known) return known.promise;
    const promise = Promise.resolve().then(() => insert({ ...payload, submissionId: id })).catch(() => ({ status: "unconfirmed" } as const)).then(receipt => {
      if (receipt.status !== "persisted") attempts.delete(id);
      return receipt;
    });
    attempts.set(id, { promise, expiresAt: now + TTL });
    return promise;
  };
}

const MAX_REVIEW_ROW_LENGTH = 4000;
function reviewTracking(location?: string): string {
  const cta = safeTrackingLabel(location) || "unknown";
  return `\n\n[tracking] cta_location=${cta}; minimum_accepted=true`;
}
export function reviewMessageFits(message: string, location?: string): boolean {
  return (message + reviewTracking(location)).length <= MAX_REVIEW_ROW_LENGTH;
}
function boundedReviewMessage(message: string, location?: string): string {
  if (!reviewMessageFits(message, location)) throw new Error("Reviewed dossier exceeds existing INSERT limit");
  return message + reviewTracking(location);
}

/** Pure projection of the authorized review to the existing lead schema. */
export function buildSubmissionRow(
  payload: SubmissionPayload & { submissionId: string },
  ctx: { route: string; route_family: string; city?: string | null; neighborhood_slug?: string | null; service_slug?: string | null },
  attribution: { journeyId: string; landingRoute?: string },
) {
  // Lead/OS location is the reviewed service locality, NOT the city of
  // the acquisition page. Unknown/free text stays only in the dossier.
  const reviewed = payload.reviewedLocality?.trim() || "";
  const locality = catalogLocalidadeContext(LOCALIDADES, reviewed) ?? parseExplicitLocality(reviewed).locality;
  return {
      id: payload.submissionId,
      session_id: payload.sessionId,
      equipamento: payload.equipamento?.slice(0, 80),
      marca: payload.marca?.slice(0, 120),
      sintoma: payload.sintoma?.slice(0, 120),
      requires_coleta: !!payload.requiresColeta,
      media_paths: [],
      wa_message: boundedReviewMessage(payload.waMessage, payload.ctaLocation),
      origin_route: safeTrackingPath(ctx.route),
      route_family: ctx.route_family,
      city: locality ? normalizeTrackingLabel(locality.city) : null,
      neighborhood_slug: locality?.neighborhood ? normalizeTrackingLabel(locality.neighborhood) : null,
      service_slug: ctx.service_slug ?? null,
      journey_id: attribution.journeyId,
      landing_route: attribution.landingRoute ? safeTrackingPath(attribution.landingRoute) : null,
      ...sanitizeUtms(payload.utms),
  };
}

export function receiptFromInsert(response: { error: unknown }, id: string): SubmissionReceipt {
  return response?.error === null ? { status: "persisted", leadId: id } : { status: "unconfirmed" };
}
