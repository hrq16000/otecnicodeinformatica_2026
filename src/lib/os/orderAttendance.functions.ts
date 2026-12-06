import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildOrderUpdate, editOrderSchema, ORDER_COLUMNS, ORDER_RECEIPT_COLUMNS, ORDER_FINANCIAL_COLUMNS, ORDER_FINANCIAL_RECEIPT_COLUMNS, missingFinancialColumn, FINANCIAL_UNAVAILABLE, ORDER_PAGE_SIZE, ORDER_MAX_ROWS } from "./orderOperations";
import { publicOrderMetricMilestones } from "./orderMetrics";
import { makeOperationMarker, matchOperation, operationIdSchema, UNKNOWN_ORDER_RESULT, type OperationMarker } from "./orderMutationReceipt";

type AdminContext={supabase: SupabaseClient<Database>; userId: string};
async function checkAdmin(context: AdminContext) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  return !error && data===true;
}
async function assertAdmin(context: AdminContext) {
  if(!await checkAdmin(context))throw new Error("Acesso administrativo necessário");
}
function denied(result: {status?:number;error?:{code?:string}|null}) {
  return result.status===401 || result.status===403 || result.error?.code==="42501";
}
async function readReceipt(context: AdminContext, id: string, financial=false, financialPreflight=false) {
  const lookup=context.supabase.from("ordens_servico");
  const result=financial
    ? await lookup.select(ORDER_FINANCIAL_RECEIPT_COLUMNS).eq("id",id).single()
    : await lookup.select(ORDER_RECEIPT_COLUMNS).eq("id",id).single();
  if(denied(result))throw new Error("Acesso administrativo necessário");
  if(financialPreflight && financial && result.error && missingFinancialColumn(result.error))throw new Error(FINANCIAL_UNAVAILABLE);
  if(result.error || !result.data)throw new Error(UNKNOWN_ORDER_RESULT);
  await assertAdmin(context);
  return result.data;
}
function hasMarker(history: Database["public"]["Tables"]["ordens_servico"]["Row"]["etapas"], marker:OperationMarker) {
  const match=matchOperation(history,marker);
  if(match==="conflict")throw new Error("Identificador de operação incompatível ou histórico incompatível.");
  return match==="confirmed";
}
async function reconcile(context: AdminContext,id:string,marker:OperationMarker,expected:string,financial=false) {
  const current=await readReceipt(context,id,financial);
  if(hasMarker(current.etapas,marker))return current;
  if(current.updated_at!==expected)throw new Error("Ordem alterada; atualize a lista antes de editar ou responder");
  throw new Error(UNKNOWN_ORDER_RESULT);
}

export const respondToOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input:unknown)=>z.object({ id: z.string().uuid(), operationId:operationIdSchema, expectedUpdatedAt: z.string().min(1).max(80).refine(v=>Number.isFinite(Date.parse(v))), text: z.string().trim().min(1).max(4000) }).strict().parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const at=new Date().toISOString();
    const marker=await makeOperationMarker(data.operationId,"reply",context.userId,{id:data.id,expectedUpdatedAt:data.expectedUpdatedAt,text:data.text},at);
    const order=await readReceipt(context,data.id);
    if(hasMarker(order.etapas,marker))return order;
    if(order.updated_at!==data.expectedUpdatedAt)throw new Error("Ordem alterada; atualize a lista antes de responder");
    if(!Array.isArray(order.etapas))throw new Error("Histórico incompatível; preserve os registros e revise a ordem.");
    const etapas=[...order.etapas,{...marker,metric:"responded",titulo:"Resposta do atendimento",em:at,detalhe:data.text}];
    // One CAS updates history and public observation together. No outbound message is sent.
    const write=async()=>context.supabase.from("ordens_servico")
      .update({etapas,observacoes_publicas:data.text,updated_at:at})
      .eq("id",data.id).eq("updated_at",order.updated_at).select(ORDER_RECEIPT_COLUMNS).maybeSingle();
    let result: Awaited<ReturnType<typeof write>>;
    try{result=await write()}catch{return reconcile(context,data.id,marker,order.updated_at)}
    if(denied(result))throw new Error("Acesso administrativo necessário");
    await assertAdmin(context);
    if(!result.error && result.data && hasMarker(result.data.etapas,marker))return result.data;
    return reconcile(context,data.id,marker,order.updated_at);
  });

export const readOrdersPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ offset: z.number().int().min(0).max(ORDER_MAX_ROWS - ORDER_PAGE_SIZE).multipleOf(ORDER_PAGE_SIZE), includeFinancial:z.boolean().optional() }).strict().parse(input))
  .handler(async ({ data, context }) => {
    if(!await checkAdmin(context))return {kind:"denied" as const};
    const financial=data.includeFinancial!==false;
    const table=context.supabase.from("ordens_servico");
    const query=financial ? table.select(ORDER_FINANCIAL_COLUMNS,{count:"exact"}) : table.select(ORDER_COLUMNS,{count:"exact"});
    const result=await query.order("created_at",{ascending:false}).order("id").range(data.offset,data.offset+ORDER_PAGE_SIZE-1);
    if(denied(result) || !await checkAdmin(context))return {kind:"denied" as const};
    if(financial && result.error && missingFinancialColumn(result.error))return {kind:"financial-missing" as const};
    if(result.error || !Array.isArray(result.data) || result.count===null)return {kind:"unavailable" as const};
    if(financial && result.data.some(row=>!(("valor_cobrado" in row)&&("custo_real" in row))))return {kind:"unavailable" as const};
    return {kind:"ok" as const,rows:result.data,count:result.count};
  });

export const editOrder = createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .validator((input:unknown)=>{
    const {operationId,...payload}=z.object({operationId:operationIdSchema}).passthrough().parse(input);
    return {...editOrderSchema.parse(payload),operationId};
  })
  .handler(async ({data,context})=>{
    await assertAdmin(context);
    const at=new Date().toISOString();
    const marker=await makeOperationMarker(data.operationId,"edit",context.userId,{id:data.id,expectedUpdatedAt:data.expectedUpdatedAt,patch:data.patch,confirmed:data.confirmed===true},at);
    const financial="valor_cobrado" in data.patch || "custo_real" in data.patch;
    const before=await readReceipt(context,data.id,financial,true);
    if(hasMarker(before.etapas,marker))return {order:before,metric:null};
    if(before.updated_at!==data.expectedUpdatedAt)throw new Error("Ordem alterada; atualize a lista antes de editar");
    const {update,metric}=buildOrderUpdate(before,data,at);
    if(!Array.isArray(update.etapas))throw new Error("Histórico incompatível; preserve os registros e revise a ordem.");
    // Preserve existing milestones. Add a non-public, title-less receipt for every edit.
    const etapas=[...update.etapas,marker];
    const write=async()=>{
      const mutation=context.supabase.from("ordens_servico").update({...update,etapas})
        .eq("id",data.id).eq("status",before.status).eq("updated_at",before.updated_at);
      return financial
        ? mutation.select(ORDER_FINANCIAL_RECEIPT_COLUMNS).maybeSingle()
        : mutation.select(ORDER_RECEIPT_COLUMNS).maybeSingle();
    };
    let result: Awaited<ReturnType<typeof write>>;
    try{result=await write()}catch{return {order:await reconcile(context,data.id,marker,before.updated_at,financial),metric:null}}
    if(denied(result))throw new Error("Acesso administrativo necessário");
    await assertAdmin(context);
    if(financial && result.error && missingFinancialColumn(result.error))throw new Error(FINANCIAL_UNAVAILABLE);
    if(!result.error && result.data && hasMarker(result.data.etapas,marker))return {order:result.data,metric};
    return {order:await reconcile(context,data.id,marker,before.updated_at,financial),metric:null};
  });

export const authorizeOrderSummaryExport = createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .validator((input:unknown)=>z.object({}).strict().parse(input))
  .handler(async({context})=>({authorized:await checkAdmin(context)}));

/** Bounded admin-only weekly indicators, without customer or financial fields. */
export const readOrderMetricsPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((value:unknown) => z.object({ offset: z.number().int().min(0).max(ORDER_MAX_ROWS - ORDER_PAGE_SIZE).multipleOf(ORDER_PAGE_SIZE) }).strict().parse(value))
  .handler(async ({ data, context }) => {
    if (!await checkAdmin(context)) return { kind: "denied" as const };
    const result = await context.supabase.from("ordens_servico")
      .select("id,created_at,status,etapas", { count: "exact" }).order("id")
      .range(data.offset, data.offset + ORDER_PAGE_SIZE - 1);
    if (denied(result) || !await checkAdmin(context)) return { kind: "denied" as const };
    if (result.error || !Array.isArray(result.data) || result.count === null) return { kind: "unavailable" as const };
    return { kind: "ok" as const, count: result.count, rows: result.data.map(row => ({
      id: row.id, created_at: row.created_at, status: row.status,
      sintomas: null, city: null, neighborhood_slug: null,
      etapas: publicOrderMetricMilestones(row.etapas),
    })) };
  });
