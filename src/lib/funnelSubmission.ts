import { captureUtmsFromUrl, sanitizeUtms } from "./utmCapture";
import { safeTrackingLabel, safeTrackingPath } from "./trackingPrivacy";
import { buildSubmissionRow, createSubmissionRecorder, receiptFromInsert, type SubmissionPayload, type SubmissionReceipt } from "./funnelSubmissionCore";
export { makeSubmissionId } from "./funnelSubmissionCore";
export type { SubmissionPayload, SubmissionReceipt } from "./funnelSubmissionCore";

/** Gera um ID de sessão estável por aba do navegador. */
export function getSessionId(): string {
  try {
    let id = sessionStorage.getItem("funnel_session_id");
    if (!id) {
      id = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem("funnel_session_id", id);
    }
    return id;
  } catch {
    return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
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
