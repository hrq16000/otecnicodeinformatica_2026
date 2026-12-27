// Fonte comercial única — valores aprovados em 03/12/2026 (OTI R2 F2).
// Não calcula cobrança final, adicionais, arredondamentos ou disponibilidade.
const money = (value) =>
  "R$ " +
  new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);

const windowLabel = (startMinute, endMinute) =>
  `${String(startMinute / 60).padStart(2, "0")}h às ${String(endMinute / 60).padStart(2, "0")}h`;

const normal = Object.freeze({
  id: "normal",
  pricing: "starting",
  startMinute: 10 * 60,
  endMinute: 17 * 60,
  unitMinutes: 20,
  priceValue: 99.99,
  get priceLabel() {
    return money(this.priceValue);
  },
  get windowLabel() {
    return windowLabel(this.startMinute, this.endMinute);
  },
});
const emergency = Object.freeze({
  id: "emergency",
  pricing: "hourly",
  startMinute: 17 * 60,
  endMinute: 22 * 60,
  unitMinutes: 60,
  priceValue: 299,
  get priceLabel() {
    return money(this.priceValue);
  },
  get windowLabel() {
    return windowLabel(this.startMinute, this.endMinute);
  },
});
const overnight = Object.freeze({
  id: "overnight",
  pricing: "hourly-range",
  startMinute: 22 * 60,
  endMinute: 8 * 60,
  unitMinutes: 60,
  minPriceValue: 499,
  maxPriceValue: 599,
  get priceLabel() {
    return `${money(this.minPriceValue)} a ${money(this.maxPriceValue)}`;
  },
  get windowLabel() {
    return windowLabel(this.startMinute, this.endMinute);
  },
});

const hourlyRule = `Atendimento emergencial ou das ${emergency.windowLabel}: ${emergency.priceLabel} por hora. Madrugada, das ${overnight.windowLabel}: ${overnight.priceLabel} por hora. O horário da madrugada prevalece sobre a regra emergencial. Fora das faixas definidas, a tarifa normal não é presumida. Escopo, valor, horário e eventuais adicionais exigem aprovação prévia.`;
const attendanceRates = Object.freeze({
  timezone: "America/Sao_Paulo",
  normal,
  emergency,
  overnight,
  hourlyRule,
  unpricedWindowLabel: windowLabel(overnight.endMinute, normal.startMinute),
});

// Minuto local confirmado (00:00 = 0). Sem data, horário ou urgência inferidos.
// Uma faixa é referência de orçamento, nunca uma autorização para cobrar.
export function getAttendanceRate(localMinute, isEmergency = false) {
  if (
    !Number.isInteger(localMinute) ||
    localMinute < 0 ||
    localMinute >= 24 * 60 ||
    typeof isEmergency !== "boolean"
  )
    return null;
  if (localMinute >= overnight.startMinute || localMinute < overnight.endMinute)
    return overnight;
  if (
    isEmergency ||
    (localMinute >= emergency.startMinute && localMinute < emergency.endMinute)
  )
    return emergency;
  if (localMinute >= normal.startMinute && localMinute < normal.endMinute)
    return normal;
  return null;
}

const conventionalAssembly = Object.freeze({
  id: "conventional",
  priceValue: 199,
  get priceLabel() {
    return money(this.priceValue);
  },
});
const gamerAssembly = Object.freeze({
  id: "gamer",
  priceValue: 389,
  get priceLabel() {
    return money(this.priceValue);
  },
});
const assembly = Object.freeze({
  conventional: conventionalAssembly,
  gamer: gamerAssembly,
});
const initialTime = `${normal.unitMinutes} minutos`;
const diagnosisPrice = 99.99; // Valor vigente próprio do diagnóstico, independente da tarifa normal.
const normalWindow = `no horário normal (das ${normal.windowLabel})`;
const remoteBillingRule = `O suporte remoto ${normalWindow} parte de ${normal.priceLabel} por até ${initialTime}. O valor de entrada é cobrado somente se o problema compatível for resolvido em até ${initialTime}, contados do início da sessão autorizada. Se não houver resolução nesse limite, a sessão é encerrada sem cobrança. Qualquer continuidade exige nova proposta e autorização prévia. ${hourlyRule}`;
const visitBillingRule = `A visita técnica presencial começa em ${normal.priceLabel} para até ${initialTime} de atendimento no endereço, ${normalWindow}. O valor remunera o tempo técnico aplicado e não representa promessa de solução universal. Tempo adicional ou mudança de escopo só ocorre após nova proposta e autorização. ${hourlyRule}`;
const travelPolicy =
  "Deslocamento de até 15 km conforme modalidade; excedente de R$ 2,00 por km, informado e aprovado antes do agendamento.";

export const commercialConfig = Object.freeze({
  cleaning: Object.freeze({
    notebook: money(189),
    computador: money(169),
    terms:
      "Troca de pasta térmica inclusa. Confirmamos as condições de deslocamento pelo endereço antes de agendar.",
  }),
  osPrefix: "OS-OTI",
  osFormatLabel: "OS-OTI-AAAAMMDD-0000",
  currency: "BRL",
  minPriceLabel: normal.priceLabel,
  diagnosticoLabel: money(diagnosisPrice),
  attendanceRates,
  assembly,
  remoteSupport: {
    priceValue: normal.priceValue,
    priceLabel: normal.priceLabel,
    maxResolutionMinutes: normal.unitMinutes,
    billingRule: remoteBillingRule,
    scopeLabel:
      "Problemas compatíveis de software e configuração, com equipamento ligado, sistema iniciado e conexão estável à internet.",
  },
  presentialVisit: {
    startingPriceValue: normal.priceValue,
    startingPriceLabel: normal.priceLabel,
    startingMinutes: normal.unitMinutes,
    startingTimeLabel: initialTime,
    // Campos legados agora descrevem somente a entrada normal; nenhum pacote estendido.
    priceValue: normal.priceValue,
    priceLabel: normal.priceLabel,
    maxMinutes: normal.unitMinutes,
    timeLabel: `até ${initialTime} (${normal.windowLabel.replace(" às ", "–")})`,
    billingRule: visitBillingRule,
    travelPolicy,
    scopeLabel:
      "Avaliação e execução de serviços compatíveis no endereço, dentro do limite de tempo contratado.",
  },
  diagnosis: { priceValue: diagnosisPrice, priceLabel: money(diagnosisPrice) },
  collection: {
    minimumValue: 299.99,
    minimumLabel: "R$ 299,99",
    cancellationRule:
      "Cancelamento válido somente até 24 horas corridas após a coleta. Após esse prazo não é compatível o cancelamento ou a desistência do diagnóstico.",
  },
  specializedServices: {
    printer3dMinimumValue: 500,
    printer3dMinimumLabel: "R$ 500,00",
  },
  electronicSecurity: Object.freeze({
    cameraWifiInternal: Object.freeze({
      id: "camera-wifi-interna",
      priceValue: 597.99,
      priceLabel: money(597.99),
    }),
    cameraWifiExternal: Object.freeze({
      id: "camera-wifi-externa",
      priceValue: 797.99,
      priceLabel: money(797.99),
    }),
    kit2Cameras: Object.freeze({
      id: "kit-2-cameras",
      priceValue: 1297.99,
      priceLabel: money(1297.99),
    }),
    kit4CamerasFullHd: Object.freeze({
      id: "kit-4-cameras-full-hd",
      priceValue: 1897.99,
      priceLabel: money(1897.99),
    }),
    kit8Cameras: Object.freeze({
      id: "kit-8-cameras",
      priceValue: 3297.99,
      priceLabel: money(3297.99),
    }),
    kit16Cameras: Object.freeze({
      id: "kit-16-cameras",
      priceValue: 5997.99,
      priceLabel: money(5997.99),
    }),
    cftvDiagnosis: Object.freeze({
      id: "diagnostico-cftv",
      priceValue: 149.99,
      priceLabel: money(149.99),
    }),
    remoteAccessSetup: Object.freeze({
      id: "configuracao-acesso-remoto",
      priceValue: 149.99,
      priceLabel: money(149.99),
    }),
    internalCameraInstallation: Object.freeze({
      id: "instalacao-camera-interna",
      priceValue: 199.99,
      priceLabel: money(199.99),
    }),
    externalCameraInstallation: Object.freeze({
      id: "instalacao-camera-externa",
      priceValue: 299.99,
      priceLabel: money(299.99),
    }),
    reviewUpTo4Cameras: Object.freeze({
      id: "revisao-ate-4-cameras",
      priceValue: 297.99,
      priceLabel: money(297.99),
    }),
    reviewUpTo8Cameras: Object.freeze({
      id: "revisao-ate-8-cameras",
      priceValue: 497.99,
      priceLabel: money(497.99),
    }),
    reviewUpTo16Cameras: Object.freeze({
      id: "revisao-ate-16-cameras",
      priceValue: 897.99,
      priceLabel: money(897.99),
    }),
  }),
  networkServiceFromLabel: "R$ 169",
  pricingDisclaimer:
    "Os valores anunciados aplicam-se somente ao escopo, horário e aos limites descritos. Urgência, distância, deslocamento e logística de coleta e entrega influenciam o orçamento. Deslocamento excedente, peças, componentes, licenças, materiais e serviços adicionais são informados e aprovados antes da execução.",
  policies: {
    preAprovacao: "Nenhum serviço é executado sem aprovação prévia do valor.",
    remoto: remoteBillingRule,
    visita: `${visitBillingRule} ${travelPolicy} Peças e materiais não inclusos.`,
    coleta:
      "Coleta e entrega disponíveis conforme região e tipo de equipamento; mínimo pré-aprovado de R$ 299,99.",
    cancelamento:
      "Cancelamento sem custo até a confirmação do agendamento; após a coleta, aplica-se a regra específica da modalidade de coleta.",
    garantia:
      "Garantia sobre a mão de obra do serviço executado, registrada no orçamento aprovado. Peças seguem a garantia do fornecedor.",
    prazos: "O prazo é informado no diagnóstico, conforme peça e complexidade.",
    faturamento:
      "Atendimento empresarial com emissão de nota fiscal de serviço.",
    pagamentos: "PIX, cartão de crédito, cartão de débito e dinheiro.",
  },
  paymentMethods: ["PIX", "Cartão de crédito", "Cartão de débito", "Dinheiro"],
});

export default commercialConfig;
