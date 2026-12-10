import { captureUtmsFromUrl, sanitizeUtms } from "./utmCapture";
import { safeTrackingLabel, safeTrackingPath } from "./trackingPrivacy";
import { buildSubmissionRow, createSubmissionRecorder, receiptFromInsert, type SubmissionPayload, type SubmissionReceipt } from "./funnelSubmissionCore";
export { makeSubmissionId } from "./funnelSubmissionCore";
export type { SubmissionPayload, SubmissionReceipt } from "./funnelSubmissionCore";

// An opaque, alphabetic encoding of 128 random bits cannot collide with the
// numeric PII heuristic. Do not exempt session IDs from the privacy filter.
const SESSION_KEY = "funnel_session_id";
const SESSION_ALPHABET = "abcdefghijklmnop";
let volatileSessionId: string | undefined;

function newSessionId(): string {
  const bytes = new Uint8Array(16);
  try {
    globalThis.crypto.getRandomValues(bytes);
  } catch {
    // Same non-authentication purpose as the legacy random ID.
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let id = "s_";
  for (const byte of bytes) {
    id += SESSION_ALPHABET[byte >>> 4] + SESSION_ALPHABET[byte & 15];
  }
  return id;
}

/** Gera um ID de sessão estável por aba do navegador. */
export function getSessionId(): string {
  // Never share an in-memory browser session with SSR requests.
  if (typeof window === "undefined") return newSessionId();
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    // Preserve already valid legacy/opaque IDs. Rotate malformed or
    // privacy-filtered values rather than forwarding or transforming them.
    if (stored && safeTrackingLabel(stored, 80)) {
      volatileSessionId = undefined;
      return stored;
    }
    const id = volatileSessionId ?? newSessionId();
    volatileSessionId = id;
    sessionStorage.setItem(SESSION_KEY, id);
    volatileSessionId = undefined;
    return id;
  } catch {
    // Storage restrictions must not split a pair of events or block triage.
    return (volatileSessionId ??= newSessionId());
  }
}

async function insertSubmission(payload: SubmissionPayload & { submissionId: string }): Promise<SubmissionReceipt> {
  const utm = sanitizeUtms(payload.utms ?? captureUtmsFromUrl());
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { buildRouteContext, getJourneyId, readTouchpoint } = await import("@/lib/analyticsContract");
    const ctx = buildRouteContext(payload.originPath || "/unknown");
    // Anonymous INSERT only: do not request RETURNING or read the lead.
    // UUID is the existing primary key used by authorized OS conversion.
    const row = buildSubmissionRow({ ...payload, utms: utm }, ctx, {
      journeyId: getJourneyId(),
      landingRoute: readTouchpoint("first") ? safeTrackingPath(readTouchpoint("first")?.landing_route) : undefined,
    });
    const query = supabase.from("funnel_submissions").insert(row);
    const response = await query.abortSignal(controller.signal);
    const receipt = receiptFromInsert(response, payload.submissionId);
    if (receipt.status !== "persisted") return receipt;

    // The receipt reflects the INSERT acknowledgement, independent of
    // analytics availability. Never serialize the ID or dossier to analytics.
    void (async () => {
      try {
        if (payload.equipamento === "descricao_ia") {
          window.__lovableEvents?.track?.("project.problem_description_submitted", {
            route_family: ctx.route_family,
          });
        }
        const { track } = await import("@/lib/funnelAnalytics");
        track("generate_lead", {
          status_atendimento: "novo",
          equipamento: payload.equipamento?.slice(0, 80),
          route_family: ctx.route_family,
          cta_location: safeTrackingLabel(payload.ctaLocation) || "unknown",
          neighborhood_slug: ctx.neighborhood_slug ?? undefined,
          city: ctx.city ?? undefined,
          service_slug: ctx.service_slug ?? undefined,
        });
      } catch { /* analytics é best-effort */ }
    })();
    return receipt;
  } catch {
    // A transport failure may still have committed. Do not claim success
    // or absence; retry only the same UUID under the same review.
    return { status: "unconfirmed" };
  } finally {
    clearTimeout(timer);
  }
}

export const recordSubmission = createSubmissionRecorder(insertSubmission);
