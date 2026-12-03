export const SERVICOS_IA: Readonly<{
  "computador-lento": "Computador lento";
  "computador-nao-liga": "Computador não liga";
  formatacao: "Formatação do computador";
  "manutencao-de-computador": "Manutenção de computador";
  "manutencao-de-notebook": "Manutenção de notebook";
  "upgrade-ssd-ram": "Upgrade de SSD e memória";
  "remocao-de-virus": "Remoção de vírus";
  "recuperacao-de-dados": "Recuperação de dados";
  "redes-e-wifi": "Redes e Wi-Fi";
  "conserto-monitor": "Conserto de monitor";
  "conserto-placa": "Conserto de placa";
  "pc-gamer": "PC gamer";
  "montagem-de-pc": "Montagem de PC";
  "suporte-home-office": "Suporte para home office";
  "suporte-tecnico-empresarial": "Suporte técnico para empresas";
}>;
export type ServicoSlug = keyof typeof SERVICOS_IA;
export type NomeServico = (typeof SERVICOS_IA)[ServicoSlug];
export type UrgenciaIA = "Baixa" | "Média" | "Alta" | "Crítica";
export type HybridDiagnosis = {
  serviceName: NomeServico;
  urgency: UrgenciaIA;
  cause: string;
  aiResponse: string;
};
export const GUIDANCE: Readonly<
  Record<
    ServicoSlug,
    Readonly<{
      cause: string;
      aiResponse: string;
      modality: "remoto" | "domicilio" | "coleta";
    }>
  >
>;
export const URGENCIES: readonly UrgenciaIA[];
export function slugForName(name: unknown): ServicoSlug | undefined;
export function isHybridDiagnosis(value: unknown): value is HybridDiagnosis;
export function hasElectricalRisk(description: string): boolean;
