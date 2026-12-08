import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { isQaEvent } from "@/lib/qaExclusion";
import { safeTrackingPath } from "@/lib/trackingPrivacy";
import {
  commercialQuoteHandoffSchema,
  commercialApprovalEvidenceSchema,
  type CommercialQuoteHandoff,
  type CommercialApprovalEvidence,
} from "@/lib/commercialQuoteContract";
export type {
  CommercialQuoteHandoff,
  CommercialApprovalEvidence,
} from "@/lib/commercialQuoteContract";
import { orderMargin } from "./orderProfit";

type LeadRow = Database["public"]["Tables"]["funnel_submissions"]["Row"];
type OrderRow = Database["public"]["Tables"]["ordens_servico"]["Row"];

export type CommercialOrderLead = Pick<
  LeadRow,
  | "id"
  | "created_at"
  | "session_id"
  | "utm_source"
  | "utm_medium"
  | "utm_campaign"
  | "journey_id"
  | "origin_route"
  | "city"
  | "neighborhood_slug"
  | "service_slug"
  | "equipamento"
  | "marca"
  | "sintoma"
  | "requires_coleta"
>;

export type ConfirmedLeadRead =
  | { status: "unconfirmed" }
  | { status: "confirmed"; lead: CommercialOrderLead };

export type CommercialLinkedOrder = Pick<
  OrderRow,
  | "id"
  | "lead_id"
  | "created_at"
  | "updated_at"
  | "status"
  | "protocolo"
  | "etapas"
> &
  Partial<Pick<OrderRow, "valor_cobrado" | "custo_real">>;

/** "absent" is a successful unique-link lookup, never a failed or bounded list read. */
export type CommercialOrderLink =
  | { status: "unknown" | "conflict" | "absent" }
  | { status: "linked"; order: CommercialLinkedOrder };

const uuid = z.string().uuid();
const orderMoneyCents = z.number().int().min(0).max(9_999_999_999);

export interface CommercialOrderInput {
  leadRead: ConfirmedLeadRead;
  orderLink: CommercialOrderLink;
  quote: CommercialQuoteHandoff | null;
  approval: CommercialApprovalEvidence | null;
}

type BlockReason =
  | "lead_unconfirmed"
  | "invalid_lead"
  | "qa_lead"
  | "order_link_unknown"
  | "order_link_conflict"
  | "invalid_quote"
  | "quote_lead_mismatch"
  | "invalid_approval"
  | "approval_quote_mismatch";
function blocked(reason: BlockReason) {
  return { status: "blocked" as const, reason };
}

function recordedCents(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  const cents = Math.round(value * 100);
  return orderMoneyCents.safeParse(cents).success &&
    Math.abs(value - cents / 100) < 1e-8
    ? cents
    : null;
}

function financialSnapshot(order: CommercialLinkedOrder | null) {
  const chargedCents = recordedCents(order?.valor_cobrado);
  const actualCostCents = recordedCents(order?.custo_real);
  const realized =
    chargedCents !== null && actualCostCents !== null
      ? orderMargin(chargedCents / 100, actualCostCents / 100)
      : null;
  return {
    chargedCents, // billed revenue, not cash received
    actualCostCents,
    profitCents:
      realized && chargedCents !== null && actualCostCents !== null
        ? chargedCents - actualCostCents
        : null,
    marginRatio: realized?.margem ?? null,
  };
}

function originPath(path: string | null) {
  if (!path) return null;
  const sanitized = safeTrackingPath(path);
  return sanitized === "/" && path.split(/[?#]/, 1)[0] !== "/"
    ? null
    : sanitized;
}

/** Only explicitly attested existing timeline entries, not a guessed milestone
 * from the current status, message, lead status or click. No timeline text is returned. */
function lifecycle(order: CommercialLinkedOrder | null, leadCreatedAt: string) {
  const confirmed = new Set<string>();
  if (order && Array.isArray(order.etapas)) {
    for (const step of order.etapas) {
      if (
        !step ||
        typeof step !== "object" ||
        Array.isArray(step) ||
        step.confirmed_by_operator !== true ||
        typeof step.status !== "string" ||
        typeof step.at !== "string"
      )
        continue;
      const at = Date.parse(step.at);
      // The reception event is assembled immediately before the INSERT timestamp.
      const lowerBound =
        step.status === "recebida" ? leadCreatedAt : order.created_at;
      if (
        Number.isFinite(at) &&
        at >= Date.parse(lowerBound) &&
        at <= Date.parse(order.updated_at)
      )
        confirmed.add(step.status);
    }
  }
  return {
    receiptConfirmed: confirmed.has("recebida"),
    evaluationStarted:
      confirmed.has("em_triagem") || confirmed.has("em_laboratorio"),
    proposalPresented: confirmed.has("aguardando_aprovacao"),
    executionConfirmed: confirmed.has("pronta") || confirmed.has("entregue"),
  };
}

function baseReview(
  lead: CommercialOrderLead,
  order: CommercialLinkedOrder | null,
) {
  return {
    status: "review" as const,
    leadId: lead.id,
    orderLink: order
      ? {
          status: "linked" as const,
          orderId: order.id,
          expectedUpdatedAt: order.updated_at,
          protocol: order.protocolo,
          orderStatus: order.status,
        }
      : { status: "absent" as const },
    context: {
      journeyId: lead.journey_id,
      originRoute: originPath(lead.origin_route),
      city: lead.city,
      neighborhoodSlug: lead.neighborhood_slug,
      serviceSlug: lead.service_slug,
      equipment: lead.equipamento,
      brand: lead.marca,
      symptom: lead.sintoma,
      requiresCollection: lead.requires_coleta,
    },
    lifecycle: lifecycle(order, lead.created_at),
    financial: financialSnapshot(order),
    quote: null as CommercialQuoteHandoff | null,
    approval: null as CommercialApprovalEvidence | null,
  };
}

export type CommercialReview = ReturnType<typeof baseReview>;
export type CommercialOrderReview =
  CommercialReview | ReturnType<typeof blocked>;

/** Apply only a canonical local evaluation to the fresh authenticated snapshot.
 * This function cannot authorize, persist, create, charge or confirm an order. */
export function applyCommercialQuote(
  review: CommercialReview,
  handoff: CommercialQuoteHandoff | null,
  evidence: CommercialApprovalEvidence | null,
): CommercialOrderReview {
  const parsed =
    handoff === null ? null : commercialQuoteHandoffSchema.safeParse(handoff);
  if (parsed && !parsed.success) return blocked("invalid_quote");
  const quote = parsed?.data ?? null;
  if (quote && quote.leadId !== review.leadId)
    return blocked("quote_lead_mismatch");
  const projected =
    evidence === null
      ? null
      : commercialApprovalEvidenceSchema.safeParse(evidence);
  if (projected && !projected.success) return blocked("invalid_approval");
  const approval = projected?.data ?? null;
  if (
    approval &&
    (!quote ||
      approval.leadId !== review.leadId ||
      approval.revisionId !== quote.revisionId)
  )
    return blocked("approval_quote_mismatch");
  return { ...review, quote, approval };
}

/** Private projection only, AFTER role-checked lead and unique-link reads. */
export function prepareCommercialOrderReview(
  input: CommercialOrderInput,
): CommercialOrderReview {
  if (input.leadRead.status !== "confirmed") return blocked("lead_unconfirmed");
  const lead = input.leadRead.lead;
  if (
    !uuid.safeParse(lead.id).success ||
    !Number.isFinite(Date.parse(lead.created_at))
  )
    return blocked("invalid_lead");
  if (isQaEvent(lead)) return blocked("qa_lead");
  const link = input.orderLink;
  if (link.status === "conflict") return blocked("order_link_conflict");
  if (link.status !== "absent" && link.status !== "linked")
    return blocked("order_link_unknown");
  const order = link.status === "linked" ? link.order : null;
  if (
    order &&
    (order.lead_id !== lead.id ||
      !uuid.safeParse(order.id).success ||
      !Number.isFinite(Date.parse(order.created_at)) ||
      Date.parse(order.created_at) < Date.parse(lead.created_at) ||
      !Number.isFinite(Date.parse(order.updated_at)) ||
      Date.parse(order.updated_at) < Date.parse(order.created_at))
  )
    return blocked("order_link_conflict");
  return applyCommercialQuote(
    baseReview(lead, order),
    input.quote,
    input.approval,
  );
}
