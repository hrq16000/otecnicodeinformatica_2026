export interface CommercialConfig {
  osPrefix: string;
  osFormatLabel: string;
  currency: string;
  minPriceLabel: string;
  diagnosticoLabel: string;
  remoteSupport: {
    priceValue: number;
    priceLabel: string;
    maxResolutionMinutes: number;
    billingRule: string;
    scopeLabel: string;
  };
  presentialVisit: {
    startingPriceValue: number;
    startingPriceLabel: string;
    startingMinutes: number;
    startingTimeLabel: string;
    priceValue: number;
    priceLabel: string;
    maxMinutes: number;
    timeLabel: string;
    billingRule: string;
    travelPolicy: string;
    scopeLabel: string;
  };
  diagnosis: { priceValue: number; priceLabel: string };
  collection: { minimumValue: number; minimumLabel: string; cancellationRule: string };
  specializedServices: { printer3dMinimumValue: number; printer3dMinimumLabel: string };
  networkServiceFromLabel: string;
  pricingDisclaimer: string;
  policies: {
    preAprovacao: string;
    remoto: string;
    visita: string;
    coleta: string;
    cancelamento: string;
    garantia: string;
    prazos: string;
    faturamento: string;
    pagamentos: string;
  };
  paymentMethods: string[];
}

export const commercialConfig: CommercialConfig;
export default commercialConfig;
