export interface TriageResult {
  serviceId:
    | "manutencao_preventiva"
    | "placa_mae_energia"
    | "sistema_formatacao"
    | "upgrade_desempenho"
    | "tela_carcaca_dobradica"
    | null;
  serviceName: string;
  estimatedCategory: "Hardware" | "Software" | "Indefinida";
  urgency: "Baixa" | "Média" | "Alta" | "Crítica";
  aiResponseText: string;
  confidence: number;
}
export function triage(description: string): TriageResult;
export default triage;
