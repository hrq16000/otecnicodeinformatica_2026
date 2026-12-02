/**
 * Fachada de compatibilidade para consumidores de coleta, diagnóstico e visita.
 * Os valores oficiais são definidos exclusivamente em config/commercial.ts.
 */
import { commercialConfig } from "@/lib/config/commercial";

// === VALORES — aliases compatíveis da fonte comercial canônica ===
export const COLETA_TAXA_MINIMA = commercialConfig.collection.minimumValue;
export const COLETA_TAXA_MINIMA_LABEL = commercialConfig.collection.minimumLabel;
export const DIAGNOSTICO_VALOR = commercialConfig.diagnosis.priceValue;
export const DIAGNOSTICO_VALOR_LABEL = commercialConfig.diagnosis.priceLabel;

// === PRAZOS ===
export const PRAZO_RAPIDO = "2 a 3 dias úteis"; // Celular, Rádio, Caixa de Som
export const PRAZO_LONGO = "15 a 60 dias úteis"; // TV, Monitor, Notebook, PC

export const PRAZOS = [
  { equipamentos: "Celular / Rádio / Caixa de Som", prazo: PRAZO_RAPIDO },
  { equipamentos: "TV / Monitor / Notebook / PC", prazo: PRAZO_LONGO },
] as const;

// === EQUIPAMENTOS COM COLETA ===
export const EQUIPAMENTOS_COLETA = [
  "TV (LED, LCD, Smart)",
  "Notebook (reparo de placa)",
  "PC (reparo complexo)",
  "Monitor",
  "Rádio",
  "Caixa de Som",
  "Celular",
] as const;

// Slugs para detecção automática (usado por isColetaCategory)
export const CATEGORIAS_COLETA_SLUGS = [
  "tv", "notebook", "pc", "rádio", "radio", "caixa de som",
  "monitor", "celular", "manutencao-tv", "conserto-placa", "conserto-celular",
];

export const isColetaCategory = (slug: string): boolean => {
  const lower = slug.toLowerCase();
  return CATEGORIAS_COLETA_SLUGS.some(cat => lower.includes(cat));
};

// === REGRAS DE VALOR ===
export const REGRA_ESTIMATIVA_GRATIS = "Estimativa gratuita somente via WhatsApp";
export const REGRA_VALOR_PRECISO = `Valor preciso somente com compromisso — taxa mínima ${COLETA_TAXA_MINIMA_LABEL} pré-aprovada`;
export const REGRA_COLETA_SEM_VISITA = "Sem visita técnica a domicílio. Serviço realizado em laboratório com coleta e entrega.";

// === VISITA TÉCNICA PRESENCIAL — aliases compatíveis ===
export const VISITA_MINIMA = commercialConfig.presentialVisit.priceValue;
export const VISITA_MINIMA_LABEL = commercialConfig.presentialVisit.priceLabel;

// === MENSAGENS PADRONIZADAS ===
export const MSG_COLETA_RESUMO = `Sem visita técnica. Coleta e entrega inclusa — taxa mínima ${COLETA_TAXA_MINIMA_LABEL} pré-aprovada.`;
export const MSG_VALOR_APOS_COLETA = "Valor do atendimento somente após coleta";
export const MSG_DIAGNOSTICO_DESISTENCIA = `Em caso de desistência, o diagnóstico custa ${DIAGNOSTICO_VALOR_LABEL}.`;
