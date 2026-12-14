import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {isQaEvent} from "@/lib/qaExclusion";
import { readJourneyEventTypes } from "@/lib/journeyEventReader";
import { missingFinancialColumn, normalizeOrderPhone } from "@/lib/os/orderOperations";
import { prepareCommercialOrderReview, type CommercialOrderLead, type CommercialLinkedOrder, type CommercialOrderReview } from "@/lib/os/commercialOrderAdapter";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
type JourneyContext={supabase:SupabaseClient<Database>;userId:string};
type LeadRow = Database["public"]["Tables"]["funnel_submissions"]["Row"];
type OrderRow = Database["public"]["Tables"]["ordens_servico"]["Row"];
type LinkedOrder = Pick<OrderRow, "id" | "protocolo">;
type LeadAttribution = Pick<LeadRow, "id" | "created_at" | "session_id" | "utm_source" | "utm_medium" | "utm_campaign" | "journey_id" | "origin_route" | "city" | "neighborhood_slug" | "service_slug">;
type CreateOrderLead = LeadAttribution & Pick<LeadRow, "sintoma" | "equipamento" | "marca">;
type LinkOrderSnapshot = Pick<OrderRow, "id" | "lead_id" | "created_at" | "updated_at" | "etapas">;
async function requireJourneyAdmin(context:JourneyContext){
  const {data,error}=await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
  if(error||data!==true)throw new Error("Acesso restrito à administração");
}
const UNKNOWN_LEAD_RESULT="Resultado desconhecido. Atualize a jornada e repita somente o mesmo chamado e a mesma OS.";
const PREWRITE_READ_UNAVAILABLE="Consulta indisponível antes de gravar. Atualize e tente novamente.";
type JourneyRead<T>={data:T|null;error:{code?:string}|null};
async function readMutationRow<T>(context:JourneyContext,read:()=>PromiseLike<JourneyRead<T>>,afterWrite=false,checkUnique=false){
  let result:JourneyRead<T>|null=null;
  try{result=await read()}catch{/* A rejected read is not evidence of absence. */}
  await requireJourneyAdmin(context);
  if(!result || result.error){
    if(checkUnique && result?.error?.code==="PGRST116"){
      throw new Error(afterWrite
        ? "Resultado desconhecido. Há conflito de vínculo; atualize a jornada antes de operar."
        : "Não foi possível identificar um vínculo único. Revise a jornada antes de operar.");
    }
    throw new Error(afterWrite?UNKNOWN_LEAD_RESULT:PREWRITE_READ_UNAVAILABLE);
  }
  return result.data;
}
async function findLeadOrder(context:JourneyContext,leadId:string,afterWrite=false){
  // Two matches are an integrity conflict: never hide them by selecting the first.
  return readMutationRow<LinkedOrder>(context,async()=>await context.supabase.from("ordens_servico").select("id,protocolo").eq("lead_id",leadId).limit(2).maybeSingle(),afterWrite,true);
}

export const createSeoOrder = createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .validator((input:unknown)=>{
    const payload = z.object({ leadId: z.string().uuid(), phone: z.string().max(24), name: z.string().trim().min(2).max(120), confirmed: z.literal(true) }).strict().parse(input);
    const phone = normalizeOrderPhone(payload.phone);
    if (!phone) throw new Error("Informe celular brasileiro com DDD válido para a consulta do cliente.");
    return {...payload, phone};
  })
  .handler(async({data,context})=>{
    await requireJourneyAdmin(context);
    const lead=await readMutationRow<CreateOrderLead>(context,async()=>await context.supabase.from("funnel_submissions").select("id,created_at,session_id,utm_source,utm_medium,utm_campaign,journey_id,origin_route,city,neighborhood_slug,service_slug,sintoma,equipamento,marca").eq("id",data.leadId).maybeSingle());
    if(!lead)throw new Error("Chamado não encontrado");
    if(isQaEvent(lead))throw new Error("Chamado de teste não pode gerar atendimento comercial");
    const existing=await findLeadOrder(context,lead.id);
    if(existing)return {...existing,alreadyExists:true as const};
    const insert=async()=>context.supabase.from("ordens_servico").insert({
      id:lead.id, protocolo:`OS-OTI-${crypto.randomUUID()}`,cliente_nome:data.name.trim(),telefone:data.phone,
      status:"recebida",equipamento:lead.equipamento,marca_modelo:lead.marca,sintomas:lead.sintoma,lead_id:lead.id,journey_id:lead.journey_id,
      origin_route:lead.origin_route,city:lead.city,neighborhood_slug:lead.neighborhood_slug,service_slug:lead.service_slug,
      etapas:[{status:"recebida",at:new Date().toISOString(),confirmed_by_operator:true}],
    }).select("id,protocolo").single();
    let created: Awaited<ReturnType<typeof insert>>|null=null;
    try{created=await insert()}catch{/* A network exception does not prove rollback. */}
    const confirmed=await findLeadOrder(context,lead.id,true);
    if(!confirmed)throw new Error(UNKNOWN_LEAD_RESULT);
    return {...confirmed,alreadyExists:!(created && !created.error && created.data?.id===confirmed.id)};

  });

// Targeted mode of the existing authenticated read. The bounded reporting
// list cannot prove absence of a lead/order or uniqueness of a link.
async function readCommercialContext(context: JourneyContext, leadId: string) {
  const lead = await readMutationRow<CommercialOrderLead & Pick<LeadRow, "wa_message">>(
    context, async () => await context.supabase.from("funnel_submissions")
      .select("id,created_at,session_id,utm_source,utm_medium,utm_campaign,journey_id,origin_route,city,neighborhood_slug,service_slug,sintoma,equipamento,marca,requires_coleta,wa_message")
      .eq("id",leadId).maybeSingle(),
  );
  const review = (orderLink: Parameters<typeof prepareCommercialOrderReview>[0]["orderLink"]): CommercialOrderReview =>
    prepareCommercialOrderReview({
      leadRead: lead ? { status: "confirmed", lead } : { status: "unconfirmed" },
      orderLink, quote: null, approval: null,
    });
  const eligible = review({status:"absent"});
  if (!lead || lead.id !== leadId || eligible.status === "blocked")
    return {review: lead && lead.id !== leadId ? {status:"blocked" as const,reason:"invalid_lead" as const} : eligible, history:null};
  const read = async (financial: boolean) => {
    const columns = financial
      ? "id,lead_id,created_at,updated_at,status,protocolo,etapas,valor_cobrado,custo_real" as const
      : "id,lead_id,created_at,updated_at,status,protocolo,etapas" as const;
    let result: {data:CommercialLinkedOrder|null; error:{code?:string;message:string}|null} | null = null;
    try {
      result = await context.supabase.from("ordens_servico").select(columns)
        .eq("lead_id",leadId).limit(2).maybeSingle();
    } catch { /* Never equate a rejected lookup with absence. */ }
    await requireJourneyAdmin(context);
    return result;
  };
  let result = await read(true);
  if (result?.error && missingFinancialColumn(result.error)) result = await read(false);
  if (result?.error?.code === "PGRST116") return {review:review({status:"conflict"}),history:null};
  if (!result || result.error) return {review:review({status:"unknown"}),history:null};
  const prepared = review(result.data ? {status:"linked",order:result.data} : {status:"absent"});
  return {review:prepared,history:prepared.status === "review" ? lead.wa_message : null};
}

export const readSeoJourney = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.union([
    z.object({ days: z.number().refine(days => [7,30,90].includes(days), "Período inválido") }).strict(),
    z.object({ commercialLeadId: z.string().uuid() }).strict(),
  ]).parse(input))
  .handler(async ({ data, context }) => {
    await requireJourneyAdmin(context);
    if ("commercialLeadId" in data) return {
      kind: "commercial" as const, ...await readCommercialContext(context,data.commercialLeadId),
    };
    const since = new Date(Date.now() - data.days * 86400000).toISOString();
    const [events, leads, orders] = await Promise.all([
      readJourneyEventTypes(type => context.supabase.from("click_events").select("event_id,cta_location,created_at,session_id,utm_source,utm_medium,utm_campaign,journey_id,event_type,path,problema,cidade,neighborhood_slug,attribution_channel").gte("created_at",since).eq("event_type",type).order("created_at",{ascending:false}).limit(1000)),
      context.supabase.from("funnel_submissions").select("id,created_at,session_id,utm_source,utm_medium,utm_campaign,journey_id,equipamento,sintoma,city,neighborhood_slug,status_atendimento,origin_route,service_slug").gte("created_at",since).order("created_at",{ascending:false}).limit(1000),
      context.supabase.from("ordens_servico").select("id,protocolo,created_at,updated_at,status,lead_id,journey_id,etapas").gte("created_at",since).order("created_at",{ascending:false}).limit(1000),
    ]);
    await requireJourneyAdmin(context);
    const error = leads.error ?? orders.error;
    if (error || !Array.isArray(leads.data) || !Array.isArray(orders.data)) throw new Error("Não foi possível confirmar a leitura da jornada.");
    return { kind:"journey" as const, events: events.data, leads: leads.data, orders: orders.data, since, limited: events.limited || [leads.data,orders.data].some(rows => (rows?.length ?? 0) >= 1000), fetchedAt: new Date().toISOString() };
  });

export const linkSeoOrder = createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .validator((input:unknown)=>z.object({leadId:z.string().uuid(),orderId:z.string().uuid(),expectedUpdatedAt:z.string().min(1).max(80).refine(v=>Number.isFinite(Date.parse(v)))}).strict().parse(input))
  .handler(async({data,context})=>{
    await requireJourneyAdmin(context);
    const lead=await readMutationRow<LeadAttribution>(context,async()=>await context.supabase.from("funnel_submissions").select("id,journey_id,origin_route,city,neighborhood_slug,service_slug,created_at,session_id,utm_source,utm_medium,utm_campaign").eq("id",data.leadId).maybeSingle());
    if(!lead)throw new Error("Solicitação não encontrada");
    if(isQaEvent(lead))throw new Error("Chamado de teste não pode ser vinculado a uma ordem comercial");
    const linked=await findLeadOrder(context,lead.id);
    if(linked?.id===data.orderId)return {ok:true as const};
    if(linked)throw new Error("Já existe vínculo com outra OS.");
    const before=await readMutationRow<LinkOrderSnapshot>(context,async()=>await context.supabase.from("ordens_servico").select("id,lead_id,created_at,updated_at,etapas").eq("id",data.orderId).maybeSingle());
    if(!before)throw new Error("OS indisponível");
    if(before.lead_id!==null || before.updated_at!==data.expectedUpdatedAt || before.created_at<lead.created_at)throw new Error("OS alterada, já vinculada ou anterior à solicitação. Atualize e selecione novamente.");
    if(!Array.isArray(before.etapas))throw new Error("Histórico incompatível; revise a ordem antes de vincular.");
    await requireJourneyAdmin(context);
    const at=new Date().toISOString();
    const etapas=[...before.etapas,{operation_kind:"link_lead",at,confirmed_by_operator:true}];
    try{await context.supabase.from("ordens_servico").update({lead_id:lead.id,journey_id:lead.journey_id,origin_route:lead.origin_route,city:lead.city,neighborhood_slug:lead.neighborhood_slug,service_slug:lead.service_slug,etapas,updated_at:at})
      .eq("id",data.orderId).eq("updated_at",data.expectedUpdatedAt).is("lead_id",null).gte("created_at",lead.created_at).select("id").maybeSingle()}catch{/* Reconcile rather than guessing rollback. */}
    const receipt=await findLeadOrder(context,lead.id,true);
    if(receipt?.id===data.orderId)return {ok:true as const};
    if(receipt)throw new Error("Já existe vínculo com outra OS.");
    throw new Error(UNKNOWN_LEAD_RESULT);
  });
