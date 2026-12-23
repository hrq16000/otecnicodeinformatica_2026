export interface AttendanceRateWindow {
  readonly startMinute: number;
  readonly endMinute: number;
  readonly unitMinutes: number;
  readonly priceLabel: string;
  readonly windowLabel: string;
}

export interface NormalAttendanceRate extends AttendanceRateWindow {
  readonly id: "normal";
  readonly pricing: "starting";
  readonly priceValue: number;
}

export interface EmergencyAttendanceRate extends AttendanceRateWindow {
  readonly id: "emergency";
  readonly pricing: "hourly";
  readonly priceValue: number;
}

export interface OvernightAttendanceRate extends AttendanceRateWindow {
  readonly id: "overnight";
  readonly pricing: "hourly-range";
  readonly minPriceValue: number;
  readonly maxPriceValue: number;
}

export type AttendanceRate = NormalAttendanceRate | EmergencyAttendanceRate | OvernightAttendanceRate;

export interface AttendanceRates {
  readonly timezone: "America/Sao_Paulo";
  readonly normal: NormalAttendanceRate;
  readonly emergency: EmergencyAttendanceRate;
  readonly overnight: OvernightAttendanceRate;
  readonly hourlyRule: string;
  readonly unpricedWindowLabel: string;
}

export interface AssemblyRate<Id extends "conventional" | "gamer"> {
  readonly id: Id;
  readonly priceValue: number;
  readonly priceLabel: string;
}

export interface AssemblyRates {
  readonly conventional: AssemblyRate<"conventional">;
  readonly gamer: AssemblyRate<"gamer">;
}

/** Retorna null para horário sem tarifa definida ou entrada inválida. */
export function getAttendanceRate(localMinute: number, isEmergency?: boolean): AttendanceRate | null;

export interface CommercialConfig {
  readonly cleaning: Readonly<{ notebook: string; computador: string; terms: string }>;
  osPrefix: string;
  osFormatLabel: string;
  currency: string;
  readonly attendanceRates: AttendanceRates;
  readonly assembly: AssemblyRates;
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
