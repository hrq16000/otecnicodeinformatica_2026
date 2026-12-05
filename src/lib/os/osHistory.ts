import { knownOsStatus } from "./osStatus";

export interface OsHistoryStep {
  titulo: string;
  status?: "concluida" | "andamento" | "pendente" | "registrada";
  em?: string;
  prazo?: string;
  nota?: string;
}
const text = (value: unknown) => typeof value === "string" && value.trim() ? value : undefined;
const date = (value: unknown) => typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : undefined;

/** Both persisted step plans and the administrative append-only transition/response events. */
export function normalizeOsHistory(value: unknown): OsHistoryStep[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row): OsHistoryStep[] => {
    if (!row || typeof row !== "object" || Array.isArray(row)) return [];
    const planned = row.status === "concluida" || row.status === "andamento" || row.status === "pendente";
    const transition = !planned && typeof row.status === "string" ? knownOsStatus(row.status) : undefined;
    const title = text(row.titulo) ?? (transition ? "Etapa registrada: " + transition.label : row.metric === "responded" ? "Resposta do atendimento" : undefined);
    if (!title) return [];
    return [{ titulo: title, status: planned ? row.status : "registrada", em: date(row.em) ?? date(row.at), prazo: text(row.prazo), nota: text(row.nota) ?? text(row.detalhe) }];
  });
}

/** Progress is confirmed only by a step plan, never by counting historical or reply events. */
export function osHistoryProgress(steps: OsHistoryStep[]): number | null {
  const plan = steps.filter(step => step.status && step.status !== "registrada");
  if (!plan.length) return null;
  return Math.min(100, Math.round((plan.filter(s => s.status === "concluida").length + (plan.some(s => s.status === "andamento") ? 0.5 : 0)) / plan.length * 100));
}
