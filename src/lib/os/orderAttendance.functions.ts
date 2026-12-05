import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildOrderUpdate, editOrderSchema, ORDER_COLUMNS, ORDER_RECEIPT_COLUMNS, ORDER_PAGE_SIZE, ORDER_MAX_ROWS } from "./orderOperations";

export const respondToOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input:unknown)=>z.object({ id: z.string().uuid(), expectedUpdatedAt: z.string(), text: z.string().trim().min(1).max(4000) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || admin !== true) throw new Error("Acesso administrativo necessário");
    const { data: order, error } = await context.supabase.from("ordens_servico").select("etapas,updated_at").eq("id", data.id).single();
    if (error || !order) throw new Error("Ordem indisponível");
    if (order.updated_at !== data.expectedUpdatedAt) throw new Error("Ordem alterada; atualize a lista antes de responder");
    const at = new Date().toISOString();
    if (!Array.isArray(order.etapas)) throw new Error("Histórico incompatível; preserve os registros e revise a ordem.");
    const etapas = [...order.etapas, { metric: "responded", at, titulo: "Resposta do atendimento", em: at, detalhe: data.text }];
    const { data: saved, error: saveError } = await context.supabase.from("ordens_servico")
      .update({ etapas, observacoes_publicas: data.text, updated_at: at })
      .eq("id", data.id).eq("updated_at", order.updated_at)
      .select("etapas,observacoes_publicas,updated_at").maybeSingle();
    if (saveError || !saved) throw new Error("Resposta não salva; atualize a ordem e tente novamente");
    // Preserve a versão efetivamente confirmada, inclusive a precisão do banco.
    return saved;
  });

// Read and edit with the authenticated user's RLS context; role checked on every server call.
export const readOrdersPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ offset: z.number().int().min(0).max(ORDER_MAX_ROWS - ORDER_PAGE_SIZE).multipleOf(ORDER_PAGE_SIZE) }).strict().parse(input))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || admin !== true) return { kind: "denied" as const };
    const result = await context.supabase.from("ordens_servico").select(ORDER_COLUMNS, { count: "exact" })
      .order("created_at", { ascending: false }).order("id").range(data.offset, data.offset + ORDER_PAGE_SIZE - 1);
    if (result.status === 401 || result.status === 403 || result.error?.code === "42501") return { kind: "denied" as const };
    if (result.error || !Array.isArray(result.data) || result.count === null) return { kind: "unavailable" as const };
    return { kind: "ok" as const, rows: result.data, count: result.count };
  });

export const editOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => editOrderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || admin !== true) throw new Error("Acesso administrativo necessário");
    const { data: before, error } = await context.supabase.from("ordens_servico")
      .select("status,etapas,updated_at").eq("id", data.id).single();
    if (error || !before) throw new Error("Ordem indisponível");
    if (before.updated_at !== data.expectedUpdatedAt) throw new Error("Ordem alterada; atualize a lista antes de editar");
    const { update, metric } = buildOrderUpdate(before, data, new Date().toISOString());
    const result = await context.supabase.from("ordens_servico").update(update)
      .eq("id", data.id).eq("status", before.status).eq("updated_at", before.updated_at)
      .select(ORDER_RECEIPT_COLUMNS).maybeSingle();
    if (result.status === 401 || result.status === 403 || result.error?.code === "42501") throw new Error("Acesso administrativo necessário");
    if (result.error || !result.data) throw new Error("Ordem não salva; atualize a lista e tente novamente");
    return { order: result.data, metric };
  });

// Revalidate permission at the moment an administrator explicitly requests a local summary.
export const authorizeOrderSummaryExport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({}).strict().parse(input))
  .handler(async ({ context }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { authorized: !error && admin === true };
  });
