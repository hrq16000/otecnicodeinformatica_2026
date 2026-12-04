import type { FlatExtraction } from "@/lib/funnel/entryExtraction";

export const CAMPAIGNS = {
  geral: { headline: "Seu computador precisa de ajuda?", subtitle: "Encontre o suporte certo para o seu problema.", accent: "menta", suggestion: "Meu computador está apresentando falhas." },
  gamer: { headline: "Seu PC gamer perdeu desempenho?", subtitle: "Vamos identificar o que limita a sua máquina.", accent: "ciano", suggestion: "Meu PC gamer está travando durante os jogos." },
  notebook: { headline: "Seu notebook está falhando?", subtitle: "Encontre a orientação adequada para o equipamento.", accent: "menta", suggestion: "Meu notebook apresenta falhas ao iniciar." },
  lento: { headline: "Seu computador ficou muito lento?", subtitle: "Investigue a causa antes de trocar componentes.", accent: "ciano", suggestion: "Meu computador demora para iniciar e está lento." },
  urgente: { headline: "Precisa de orientação técnica com urgência?", subtitle: "Conte o caso para verificar opções e disponibilidade.", accent: "ambar", suggestion: "Preciso de orientação para um problema urgente." },
} as const;
export type CampaignId = keyof typeof CAMPAIGNS;
/** Never reflect arbitrary query content, or treat an ad target as a confirmation. */
export function campaignId(value: string | null): CampaignId {
  return value === "gamer" || value === "notebook" || value === "lento" || value === "urgente" ? value : "geral";
}

export const DEVICES = [
  { id: "gamer", label: "PC Gamer", tipo: "desktop" },
  { id: "notebook", label: "Notebook", tipo: "notebook" },
  { id: "desktop", label: "PC Escritório", tipo: "desktop" },
  { id: "mac", label: "Mac", tipo: undefined },
] as const;
export const SYMPTOMS = [
  { id: "nao-liga", label: "Não liga", canonical: "nao-liga-placa", liga: "nao-liga" },
  { id: "lento", label: "Muito lento", canonical: "virus-lentidao", liga: undefined },
  { id: "tela-azul", label: "Tela azul", canonical: "windows-sistema", liga: undefined },
  { id: "upgrade", label: "Upgrade", canonical: "trocar-componente", liga: undefined },
  { id: "limpeza", label: "Limpeza", canonical: "outro", liga: undefined },
] as const;
export type DeviceId = (typeof DEVICES)[number]["id"];
export type SymptomId = (typeof SYMPTOMS)[number]["id"];

/** Only explicitly selected catalogue values are passed to the canonical engine. */
export function campaignSelection(device: DeviceId | "", symptom: SymptomId | "") {
  const d = DEVICES.find(item => item.id === device);
  const s = SYMPTOMS.find(item => item.id === symptom);
  if (!d || !s) return null;
  const known: FlatExtraction = { equipment: "pc", symptom: s.canonical, ...(d.tipo ? { tipo: d.tipo } : {}), ...(s.liga ? { liga: s.liga } : {}) };
  return { known, description: `Equipamento informado: ${d.label}. Sintoma ou objetivo informado: ${s.label}.` };
}
