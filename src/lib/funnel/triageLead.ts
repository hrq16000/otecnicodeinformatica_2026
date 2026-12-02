import type { ServicoSlug, UrgenciaIA } from "@/lib/diagnosticoCatalogo";

export type TriageLead = {
  version: 1; servicoId: ServicoSlug; urgencia: UrgenciaIA;
  source: "ia" | "local"; timestamp: number; originPath: string;
};
