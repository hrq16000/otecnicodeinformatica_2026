/**
 * Pré-seleção automática da triagem por rota (deep link #agendamento).
 *
 * Regras de segurança do projeto:
 * - Nunca inventa cidade/bairro: apenas equipamento/sintoma derivados da rota.
 * - Só aplica valores que EXISTEM na configuração da triagem (validação real).
 * - Nunca sobrescreve resposta já dada pelo usuário.
 */
import { EQUIPMENTS } from "@/lib/funnel/triageConfig";
import { safeFunnelOrigin } from "./funnelOrigin";
export { safeFunnelOrigin } from "./funnelOrigin";

import { resolveTriagePresetHint, type TriagePreset } from "./funnel/routePresetHint";
import { BUSINESS_FIELDS } from "@/lib/funnel/triageConfig";
export type { TriagePreset } from "./funnel/routePresetHint";

/** Validate the public hint against the actual catalogue at interaction time. */
export function resolveTriagePreset(pathname: string): TriagePreset | null {
  const hint = resolveTriagePresetHint(pathname);
  if (!hint) return null;
  const eq = EQUIPMENTS.find(e => e.id === hint.equipment);
  if (hint.equipment && !eq) return null;
  const symptomOk = !hint.symptom || eq?.symptomField.options?.some(o => o.value === hint.symptom);
  return {
    ...hint,
    ...(hint.symptom && !symptomOk ? { symptom: undefined } : {}),
    ...(hint.tipo && (eq?.id !== "pc" || !eq.identityFields.find(f => f.id === "tipo")?.options?.some(o => o.value === hint.tipo)) ? { tipo: undefined } : {}),
    ...(hint.namedDevice && (eq?.id !== "outro" || !eq.identityFields.some(f => f.id === "equip-nome")) ? { namedDevice: undefined } : {}),
    ...(hint.businessIntent && !BUSINESS_FIELDS.intent.options?.some(o => o.value === hint.businessIntent) ? { businessIntent: undefined } : {}),
    ...(hint.businessImpact && !BUSINESS_FIELDS.impact.options?.some(o => o.value === hint.businessImpact) ? { businessImpact: undefined } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* Contexto do deep link — sobrevive a um reload da página             */
/* ------------------------------------------------------------------ */

const CTX_KEY = "wa-funnel:deeplink-ctx";
const CTX_TTL_MS = 30 * 60 * 1000;

export type DeepLinkContext = {
  path: string;
  location: string;
  preset?: TriagePreset | null;
  savedAt: number;
};

export function saveDeepLinkContext(ctx: Omit<DeepLinkContext, "savedAt">) {
  const path = safeFunnelOrigin();
  if (!path || ctx.path !== path) return;
  try {
    sessionStorage.setItem(CTX_KEY, JSON.stringify({ path, location: /^[a-z0-9_-]{1,80}$/.test(ctx.location) ? ctx.location : "deep_link_agendamento", preset: resolveTriagePreset(path), savedAt: Date.now() }));
  } catch { /* storage indisponível */ }
}

export function readDeepLinkContext(): DeepLinkContext | null {
  try {
    const raw = sessionStorage.getItem(CTX_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DeepLinkContext;
    if (!parsed?.savedAt || Date.now() - parsed.savedAt > CTX_TTL_MS || parsed.savedAt > Date.now() || parsed.path !== safeFunnelOrigin()) {
      sessionStorage.removeItem(CTX_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearDeepLinkContext() {
  try { sessionStorage.removeItem(CTX_KEY); } catch { /* noop */ }
}
