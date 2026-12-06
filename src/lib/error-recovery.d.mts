export type RecoveryKind = "notFound" | "unavailable";
export const recoveryLinks: readonly {
  href: string;
  label: string;
  description: string;
  number: string;
}[];
export const errorContent: Record<
  RecoveryKind,
  {
    code: string;
    label: string;
    title: string;
    description: string;
    advice: string;
  }
>;
export interface RecoverySymptom {
  label: string;
  href: string;
  keywords: readonly string[];
}
export const recoverySymptoms: readonly RecoverySymptom[];
export const recoveryScenes: readonly {
  kicker: string;
  title: string;
  description: string;
  href: string;
  action: string;
}[];
export function findRecoverySymptom(
  query: string,
  candidates?: readonly RecoverySymptom[],
): RecoverySymptom | undefined;
export const recoveryCss: string;
export function errorReportCode(kind: RecoveryKind): string;
export function errorReportHref(
  kind: RecoveryKind,
  number?: string,
  baseUrl?: string,
  buildVersion?: string,
): string;
export interface RecoveryOptions {
  baseUrl?: string;
  logo?: string;
  whatsappNumber?: string;
  externalNavigation?: boolean;
  buildVersion?: string;
}
export function renderRecoveryPage(
  kind?: RecoveryKind,
  options?: RecoveryOptions,
): string;
