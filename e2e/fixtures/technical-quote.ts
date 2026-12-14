import type { TechnicalQuoteView } from "../../src/components/commercial/TechnicalQuoteSummary";

// Exclusivamente para testes. Não é tabela comercial, oferta ou proposta real.
export const syntheticQuote: TechnicalQuoteView = {
  revision: "qa-quote-v1",
  service: "Serviço sintético: revisão de equipamento",
  modality: "Modalidade simulada",
  complexity: "Complexidade simulada",
  pricing: {
    kind: "estimate",
    reference: { kind: "hourly-range", minAmountCents: 12345, maxAmountCents: 67890, unitMinutes: 60 },
    amountLabel: "R$ 123,45 – R$ 678,90",
    basis:
      "Faixa sintética para validar a apresentação; não é um orçamento real.",
  },
  items: [
    {
      id: "qa-item-estimate",
      label: "Item sintético estimado",
      detail: "Descrição de teste para verificar leitura e quebra de texto.",
      pricing: { kind: "estimated", amountLabel: "R$ 123,45", reference: { kind: "starting", amountCents: 12345 } },
    },
    {
      id: "qa-item-included",
      label: "Item sintético incluso",
      detail: "Inclusão sintética.",
      pricing: { kind: "included" },
    },
    {
      id: "qa-item-pending",
      label: "Item sintético a avaliar",
      detail: "Avaliação sintética.",
      pricing: { kind: "assessment_required" },
    },
  ],
  conditions: ["Condição sintética: confirmar escopo antes de prosseguir."],
  pendingInformation: [
    {
      id: "qa-pending",
      label: "Detalhe técnico pendente",
      detail: "Informação sintética a esclarecer.",
    },
  ],
};
