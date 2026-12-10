import { describe, expect, it } from "vitest";
import {
  estimateTechnicalBudget,
  type PriceReference,
} from "@/lib/technicalBudget";
import {
  createCommercialQuoteHandoff,
  MAX_REFERENCE_CENTS,
} from "@/lib/commercialQuoteContract";
import {
  prepareCommercialOrderReview,
  applyCommercialQuote,
  type CommercialOrderInput,
  type CommercialOrderLead,
  type CommercialQuoteHandoff,
  type CommercialApprovalEvidence,
  type CommercialLinkedOrder,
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
  origin_route: "/servicos/formatacao",
  city: "curitiba",
  neighborhood_slug: "centro",
  service_slug: "formatacao",
  equipamento: "notebook",
  marca: "marca sintética",
  sintoma: "sintoma sintético",
  requires_coleta: false,
};
const budget = estimateTechnicalBudget({
  serviceId: "formatacao",
  kind: "initial-visit",
  equipment: "notebook",
  complexity: "simple",
  modality: "visita",
  coverage: "own-operation",
  localMinute: 660,
  emergency: false,
  specialDay: false,
  equipmentWorks: true,
  compatibleScopeConfirmed: true,
  plannedMinutes: 20,
  distanceKm: 5,
  standardTravelConfirmed: true,
  parts: "not-needed",
  materials: "not-needed",
  consumables: "not-needed",
  risk: "ordinary",
});
const quote = createCommercialQuoteHandoff(budget, { leadId, revisionId });
const approval: CommercialApprovalEvidence = {
  leadId,
  revisionId,
  evidenceId,
  amountCents: 14_000,
};
const linkedOrder: CommercialLinkedOrder = {
  id: orderId,
  lead_id: leadId,
  created_at: "2026-12-01T15:00:00Z",
  updated_at: "2026-12-01T16:00:00Z",
  status: "em_reparo",
  protocolo: "OS-SINTETICA",
  etapas: [],
  valor_cobrado: 150.25,
  custo_real: 60.1,
};
const input = (
  overrides: Partial<CommercialOrderInput> = {},
): CommercialOrderInput => ({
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

describe("adaptador de orçamento F1 e revisão administrativa", () => {
  it("reaproveita o lead persistido sem criar OS, cobrança ou aprovação", () => {
    const result = review();
    expect(result).toMatchObject({
      status: "review",
      leadId,
      orderLink: { status: "absent" },
      context: {
        journeyId: "synthetic-journey",
        originRoute: "/servicos/formatacao",
        city: "curitiba",
        neighborhoodSlug: "centro",
        serviceSlug: "formatacao",
        equipment: "notebook",
        brand: "marca sintética",
        symptom: "sintoma sintético",
        requiresCollection: false,
      },
      quote,
      approval: null,
      financial: {
        chargedCents: null,
        actualCostCents: null,
        profitCents: null,
        marginRatio: null,
      },
      lifecycle: {
        receiptConfirmed: false,
        evaluationStarted: false,
        proposalPresented: false,
        executionConfirmed: false,
      },
    });
    expect(result.quote).toEqual(quote);
    for (const key of [
      "confirmed",
      "patch",
      "orderId",
      "valor_cobrado",
      "total",
    ])
      expect(result).not.toHaveProperty(key);
  });
  it("preserva desconhecidos e coleta sem inferir município da landing", () => {
    const result = review(
      input({
        leadRead: {
          status: "confirmed",
          lead: {
            ...lead,
            journey_id: null,
            city: null,
            neighborhood_slug: null,
            service_slug: null,
            origin_route: "/curitiba?email=fixture%40example.invalid",
            requires_coleta: true,
            equipamento: null,
            marca: null,
            sintoma: null,
          },
        },
        quote: null,
      }),
    );
    expect(result.context).toEqual({
      journeyId: null,
      originRoute: "/curitiba",
      city: null,
      neighborhoodSlug: null,
      serviceSlug: null,
      equipment: null,
      brand: null,
      symptom: null,
      requiresCollection: true,
    });
    expect(result.quote).toBeNull();
  });
  it.each([
    null,
    "https://example.invalid/private",
    "//example.invalid/os",
    "/admin/short-private-id",
  ] as const)("não divulga origem privada ou ambígua: %s", (origin_route) => {
    expect(
      review(
        input({
          leadRead: { status: "confirmed", lead: { ...lead, origin_route } },
        }),
      ).context.originRoute,
    ).toBe(origin_route?.startsWith("/admin/") ? "/admin" : null);
  });
  const references: Array<PriceReference | null> = [
    null,
    { kind: "starting", amountCents: 5000 },
    { kind: "minimum", amountCents: 5000 },
    { kind: "diagnosis", amountCents: 5000 },
    { kind: "travel", amountCents: 5000 },
    { kind: "initial-window", amountCents: 5000, unitMinutes: 20 },
    { kind: "hourly", amountCents: 5000, unitMinutes: 60 },
    {
      kind: "hourly-range",
      minAmountCents: 5000,
      maxAmountCents: 9000,
      unitMinutes: 60,
    },
  ];
  it.each(references)(
    "preserva referência %j e sua unidade, sem inferir cobrança",
    (reference) => {
      const result = review(
        input({
          quote: {
            ...quote,
            reference,
            status: reference ? "reference" : "manual-assessment",
            manualReasons: reference
              ? []
              : [{ code: "service", message: "Confirmar serviço" }],
            items: budget.items.map((item, i) =>
              i === 0
                ? {
                    ...item,
                    reference,
                    status: reference ? "reference" : "manual",
                  }
                : item,
            ),
          },
        }),
      );
      expect(result.quote?.reference).toEqual(reference);
      expect(result.quote?.items[0].reference).toEqual(reference);
      expect(result.approval).toBeNull();
      expect(result.financial.chargedCents).toBeNull();
    },
  );
  it("preserva motivos tipados, mínimos, itens independentes e avaliação manual do motor real", () => {
    const manual = estimateTechnicalBudget({
      serviceId: "conserto-impressora-3d",
      equipment: "impressora-3d",
      kind: "specialized",
      modality: "bancada",
      coverage: "own-operation",
      complexity: "complex",
    });
    const result = review(
      input({
        quote: createCommercialQuoteHandoff(manual, { leadId, revisionId }),
      }),
    );
    expect(manual.status).toBe("manual-assessment");
    expect(result.quote).toEqual({ ...manual, leadId, revisionId });
    expect(result.quote?.manualReasons.length).toBeGreaterThan(0);
  });
  it("aprovação separada não cria OS e não se torna cobrança", () => {
    const result = review(input({ approval }));
    expect(result.approval?.amountCents).toBe(14_000);
    expect(result.financial).toEqual({
      chargedCents: null,
      actualCostCents: null,
      profitCents: null,
      marginRatio: null,
    });
    expect(result.orderLink.status).toBe("absent");
  });
  it("separa cotação, aprovação, cobrança, custo e margem; não presume pagamento", () => {
    const result = review(
      input({ orderLink: { status: "linked", order: linkedOrder }, approval }),
    );
    expect(result.orderLink).toEqual({
      status: "linked",
      orderId,
      expectedUpdatedAt: linkedOrder.updated_at,
      protocol: linkedOrder.protocolo,
      orderStatus: linkedOrder.status,
    });
    expect(result.quote).toEqual(quote);
    expect(result.approval?.amountCents).toBe(14_000);
    expect(result.financial).toEqual({
      chargedCents: 15025,
      actualCostCents: 6010,
      profitCents: 9015,
      marginRatio: 9015 / 15025,
    });
    expect(result.financial).not.toHaveProperty("paid");
    expect(
      review(input({ orderLink: { status: "linked", order: linkedOrder } }))
        .approval,
    ).toBeNull();
    expect(result.lifecycle.executionConfirmed).toBe(false);
  });
  it.each([null, undefined, -1, Infinity, NaN, 0.001, 100_000_000])(
    "não converte ausente/inválido em zero (%s)",
    (value) => {
      expect(
        review(
          input({
            orderLink: {
              status: "linked",
              order: { ...linkedOrder, custo_real: value },
            },
          }),
        ).financial,
      ).toEqual({
        chargedCents: 15025,
        actualCostCents: null,
        profitCents: null,
        marginRatio: null,
      });
      expect(
        review(
          input({
            orderLink: {
              status: "linked",
              order: { ...linkedOrder, valor_cobrado: value },
            },
          }),
        ).financial,
      ).toEqual({
        chargedCents: null,
        actualCostCents: 6010,
        profitCents: null,
        marginRatio: null,
      });
    },
  );
  it("zero registrado e margem negativa continuam válidos", () => {
    const financial = (valor_cobrado: number, custo_real: number) =>
      review(
        input({
          orderLink: {
            status: "linked",
            order: { ...linkedOrder, valor_cobrado, custo_real },
          },
        }),
      ).financial;
    expect(financial(0, 0.2)).toEqual({
      chargedCents: 0,
      actualCostCents: 20,
      profitCents: -20,
      marginRatio: null,
    });
    expect(financial(0.1, 0.2)).toEqual({
      chargedCents: 10,
      actualCostCents: 20,
      profitCents: -10,
      marginRatio: -1,
    });
    expect(financial(0.3, 0)).toEqual({
      chargedCents: 30,
      actualCostCents: 0,
      profitCents: 30,
      marginRatio: 1,
    });
  });
  it("bloqueia lead não confirmado, inválido, QA e pré-baseline", () => {
    expect(
      prepareCommercialOrderReview(
        input({ leadRead: { status: "unconfirmed" } }),
      ),
    ).toEqual({ status: "blocked", reason: "lead_unconfirmed" });
    for (const invalid of [{ id: "invalid" }, { created_at: "invalid" }])
      expect(
        prepareCommercialOrderReview(
          input({
            leadRead: { status: "confirmed", lead: { ...lead, ...invalid } },
          }),
        ),
      ).toEqual({ status: "blocked", reason: "invalid_lead" });
    for (const qa of [
      { utm_source: "qa" },
      { utm_medium: "qa" },
      { utm_campaign: "measurement_final" },
      { created_at: "2026-08-01T00:00:00Z" },
    ])
      expect(
        prepareCommercialOrderReview(
          input({
            leadRead: { status: "confirmed", lead: { ...lead, ...qa } },
          }),
        ),
      ).toEqual({ status: "blocked", reason: "qa_lead" });
  });
  it("bloqueia ausência incerta, conflito ou vínculo com outro lead", () => {
    expect(
      prepareCommercialOrderReview(input({ orderLink: { status: "unknown" } })),
    ).toEqual({ status: "blocked", reason: "order_link_unknown" });
    expect(
      prepareCommercialOrderReview(
        input({
          orderLink: {
            status: "unexpected",
          } as unknown as CommercialOrderInput["orderLink"],
        }),
      ),
    ).toEqual({ status: "blocked", reason: "order_link_unknown" });
    expect(
      prepareCommercialOrderReview(
        input({ orderLink: { status: "conflict" } }),
      ),
    ).toEqual({ status: "blocked", reason: "order_link_conflict" });
    for (const invalid of [
      { lead_id: otherId },
      { lead_id: null },
      { created_at: "2026-11-01T00:00:00Z" },
      { updated_at: "invalid" },
      { updated_at: "2026-12-01T14:30:00Z" },
      { id: "invalid" },
    ])
      expect(
        prepareCommercialOrderReview(
          input({
            orderLink: {
              status: "linked",
              order: { ...linkedOrder, ...invalid },
            },
          }),
        ),
      ).toEqual({ status: "blocked", reason: "order_link_conflict" });
  });
  it("bloqueia revisão antiga e aprovação sem prova/lead correspondente", () => {
    expect(
      prepareCommercialOrderReview(
        input({ quote: { ...quote, leadId: otherId } }),
      ),
    ).toEqual({ status: "blocked", reason: "quote_lead_mismatch" });
    for (const mismatch of [
      { quote: null, approval },
      { approval: { ...approval, leadId: otherId } },
      { approval: { ...approval, revisionId: otherId } },
    ])
      expect(prepareCommercialOrderReview(input(mismatch))).toEqual({
        status: "blocked",
        reason: "approval_quote_mismatch",
      });
    expect(
      prepareCommercialOrderReview(
        input({ approval: { ...approval, evidenceId: "" } }),
      ),
    ).toEqual({ status: "blocked", reason: "invalid_approval" });
    expect(
      applyCommercialQuote(
        review(),
        { ...quote, revisionId: otherId },
        approval,
      ),
    ).toEqual({ status: "blocked", reason: "approval_quote_mismatch" });
  });
  it.each([
    -1,
    0.01,
    Infinity,
    NaN,
    MAX_REFERENCE_CENTS + 1,
    Number.MAX_SAFE_INTEGER + 1,
  ])("rejeita referências monetárias inválidas (%s)", (amount) => {
    const reference = { kind: "starting", amountCents: amount } as const;
    expect(
      prepareCommercialOrderReview(input({ quote: { ...quote, reference } })),
    ).toEqual({ status: "blocked", reason: "invalid_quote" });
    expect(
      prepareCommercialOrderReview(
        input({
          quote: {
            ...quote,
            items: budget.items.map((item, i) =>
              i === 0 ? { ...item, reference } : item,
            ),
          },
        }),
      ),
    ).toEqual({ status: "blocked", reason: "invalid_quote" });
    expect(
      prepareCommercialOrderReview(
        input({ approval: { ...approval, amountCents: amount } }),
      ),
    ).toEqual({ status: "blocked", reason: "invalid_approval" });
  });
  it("não achata faixa invertida, unidade inválida ou aprovação forjada", () => {
    for (const reference of [
      {
        kind: "hourly-range",
        minAmountCents: 200,
        maxAmountCents: 100,
        unitMinutes: 60,
      },
      { kind: "hourly", amountCents: 100, unitMinutes: 0 },
    ] as PriceReference[])
      expect(
        prepareCommercialOrderReview(input({ quote: { ...quote, reference } })),
      ).toEqual({ status: "blocked", reason: "invalid_quote" });
    expect(
      prepareCommercialOrderReview(
        input({ quote: { ...quote, requiresApproval: false as true } }),
      ),
    ).toEqual({ status: "blocked", reason: "invalid_quote" });
  });
  it("só considera etapas com atestado explícito e timestamp válido, sem confundir valor aprovado", () => {
    const etapas = [
      {
        status: "recebida",
        confirmed_by_operator: true,
        at: "2026-12-01T14:59:59Z",
      },
      {
        status: "em_triagem",
        confirmed_by_operator: true,
        at: "2026-12-01T15:01:00Z",
      },
      {
        status: "aguardando_aprovacao",
        confirmed_by_operator: true,
        at: "2026-12-01T15:02:00Z",
      },
      {
        status: "pronta",
        confirmed_by_operator: false,
        at: "2026-12-01T15:03:00Z",
      },
      {
        status: "entregue",
        confirmed_by_operator: true,
        at: "2026-12-02T15:03:00Z",
      },
    ];
    const result = review(
      input({
        orderLink: { status: "linked", order: { ...linkedOrder, etapas } },
      }),
    );
    expect(result.lifecycle).toEqual({
      receiptConfirmed: true,
      evaluationStarted: true,
      proposalPresented: true,
      executionConfirmed: false,
    });
    expect(result.approval).toBeNull();
    expect(
      review(
        input({
          orderLink: {
            status: "linked",
            order: {
              ...linkedOrder,
              etapas: [
                ...etapas,
                {
                  status: "pronta",
                  confirmed_by_operator: true,
                  at: "2026-12-01T15:05:00Z",
                },
              ],
            },
          },
        }),
      ).lifecycle.executionConfirmed,
    ).toBe(true);
  });
  it("projeta campos explícitos e descarta dados privados extras, inclusive aninhados", () => {
    const secret = "PII_SENTINEL_FIXTURE";
    const privateLead = {
      ...lead,
      wa_message: secret,
      notas_admin: secret,
      utm_content: secret,
    };
    const privateOrder = {
      ...linkedOrder,
      telefone: secret,
      cliente_nome: secret,
      etapas: [{ detalhe: secret }],
    };
    const privateQuote = { ...quote, wa_message: secret };
    const privateApproval = { ...approval, customer: secret };
    expect(
      prepareCommercialOrderReview(input({ quote: privateQuote })),
    ).toEqual({ status: "blocked", reason: "invalid_quote" });
    expect(
      prepareCommercialOrderReview(
        input({
          quote: {
            ...quote,
            items: quote.items.map((item) => ({ ...item, extra: secret })),
          },
        }),
      ),
    ).toEqual({ status: "blocked", reason: "invalid_quote" });
    expect(
      prepareCommercialOrderReview(input({ approval: privateApproval })),
    ).toEqual({ status: "blocked", reason: "invalid_approval" });
    const result = review(
      input({
        leadRead: { status: "confirmed", lead: privateLead },
        orderLink: { status: "linked", order: privateOrder },
        quote,
        approval,
      }),
    );
    expect(JSON.stringify(result)).not.toContain(secret);
    expect(JSON.stringify(result)).not.toContain("synthetic-session");
    expect(result.quote).toEqual(quote);
    expect(result.approval).toEqual(approval);
  });
  it("é determinístico e não altera as entradas ou resultados do motor", () => {
    const request = input({
      orderLink: { status: "linked", order: linkedOrder },
      approval,
    });
    const before = structuredClone(request);
    const first = review(request),
      second = review(request);
    expect(first).toEqual(second);
    expect(request).toEqual(before);
    first.quote?.items.splice(0, 1);
    expect(request).toEqual(before);
    expect(review(request)).toEqual(second);
  });
});
