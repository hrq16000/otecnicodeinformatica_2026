import { z } from "zod";
import { OS_STATUS_OPTIONS, type OsStatusId } from "./osStatus";
import { statusMilestone } from "./orderMetrics";
import type { Json } from "@/integrations/supabase/types";

export const ORDER_COLUMNS = "id,lead_id,protocolo,status,modalidade,equipamento,cliente_nome,previsao_conclusao,observacoes_publicas,created_at,updated_at,sintomas,city,neighborhood_slug,marca_modelo,etapas" as const;
export const ORDER_RECEIPT_COLUMNS = "status,previsao_conclusao,observacoes_publicas,etapas,updated_at,equipamento,marca_modelo,sintomas" as const;
export const ORDER_FINANCIAL_COLUMNS = "id,lead_id,protocolo,status,modalidade,equipamento,cliente_nome,previsao_conclusao,observacoes_publicas,created_at,updated_at,sintomas,city,neighborhood_slug,marca_modelo,etapas,valor_cobrado,custo_real" as const;
export const ORDER_FINANCIAL_RECEIPT_COLUMNS = "status,previsao_conclusao,observacoes_publicas,etapas,updated_at,equipamento,marca_modelo,sintomas,valor_cobrado,custo_real" as const;
export const FINANCIAL_UNAVAILABLE = "Campos financeiros indisponíveis; alteração não gravada. Atualize a lista.";
export function missingFinancialColumn(error: { code?: string; message: string }) {
  return (error.code === "42703" || error.code === "PGRST204") && /\b(?:valor_cobrado|custo_real)\b/.test(error.message);
}
export const ORDER_PAGE_SIZE = 500;
export const ORDER_MAX_ROWS = 10_000;
export const CONFIRMATION: Record<OsStatusId,string> = {
  recebida: "Confirme que o atendimento foi efetivamente recebido.",
  em_triagem: "Confirme que a triagem técnica começou.",
  em_laboratorio: "Confirme que o equipamento está em diagnóstico de bancada.",
  aguardando_aprovacao: "Confirme que o diagnóstico foi concluído e o orçamento realmente apresentado ao cliente.",
  em_reparo: "Confirme que o cliente aprovou o orçamento e a execução técnica realmente começou.",
  pronta: "Confirme que o serviço foi concluído e testado.",
  entregue: "Confirme que a entrega ou devolução realmente ocorreu.",
  cancelada: "Confirme que o atendimento foi encerrado sem execução do reparo.",
};
const safeText = (max: number) => z.string().trim().max(max).nullable();
const validDate = z.string().datetime({ offset: true }).nullable();
const monetaryValue = z.number().finite().min(0).max(99999999.99).multipleOf(0.01).nullable();
const status = z.string().refine((v): v is OsStatusId => OS_STATUS_OPTIONS.some(o => o.value === v), "Etapa inválida");
export const editOrderSchema = z.object({
  id: z.string().uuid(),
  expectedUpdatedAt: z.string().min(1).max(80).refine(v => Number.isFinite(Date.parse(v)), "Versão inválida"),
  patch: z.object({
    status: status.optional(), previsao_conclusao: validDate.optional(),
    observacoes_publicas: safeText(4000).optional(), equipamento: safeText(180).optional(),
    marca_modelo: safeText(180).optional(), sintomas: safeText(4000).optional(),
    valor_cobrado: monetaryValue.optional(), custo_real: monetaryValue.optional(),
  }).strict().refine(p => Object.keys(p).length > 0, "Nenhuma alteração"),
  confirmed: z.boolean().optional(),
}).strict();
export type OrderEdit = z.infer<typeof editOrderSchema>;

/** Existing status values only. An operator attestation is not an independent customer signature. */
export function buildOrderUpdate(before: {status: string; etapas: Json}, input: OrderEdit, at: string) {
  const { patch, confirmed } = input;
  let metric: ReturnType<typeof statusMilestone> = null;
  let etapas = before.etapas;
  if (patch.status && patch.status !== before.status) {
    if (confirmed !== true) throw new Error("Confirme o fato operacional antes de alterar a etapa.");
    if (!Array.isArray(etapas)) throw new Error("Histórico incompatível; preserve os registros e revise a ordem.");
    metric = statusMilestone(before.status, patch.status);
    etapas = [...etapas, { status: patch.status, at, confirmed_by_operator: true, ...(metric ? { metric } : {}) }];
  }
  return { update: { ...patch, etapas: etapas ?? [], updated_at: at }, metric };
}

/** Same local mobile format used by the verified customer lookup. Historical rows are not rewritten. */
export function normalizeOrderPhone(value: unknown): string | null {
  if (typeof value !== "string" || !/^\+?[\d\s()-]{11,24}$/.test(value.trim())) return null;
  const digits = value.replace(/\D/g, "");
  const national = digits.length === 13 && digits.startsWith("55") ? digits.slice(2) : digits;
  return /^[1-9][0-9]9\d{8}$/.test(national) ? national : null;
}

// Only grouped operational counts. No protocol, names, phone, notes or free text is exported.
export function buildOrderSummaryCsv(rows: readonly { status: string }[], period: string): string {
  const counts = new Map<string,number>();
  for (const row of rows) {
    const status = OS_STATUS_OPTIONS.find(o => o.value === row.status)?.label ?? "Não classificado";
    counts.set(status, (counts.get(status) ?? 0) + 1);
  }
  const safePeriod = /^\d{4}-\d{2}-\d{2}$/.test(period) ? period : "Não informado";
  return "\uFEFFData do relatório;Etapa;Ordens\r\n" + [...counts].sort(([a],[b]) => a.localeCompare(b, "pt-BR"))
    .map(([label,count]) => [safePeriod,label,String(count)].join(";")).join("\r\n") + "\r\n";
}
