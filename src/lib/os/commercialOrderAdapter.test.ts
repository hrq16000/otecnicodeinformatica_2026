import { describe, expect, it } from "vitest";
import {
  prepareCommercialOrderReview,
  type CommercialOrderInput,
  type CommercialOrderLead,
  type CommercialQuoteHandoff,
  type CommercialApprovalEvidence,
} from "./commercialOrderAdapter";

const leadId = "10000000-0000-4000-8000-000000000001";
const revisionId = "10000000-0000-4000-8000-000000000002";
const orderId = "10000000-0000-4000-8000-000000000003";
const evidenceId = "10000000-0000-4000-8000-000000000004";
const otherId = "10000000-0000-4000-8000-000000000005";
const lead: CommercialOrderLead = {
  id: leadId,
  created_at: "2026-12-01T14:00:00Z",
  session_id: "synthetic-session",
  utm_source: "catalogo",
  utm_medium: null,
  utm_campaign: null,
  journey_id: "synthetic-journey",
  origin_route: "/servicos/sintetico",
  city: "curitiba",
  neighborhood_slug: "centro",
  service_slug: "sintetico",
  equipamento: "notebook",
  marca: "marca sintética",
  sintoma: "sintoma sintético",
  requires_coleta: false,
};
// Values below are synthetic arithmetic fixtures, not price policy.
const quote: CommercialQuoteHandoff = {
  leadId, revisionId,
  service: "serviço sintético",
  equipment: "notebook",
  modality: "presencial",
  complexity: "avaliação",
  reference: { kind: "estimate", amountCents: 12_345 },
  items: [
    { code: "labor", label: "Mão de obra", referenceCents: 12_345 },
    { code: "parts", label: "Peças", referenceCents: null },
  ],
  conditions: ["condição sintética"],
  pending: ["peça a identificar"],
  assessmentReasons: [],
};
const approval: CommercialApprovalEvidence = {
  leadId, revisionId, evidenceId, amountCents: 14_000,
};
const linkedOrder = {
  id: orderId,
  lead_id: leadId,
  created_at: "2026-12-01T15:00:00Z",
  updated_at: "2026-12-01T16:00:00Z",
  valor_cobrado: 150.25,
  custo_real: 60.10,
};
const input = (overrides: Partial<CommercialOrderInput> = {}): CommercialOrderInput => ({
  leadRead: { status: "confirmed", lead },
  orderLink: { status: "absent" },
  quote,
  approval: null,
  ...overrides,
});
function review(value = input()) {
  const result = prepareCommercialOrderReview(value);
  if (result.status !== "review") throw new Error(result.reason);
  return result;
}

describe("continuidade privada do orçamento na operação da OS", () => {
  it("reaproveita apenas o contexto do lead persistido, sem inferir ordem ou aprovação", () => {
    const result = review();
    expect(result).toEqual({
      status: "review",
      leadId,
      orderLink: { status: "absent" },
      context: {
        journeyId: "synthetic-journey",
        originRoute: "/servicos/sintetico",
        city: "curitiba",
        neighborhoodSlug: "centro",
        serviceSlug: "sintetico",
        equipment: "notebook",
        brand: "marca sintética",
        symptom: "sintoma sintético",
        requiresCollection: false,
      },
      quote,
      approval: null,
      financial: {
        chargedCents: null, actualCostCents: null, profitCents: null, marginRatio: null,
      },
    });
    expect(result).not.toHaveProperty("confirmed");
    expect(result).not.toHaveProperty("patch");
    expect(result).not.toHaveProperty("orderId");
    expect(result).not.toHaveProperty("valor_cobrado");
  });

  it("preserva desconhecidos e a coleta, sem usar o município da página como endereço", () => {
    const result = review(input({
      leadRead: { status: "confirmed", lead: {
        ...lead, journey_id: null, city: null, neighborhood_slug: null,
        service_slug: null, origin_route: "/curitiba?email=fixture%40example.invalid",
        requires_coleta: true, equipamento: null, marca: null, sintoma: null,
      } },
      quote: null,
    }));
    expect(result.context).toEqual({
      journeyId: null, originRoute: "/curitiba", city: null, neighborhoodSlug: null,
      serviceSlug: null, equipment: null, brand: null, symptom: null, requiresCollection: true,
    });
    expect(result.quote).toBeNull();
  });

  it.each([null, "https://example.invalid/private", "//example.invalid/os", "/admin/short-private-id"] as const)(
    "não divulga origem privada ou ambígua: %s", (origin_route) => {
      const result = review(input({ leadRead: { status: "confirmed", lead: { ...lead, origin_route } } }));
      expect(result.context.originRoute).toBe(origin_route?.startsWith("/admin/") ? "/admin" : null);
    },
  );

  it.each([
    { kind: "initial", amountCents: 5000 },
    { kind: "estimate", amountCents: 5000 },
    { kind: "assessment_required", amountCents: null },
  ] satisfies CommercialQuoteHandoff["reference"][])(
    "mantém a natureza da referência %s sem converter estimativa em receita", (reference) => {
      const result = review(input({ quote: { ...quote, reference } }));
      expect(result.quote?.reference).toEqual(reference);
      expect(result.quote?.items[1].referenceCents).toBeNull();
      expect(result.approval).toBeNull();
      expect(result.financial.chargedCents).toBeNull();
      expect(result.financial.actualCostCents).toBeNull();
    },
  );

  it("não usa confirmação de recebimento ou aprovação como cobrança", () => {
    const result = review(input({ approval }));
    expect(result.quote?.reference.amountCents).toBe(12_345);
    expect(result.approval?.amountCents).toBe(14_000);
    expect(result.financial).toEqual({
      chargedCents: null, actualCostCents: null, profitCents: null, marginRatio: null,
    });
    expect(result.orderLink.status).toBe("absent");
  });

  it("reusa a OS explicitamente vinculada e separa valor estimado, aprovado, cobrado e custo real", () => {
    const result = review(input({ orderLink: { status: "linked", order: linkedOrder }, approval }));
    expect(result.orderLink).toEqual({ status: "linked", orderId, expectedUpdatedAt: linkedOrder.updated_at });
    expect(result.quote?.reference.amountCents).toBe(12_345);
    expect(result.approval?.amountCents).toBe(14_000);
    expect(result.financial).toEqual({
      chargedCents: 15_025, actualCostCents: 6_010, profitCents: 9_015, marginRatio: 9_015 / 15_025,
    });
    expect(result.financial).not.toHaveProperty("paid");
    expect(review(input({ orderLink: { status: "linked", order: linkedOrder } })).approval).toBeNull();
  });

  it.each([null, undefined, -1, Infinity, NaN, 0.001, 100_000_000])(
    "não converte custo ou cobrança ausente, inválido ou fracionário em zero (%s)", (value) => {
      const cost = review(input({
        orderLink: { status: "linked", order: { ...linkedOrder, custo_real: value } },
      })).financial;
      expect(cost).toEqual({ chargedCents: 15_025, actualCostCents: null, profitCents: null, marginRatio: null });
      const revenue = review(input({
        orderLink: { status: "linked", order: { ...linkedOrder, valor_cobrado: value } },
      })).financial;
      expect(revenue).toEqual({ chargedCents: null, actualCostCents: 6_010, profitCents: null, marginRatio: null });
    },
  );

  it("mantém zero registrado e margem negativa sem inventar pagamento", () => {
    const financial = (valor_cobrado: number, custo_real: number) => review(input({
      orderLink: { status: "linked", order: { ...linkedOrder, valor_cobrado, custo_real } },
    })).financial;
    expect(financial(0, 0.2)).toEqual({ chargedCents: 0, actualCostCents: 20, profitCents: -20, marginRatio: null });
    expect(financial(0.1, 0.2)).toEqual({ chargedCents: 10, actualCostCents: 20, profitCents: -10, marginRatio: -1 });
    expect(financial(0.3, 0)).toEqual({ chargedCents: 30, actualCostCents: 0, profitCents: 30, marginRatio: 1 });
  });

  it("bloqueia lead não confirmado, inválido, QA e legado pré-baseline", () => {
    expect(prepareCommercialOrderReview(input({ leadRead: { status: "unconfirmed" } }))).toEqual({ status: "blocked", reason: "lead_unconfirmed" });
    for (const invalid of [{ id: "invalid" }, { created_at: "invalid" }]) {
      expect(prepareCommercialOrderReview(input({ leadRead: { status: "confirmed", lead: { ...lead, ...invalid } } }))).toEqual({ status: "blocked", reason: "invalid_lead" });
    }
    for (const qa of [{ utm_source: "qa" }, { utm_medium: "qa" }, { utm_campaign: "measurement_final" }, { created_at: "2026-08-01T00:00:00Z" }]) {
      expect(prepareCommercialOrderReview(input({ leadRead: { status: "confirmed", lead: { ...lead, ...qa } } }))).toEqual({ status: "blocked", reason: "qa_lead" });
    }
  });

  it("falha fechada ao desconhecer o vínculo ou encontrar conflito, sem sugerir nova ordem", () => {
    expect(prepareCommercialOrderReview(input({ orderLink: { status: "unknown" } }))).toEqual({ status: "blocked", reason: "order_link_unknown" });
    expect(prepareCommercialOrderReview(input({ orderLink: { status: "unexpected" } as unknown as CommercialOrderInput["orderLink"] }))).toEqual({ status: "blocked", reason: "order_link_unknown" });
    expect(prepareCommercialOrderReview(input({ orderLink: { status: "conflict" } }))).toEqual({ status: "blocked", reason: "order_link_conflict" });
    for (const invalid of [{ lead_id: otherId }, { lead_id: null }, { created_at: "2026-11-01T00:00:00Z" }, { updated_at: "invalid" }, { updated_at: "2026-12-01T14:30:00Z" }, { id: "invalid" }]) {
      expect(prepareCommercialOrderReview(input({ orderLink: { status: "linked", order: { ...linkedOrder, ...invalid } } }))).toEqual({ status: "blocked", reason: "order_link_conflict" });
    }
  });

  it("rejeita orçamento de outro lead e aprovação ausente de revisão ou de revisão antiga", () => {
    expect(prepareCommercialOrderReview(input({ quote: { ...quote, leadId: otherId } }))).toEqual({ status: "blocked", reason: "quote_lead_mismatch" });
    for (const mismatch of [
      { quote: null, approval },
      { approval: { ...approval, leadId: otherId } },
      { approval: { ...approval, revisionId: otherId } },
    ]) expect(prepareCommercialOrderReview(input(mismatch))).toEqual({ status: "blocked", reason: "approval_quote_mismatch" });
    expect(prepareCommercialOrderReview(input({ approval: { ...approval, evidenceId: "" } }))).toEqual({ status: "blocked", reason: "invalid_approval" });
  });

  it.each([-1, 0.01, Infinity, NaN, 10_000_000_000])("rejeita centavos inválidos do motor e da aprovação (%s)", amount => {
    expect(prepareCommercialOrderReview(input({ quote: { ...quote, reference: { kind: "estimate", amountCents: amount } } }))).toEqual({ status: "blocked", reason: "invalid_quote" });
    expect(prepareCommercialOrderReview(input({ quote: { ...quote, items: [{ code: "x", label: "x", referenceCents: amount }] } }))).toEqual({ status: "blocked", reason: "invalid_quote" });
    expect(prepareCommercialOrderReview(input({ approval: { ...approval, amountCents: amount } }))).toEqual({ status: "blocked", reason: "invalid_approval" });
  });

  it("projeta os campos explícitos, sem copiar mensagens, contato, UTMs ou payloads de mutação", () => {
    const privateValue = "PII_SENTINEL_FIXTURE";
    const privateLead = { ...lead, wa_message: privateValue, notas_admin: privateValue, utm_content: privateValue, utm_term: privateValue };
    const privateOrder = { ...linkedOrder, cliente_nome: privateValue, telefone: privateValue, observacoes_publicas: privateValue };
    const privateQuote = {
      ...quote, name: privateValue, wa_message: privateValue,
      reference: { ...quote.reference, extra: privateValue },
      items: quote.items.map(item => ({ ...item, extra: privateValue })),
    };
    const privateApproval = { ...approval, customer: privateValue };
    const result = review(input({
      leadRead: { status: "confirmed", lead: privateLead },
      orderLink: { status: "linked", order: privateOrder }, quote: privateQuote, approval: privateApproval,
    }));
    expect(JSON.stringify(result)).not.toContain(privateValue);
    expect(result.quote).toEqual(quote);
    expect(result.approval).toEqual(approval);
    expect(JSON.stringify(result)).not.toContain("synthetic-session");
  });

  it("repetição é determinística e revisão não altera os objetos de origem", () => {
    const request = input({ orderLink: { status: "linked", order: linkedOrder }, approval });
    const before = structuredClone(request);
    const first = review(request);
    const second = review(request);
    expect(first).toEqual(second);
    expect(request).toEqual(before);
    first.quote?.items.splice(0, 1);
    expect(request).toEqual(before);
    expect(review(request)).toEqual(second);
  });
});
