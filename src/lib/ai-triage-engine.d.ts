export type LocalServiceId =
  | "manutencao_preventiva"
  | "upgrade_desempenho"
  | "sistema_formatacao"
  | "placa_mae_energia"
  | "tela_carcaca_dobradica"
  | "avaliacao_tecnica";
export type LocalUrgency = "Baixa" | "Média" | "Alta" | "Crítica";
export interface TriageResult {
  serviceId: LocalServiceId;
  serviceName: string;
  category: "hardware" | "software" | "preventiva" | "eletronica";
  urgency: LocalUrgency;
  urgencyColor: "green" | "yellow" | "orange" | "red";
  aiFeedbackText: string;
  estimatedHours: string;
  confidenceScore: number;
}
export function hasImmediateRisk(userInputText: string): boolean;
export class AITriageEngine {
  analyze(userInputText: string): TriageResult;
}
export default AITriageEngine;
