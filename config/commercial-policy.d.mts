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

export type ElectronicSecurityId = "camera-wifi-interna" | "camera-wifi-externa" | "kit-2-cameras" | "kit-4-cameras-full-hd" | "kit-8-cameras" | "kit-16-cameras" | "diagnostico-cftv" | "configuracao-acesso-remoto" | "instalacao-camera-interna" | "instalacao-camera-externa" | "revisao-ate-4-cameras" | "revisao-ate-8-cameras" | "revisao-ate-16-cameras";

export interface ElectronicSecurityRate<Id extends ElectronicSecurityId> {
  readonly id: Id;
  readonly priceValue: number;
  readonly priceLabel: string;
}

export interface ElectronicSecurityRates {
  readonly cameraWifiInternal: ElectronicSecurityRate<"camera-wifi-interna">;
  readonly cameraWifiExternal: ElectronicSecurityRate<"camera-wifi-externa">;
  readonly kit2Cameras: ElectronicSecurityRate<"kit-2-cameras">;
  readonly kit4CamerasFullHd: ElectronicSecurityRate<"kit-4-cameras-full-hd">;
  readonly kit8Cameras: ElectronicSecurityRate<"kit-8-cameras">;
  readonly kit16Cameras: ElectronicSecurityRate<"kit-16-cameras">;
  readonly cftvDiagnosis: ElectronicSecurityRate<"diagnostico-cftv">;
  readonly remoteAccessSetup: ElectronicSecurityRate<"configuracao-acesso-remoto">;
  readonly internalCameraInstallation: ElectronicSecurityRate<"instalacao-camera-interna">;
  readonly externalCameraInstallation: ElectronicSecurityRate<"instalacao-camera-externa">;
  readonly reviewUpTo4Cameras: ElectronicSecurityRate<"revisao-ate-4-cameras">;
  readonly reviewUpTo8Cameras: ElectronicSecurityRate<"revisao-ate-8-cameras">;
  readonly reviewUpTo16Cameras: ElectronicSecurityRate<"revisao-ate-16-cameras">;
}

export interface CommercialConfig {
  readonly cleaning: Readonly<{ notebook: string; computador: string; terms: string }>;
  osPrefix: string;
  osFormatLabel: string;
  currency: string;
  readonly attendanceRates: AttendanceRates;
  readonly assembly: AssemblyRates;
  readonly electronicSecurity: ElectronicSecurityRates;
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
