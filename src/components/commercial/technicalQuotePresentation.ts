// Only message serialization; prices and the presentation contract are owned by F1.
import type { FunnelQuoteView } from "./funnelModalityPresentation";

/** The same projection drives both the visible summary and the reviewed handoff. */
export function serializeTechnicalQuote(quote: FunnelQuoteView): string {
  const price = quote.pricing.kind === "assessment_required"
    ? `Orçamento sujeito à avaliação — ${quote.pricing.reason}`
    : `${quote.pricing.kind === "initial" ? "Valor inicial" : "Estimativa orientativa"}: ${quote.pricing.amountLabel} — ${quote.pricing.basis}`;
  return [
    "*Resumo comercial (não é autorização de execução)*",
    `*Serviço identificado:* ${quote.service || "Ainda não identificado"}`,
    `*Modalidade indicada:* ${quote.modality || "A confirmar"}`,
    ...(quote.modalityStatus ? [
      `*Modalidade comercial:* ${quote.modalityStatus.commercial}`,
      `*Disponibilidade e logística:* ${quote.modalityStatus.availability}`,
    ] : []),
    `*Complexidade:* ${quote.complexity || "A confirmar"}`,
    price,
    "*Itens do atendimento:*",
    ...quote.items.map(item => {
      const p = item.pricing;
      const label = p.kind === "estimated" ? p.amountLabel
        : p.kind === "included" ? "Incluso no escopo informado"
        : p.kind === "not_applicable" ? "Não aplicável"
        : p.kind === "customer_supplied" ? "Fornecido pelo cliente" : "A avaliar";
      return `- ${item.label}: ${label}${item.detail ? ` — ${item.detail}` : ""}`;
    }),
    "*Condições:*",
    ...quote.conditions.map(condition => `- ${condition}`),
    "*Informações pendentes:*",
    ...(quote.pendingInformation.length
      ? quote.pendingInformation.map(info => `- ${info.label}${info.detail ? ` — ${info.detail}` : ""}`)
      : ["Nenhuma pendência indicada neste resumo."]),
  ].join("\n");
}
