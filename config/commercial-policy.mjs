export const commercialConfig = Object.freeze({
  osPrefix: "OS-OTI",
  osFormatLabel: "OS-OTI-AAAAMMDD-0000",
  currency: "BRL",
  minPriceLabel: "R$ 99,99",
  diagnosticoLabel: "R$ 99,99",
  remoteSupport: {
    priceValue: 99.99,
    priceLabel: "R$ 99,99",
    maxResolutionMinutes: 20,
    billingRule: "O valor de R$ 99,99 é cobrado somente se o problema compatível for resolvido em até 20 minutos, contados do início da sessão autorizada. Se não houver resolução nesse limite, a sessão é encerrada sem cobrança. Qualquer continuidade exige nova proposta e autorização prévia.",
    scopeLabel: "Problemas compatíveis de software e configuração, com equipamento ligado, sistema iniciado e conexão estável à internet."
  },
  presentialVisit: {
    startingPriceValue: 99.99,
    startingPriceLabel: "A partir de R$ 99,99",
    startingMinutes: 20,
    startingTimeLabel: "até 20 minutos",
    priceValue: 199.99,
    priceLabel: "R$ 199,99",
    maxMinutes: 120,
    timeLabel: "até 2 horas",
    billingRule: "A visita técnica presencial começa em R$ 99,99 para até 20 minutos de atendimento no endereço. Para atendimento estendido de até 2 horas, o valor é R$ 199,99. O valor remunera o tempo técnico aplicado e não representa promessa de solução universal. Tempo adicional ou mudança de escopo só ocorre após nova proposta e autorização.",
    travelPolicy: "Deslocamento de até 15 km conforme modalidade; excedente de R$ 2,00 por km, informado e aprovado antes do agendamento.",
    scopeLabel: "Avaliação e execução de serviços compatíveis no endereço, dentro do limite de tempo contratado."
  },
  diagnosis: { priceValue: 99.99, priceLabel: "R$ 99,99" },
  collection: {
    minimumValue: 299.99,
    minimumLabel: "R$ 299,99",
    cancellationRule: "Cancelamento válido somente até 24 horas corridas após a coleta. Após esse prazo não é compatível o cancelamento ou a desistência do diagnóstico."
  },
  specializedServices: { printer3dMinimumValue: 500, printer3dMinimumLabel: "R$ 500,00" },
  networkServiceFromLabel: "R$ 169",
  pricingDisclaimer: "Os valores anunciados aplicam-se somente ao escopo e aos limites descritos. Deslocamento excedente, peças, componentes, licenças, materiais e serviços adicionais são informados e aprovados antes da execução.",
  policies: {
    preAprovacao: "Nenhum serviço é executado sem aprovação prévia do valor.",
    remoto: "Suporte remoto por R$ 99,99, cobrado somente quando o problema compatível é resolvido em até 20 minutos; sem resolução, não há cobrança. Continuidade depende de nova proposta e autorização.",
    visita: "Visita presencial a partir de R$ 99,99 para até 20 minutos; atendimento estendido de até 2 horas por R$ 199,99. Deslocamento de até 15 km conforme modalidade; excedente de R$ 2,00 por km, informado e aprovado antes do agendamento. Peças e materiais não inclusos; tempo adicional depende de nova proposta e autorização.",
    coleta: "Coleta e entrega disponíveis conforme região e tipo de equipamento; mínimo pré-aprovado de R$ 299,99.",
    cancelamento: "Cancelamento sem custo até a confirmação do agendamento; após a coleta, aplica-se a regra específica da modalidade de coleta.",
    garantia: "Garantia sobre a mão de obra do serviço executado, registrada no orçamento aprovado. Peças seguem a garantia do fornecedor.",
    prazos: "O prazo é informado no diagnóstico, conforme peça e complexidade.",
    faturamento: "Atendimento empresarial com emissão de nota fiscal de serviço.",
    pagamentos: "PIX, cartão de crédito, cartão de débito e dinheiro."
  },
  paymentMethods: ["PIX", "Cartão de crédito", "Cartão de débito", "Dinheiro"]
});

export default commercialConfig;
