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
  priceRange: string;
  confidenceScore: number;
}
export function hasImmediateRisk(userInputText: string): boolean;
export class AITriageEngine {
  analyze(userInputText: string): TriageResult;
}
export const AI_USER_MESSAGE: "ai:user-message";
export const AI_DIAGNOSTICO_CONCLUIDO: "ai:diagnostico-concluido";
export function analyzeAndDispatch(
  userInputText: string,
  target?: EventTarget,
): TriageResult;
export function installAITriageEvents(target?: EventTarget): () => void;
export default AITriageEngine;
