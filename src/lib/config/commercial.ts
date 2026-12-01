// ── POLÍTICA COMERCIAL ───────────────────────────────────────
// SOURCE OF TRUTH de preços e regras comerciais.
// Páginas, triagem, OS, FAQs e componentes devem consumir esta configuração.

const remoteSupport = {
  priceValue: 99.99,
  priceLabel: "R$ 99,99",
  maxResolutionMinutes: 20,
} as const;

const presentialVisit = {
  priceValue: 199.99,
  priceLabel: "R$ 199,99",
  maxMinutes: 120,
  timeLabel: "até 2 horas",
} as const;

const diagnosis = {
  priceValue: 99.99,
  priceLabel: "R$ 99,99",
} as const;

const collection = {
  minimumValue: 299.99,
  minimumLabel: "R$ 299,99",
} as const;

const specializedServices = {
  printer3dMinimumValue: 500,
  printer3dMinimumLabel: "R$ 500,00",
} as const;

const travelPolicy =
  "Deslocamento de até 15 km conforme modalidade; excedente de R$ 2,00 por km, informado e aprovado antes do agendamento.";

export const commercialConfig = {
  osPrefix: "OS-OTI",
  osFormatLabel: "OS-OTI-AAAAMMDD-0000",
  currency: "BRL",
  minPriceLabel: remoteSupport.priceLabel,
  diagnosticoLabel: diagnosis.priceLabel,
  remoteSupport: {
    ...remoteSupport,
    billingRule: `O valor de ${remoteSupport.priceLabel} é cobrado somente se o problema compatível for resolvido em até ${remoteSupport.maxResolutionMinutes} minutos, contados do início da sessão autorizada. Se não houver resolução nesse limite, a sessão é encerrada sem cobrança. Qualquer continuidade exige nova proposta e autorização prévia.`,
    scopeLabel: "Problemas compatíveis de software e configuração, com equipamento ligado, sistema iniciado e conexão estável à internet.",
  },
  presentialVisit: {
    ...presentialVisit,
    billingRule: `A visita técnica presencial custa ${presentialVisit.priceLabel} por ${presentialVisit.timeLabel} de atendimento no endereço. O valor remunera o tempo técnico aplicado e não representa promessa de solução universal. Tempo adicional ou mudança de escopo só ocorre após nova proposta e autorização.`,
    travelPolicy,
    scopeLabel: "Avaliação e execução de serviços compatíveis no endereço, dentro do limite de tempo contratado.",
  },
  diagnosis,
  collection,
  specializedServices,
  networkServiceFromLabel: "R$ 169",
  pricingDisclaimer:
    "Os valores anunciados aplicam-se somente ao escopo e aos limites descritos. Deslocamento excedente, peças, componentes, licenças, materiais e serviços adicionais são informados e aprovados antes da execução.",
  policies: {
    preAprovacao: "Nenhum serviço é executado sem aprovação prévia do valor.",
    remoto: `Suporte remoto por ${remoteSupport.priceLabel}, cobrado somente quando o problema compatível é resolvido em até ${remoteSupport.maxResolutionMinutes} minutos; sem resolução, não há cobrança. Continuidade depende de nova proposta e autorização.`,
    visita: `Visita presencial por ${presentialVisit.priceLabel} para ${presentialVisit.timeLabel} no endereço. ${travelPolicy} Peças e materiais não inclusos; tempo adicional depende de nova proposta e autorização.`,
    coleta: `Coleta e entrega disponíveis conforme região e tipo de equipamento; mínimo pré-aprovado de ${collection.minimumLabel}.`,
    cancelamento: "Cancelamento sem custo até a confirmação do agendamento.",
    garantia: "Garantia sobre a mão de obra do serviço executado, registrada no orçamento aprovado. Peças seguem a garantia do fornecedor.",
    prazos: "O prazo é informado no diagnóstico, conforme peça e complexidade.",
    faturamento: "Atendimento empresarial com emissão de nota fiscal de serviço.",
    pagamentos: "PIX, cartão de crédito, cartão de débito e dinheiro.",
  },
  paymentMethods: ["PIX", "Cartão de crédito", "Cartão de débito", "Dinheiro"],
} as const;

export const OS_PREFIX = commercialConfig.osPrefix;
export const OS_FORMAT_LABEL = commercialConfig.osFormatLabel;

export default commercialConfig;
