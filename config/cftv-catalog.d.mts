import type { ElectronicSecurityId, ElectronicSecurityRate } from "./commercial-policy.mjs";
export const kit4: ElectronicSecurityRate<"kit-4-cameras-full-hd">;
export interface CftvCatalogEntry extends ElectronicSecurityRate<ElectronicSecurityId> {
  readonly title: string;
  readonly description: string;
  readonly group: "equipamentos" | "servicos";
}
export const cftvCatalog: readonly CftvCatalogEntry[];
export const cftvTerms: string;
export function cftvMeta(city: string): { title: string; description: string };
export function cftvServiceSchema(city: string, hub?: boolean): Record<string, unknown>;
