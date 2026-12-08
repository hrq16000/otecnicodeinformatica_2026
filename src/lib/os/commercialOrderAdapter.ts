import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { isQaEvent } from "@/lib/qaExclusion";
import { safeTrackingPath } from "@/lib/trackingPrivacy";
import { orderMargin } from "./orderProfit";

type LeadRow = Database["public"]["Tables"]["funnel_submissions"]["Row"];
type OrderRow = Database["public"]["Tables"]["ordens_servico"]["Row"];

// Same identity and operational context selected by createSeoOrder. QA fields
// are read for exclusion only. Never copy the WhatsApp dossier or contact data.
export type CommercialOrderLead = Pick<LeadRow,
  "id" | "created_at" | "session_id" | "utm_source" | "utm_medium" | "utm_campaign" |
  "journey_id" | "origin_route" | "city" | "neighborhood_slug" | "service_slug" |
  "equipamento" | "marca" | "sintoma" | "requires_coleta">;

export type ConfirmedLeadRead =
  | { status: "unconfirmed" }
  | { status: "confirmed"; lead: CommercialOrderLead };

type LinkedOrder = Pick<OrderRow, "id" | "lead_id" | "created_at" | "updated_at"> &
  Partial<Pick<OrderRow, "valor_cobrado" | "custo_real">>;

/** "absent" means a successful, unique-link lookup, never a failed read. */
export type CommercialOrderLink =
  | { status: "unknown" | "conflict" | "absent" }
  | { status: "linked"; order: LinkedOrder };

const uuid = z.string().uuid();
const moneyCents = z.number().int().min(0).max(9_999_999_999);
const label = z.string().min(1);
const commercialReference = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("initial"), amountCents: moneyCents }),
  z.object({ kind: z.literal("estimate"), amountCents: moneyCents }),
  z.object({ kind: z.literal("assessment_required"), amountCents: z.null() }),
]);

// Normalized handoff for the future F1 motor; NOT another price engine.
// The caller supplies the motor's canonical labels, items and reasons (no
// customer's free-text message). A review revision is explicitly bound to the
// persisted lead by the authorized caller, not guessed from the journey.
// Zod projects only these fields, including nested items and references.
const quoteSchema = z.object({
  leadId: uuid,
  revisionId: uuid,
  service: label,
  equipment: label.nullable(),
  modality: label.nullable(),
  complexity: label.nullable(),
  reference: commercialReference,
  items: z.array(z.object({ code: label, label, referenceCents: moneyCents.nullable() })),
  conditions: z.array(label),
  pending: z.array(label),
  assessmentReasons: z.array(label),
});
export type CommercialQuoteHandoff = z.infer<typeof quoteSchema>;

// An independent, verified customer approval may be projected here later.
// There is no such fact in the current lead/OS creation receipt. Never
// construct this evidence from an estimate, checkbox of reception or status.
const approvalSchema = z.object({
  leadId: uuid,
  revisionId: uuid,
  evidenceId: uuid,
  amountCents: moneyCents,
});
export type CommercialApprovalEvidence = z.infer<typeof approvalSchema>;

export interface CommercialOrderInput {
  leadRead: ConfirmedLeadRead;
  orderLink: CommercialOrderLink;
  quote: CommercialQuoteHandoff | null;
  approval: CommercialApprovalEvidence | null;
}

type BlockReason = "lead_unconfirmed" | "invalid_lead" | "qa_lead" |
  "order_link_unknown" | "order_link_conflict" | "invalid_quote" |
  "quote_lead_mismatch" | "invalid_approval" | "approval_quote_mismatch";

function blocked(reason: BlockReason) {
  return { status: "blocked" as const, reason };
}

function recordedCents(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  const cents = Math.round(value * 100);
  return moneyCents.safeParse(cents).success && Math.abs(value - cents / 100) < 1e-8
    ? cents : null;
}

function financialSnapshot(order: LinkedOrder | null) {
  const chargedCents = recordedCents(order?.valor_cobrado);
  const actualCostCents = recordedCents(order?.custo_real);
  // Same margin definition as the existing operational dashboard.
  const realized = chargedCents !== null && actualCostCents !== null
    ? orderMargin(chargedCents / 100, actualCostCents / 100) : null;
  return {
    chargedCents, // recorded billed revenue, not evidence of cash/payment
    actualCostCents,
    profitCents: realized && chargedCents !== null && actualCostCents !== null
      ? chargedCents - actualCostCents : null,
    marginRatio: realized?.margem ?? null,
  };
}

function originPath(path: string | null) {
  if (!path) return null;
  const sanitized = safeTrackingPath(path);
  return sanitized === "/" && path.split(/[?#]/, 1)[0] !== "/" ? null : sanitized;
}

/**
 * Private administrative review only. Call AFTER the existing authenticated,
 * role-checked lead and unique-link reads. This pure adapter authenticates
 * nobody: its input discriminants describe verified facts, not client claims.
 * It never returns a createSeoOrder/editOrder payload, issues an ID, confirms
 * an order, records approval, charges, writes, logs or emits analytics.
 */
export function prepareCommercialOrderReview(input: CommercialOrderInput) {
  if (input.leadRead.status !== "confirmed") return blocked("lead_unconfirmed");
  const lead = input.leadRead.lead;
  if (!uuid.safeParse(lead.id).success || !Number.isFinite(Date.parse(lead.created_at)))
    return blocked("invalid_lead");
  if (isQaEvent(lead)) return blocked("qa_lead");

  const link = input.orderLink;
  if (link.status === "conflict") return blocked("order_link_conflict");
  if (link.status !== "absent" && link.status !== "linked") return blocked("order_link_unknown");
  const order = link.status === "linked" ? link.order : null;
  if (order && (
    order.lead_id !== lead.id || !uuid.safeParse(order.id).success ||
    !Number.isFinite(Date.parse(order.created_at)) ||
    Date.parse(order.created_at) < Date.parse(lead.created_at) ||
    !Number.isFinite(Date.parse(order.updated_at)) ||
    Date.parse(order.updated_at) < Date.parse(order.created_at)
  )) return blocked("order_link_conflict");

  const projectedQuote = input.quote === null ? null : quoteSchema.safeParse(input.quote);
  if (projectedQuote && !projectedQuote.success) return blocked("invalid_quote");
  const quote = projectedQuote?.data ?? null;
  if (quote && quote.leadId !== lead.id) return blocked("quote_lead_mismatch");

  const projectedApproval = input.approval === null ? null : approvalSchema.safeParse(input.approval);
  if (projectedApproval && !projectedApproval.success) return blocked("invalid_approval");
  const approval = projectedApproval?.data ?? null;
  if (approval && (!quote || approval.leadId !== lead.id || approval.revisionId !== quote.revisionId))
    return blocked("approval_quote_mismatch");

  return {
    status: "review" as const,
    // Keep the established link identity; no inferred OS from a click, name,
    // journey, matching symptoms, or a locally generated order identifier.
    leadId: lead.id,
    orderLink: order
      ? { status: "linked" as const, orderId: order.id, expectedUpdatedAt: order.updated_at }
      : { status: "absent" as const },
    // This context is private, like the existing lead -> OS projection.
    // No reclassification of locality, service or modality from free text.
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
    quote,
    approval,
    financial: financialSnapshot(order),
  };
}

export type CommercialOrderReview = ReturnType<typeof prepareCommercialOrderReview>;
