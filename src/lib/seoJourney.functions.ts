import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {isQaEvent} from "@/lib/qaExclusion";
import { readJourneyEventTypes } from "@/lib/journeyEventReader";
import { normalizeOrderPhone } from "@/lib/os/orderOperations";
import { z } from "zod";

export const createSeoOrder = createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .validator((input:unknown)=>{
    const payload = z.object({ leadId: z.string().uuid(), phone: z.string().max(24), name: z.string().trim().min(2).max(120), confirmed: z.literal(true) }).strict().parse(input);
    const phone = normalizeOrderPhone(payload.phone);
    if (!phone) throw new Error("Informe celular brasileiro com DDD válido para a consulta do cliente.");
    return {...payload, phone};
  })
  .handler(async({data,context})=>{
    const {data:admin,error:roleError}=await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
    if(roleError || admin!==true)throw new Error("Acesso restrito à administração");
    const {data:lead,error}=await context.supabase.from("funnel_submissions").select("id,created_at,session_id,utm_source,utm_medium,utm_campaign,journey_id,origin_route,city,neighborhood_slug,service_slug,sintoma,equipamento,marca").eq("id",data.leadId).single();
    if(error || !lead)throw new Error("Chamado não encontrado");
    if(isQaEvent(lead))throw new Error("Chamado de teste não pode gerar atendimento comercial");
    const {data:existing,error:existingError}=await context.supabase.from("ordens_servico").select("id,protocolo").eq("lead_id",lead.id).limit(1).maybeSingle();
    if(existingError)throw new Error("Não foi possível confirmar se o chamado já possui ordem.");
    if(existing)return {...existing, alreadyExists:true as const};
    const {data:order,error:saveError}=await context.supabase.from("ordens_servico").insert({
      // Deterministic primary key for creation from this lead only. The public protocol remains random.
      id:lead.id, protocolo:`OS-OTI-${crypto.randomUUID()}`,cliente_nome:data.name.trim(),telefone:data.phone,
      status:"recebida",equipamento:lead.equipamento,marca_modelo:lead.marca,sintomas:lead.sintoma,lead_id:lead.id,journey_id:lead.journey_id,
      origin_route:lead.origin_route,city:lead.city,neighborhood_slug:lead.neighborhood_slug,service_slug:lead.service_slug,
    }).select("id,protocolo").single();
    // A concurrent insertion (or a retried request) may have committed first.
    if(saveError?.code==="23505"){
      const {data:confirmed,error:confirmError}=await context.supabase.from("ordens_servico")
        .select("id,protocolo").eq("lead_id",lead.id).limit(1).maybeSingle();
      if(!confirmError && confirmed)return {...confirmed,alreadyExists:true as const};
    }
    if(saveError || !order)throw new Error("Não foi possível confirmar a criação da OS. Atualize a lista antes de tentar novamente.");
    return {...order,alreadyExists:false as const};
  });

export const readSeoJourney = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { days: number }) => {
    if (![7,30,90].includes(input.days)) throw new Error("Período inválido");
    return input;
  })
  .handler(async ({ data, context }) => {
    const {data: admin, error: roleError} = await context.supabase.rpc("has_role", {_user_id:context.userId,_role:"admin"});
    if (roleError || admin!==true) throw new Error("Acesso restrito à administração");
    const since = new Date(Date.now() - data.days * 86400000).toISOString();
    const [events, leads, orders] = await Promise.all([
      readJourneyEventTypes(type => context.supabase.from("click_events").select("event_id,cta_location,created_at,session_id,utm_source,utm_medium,utm_campaign,journey_id,event_type,path,problema,cidade,neighborhood_slug,attribution_channel").gte("created_at",since).eq("event_type",type).order("created_at",{ascending:false}).limit(1000)),
      context.supabase.from("funnel_submissions").select("id,created_at,session_id,utm_source,utm_medium,utm_campaign,journey_id,equipamento,sintoma,city,neighborhood_slug,status_atendimento,origin_route,service_slug").gte("created_at",since).order("created_at",{ascending:false}).limit(1000),
      context.supabase.from("ordens_servico").select("id,protocolo,created_at,status,lead_id,journey_id,etapas").gte("created_at",since).order("created_at",{ascending:false}).limit(1000),
    ]);
    const error = leads.error ?? orders.error;
    if (error || !Array.isArray(leads.data) || !Array.isArray(orders.data)) throw new Error("Não foi possível confirmar a leitura da jornada.");
    return { events: events.data, leads: leads.data, orders: orders.data, since, limited: events.limited || [leads.data,orders.data].some(rows => (rows?.length ?? 0) >= 1000), fetchedAt: new Date().toISOString() };
  });

export const linkSeoOrder = createServerFn({method:"POST"})
  .middleware([requireSupabaseAuth])
  .validator((input: { leadId: string; orderId: string }) => {
    return z.object({ leadId: z.string().uuid(), orderId: z.string().uuid() }).strict().parse(input);
  })
  .handler(async ({data,context}) => {
    const {data:admin,error:roleError} = await context.supabase.rpc("has_role",{_user_id:context.userId,_role:"admin"});
    if (roleError || admin!==true) throw new Error("Acesso restrito à administração");
    const {data:lead,error} = await context.supabase.from("funnel_submissions").select("id,journey_id,origin_route,city,neighborhood_slug,service_slug,created_at,session_id,utm_source,utm_medium,utm_campaign").eq("id",data.leadId).single();
    if (error || !lead) throw new Error("Solicitação não encontrada");
    if (isQaEvent(lead)) throw new Error("Chamado de teste não pode ser vinculado a uma ordem comercial");
    const { data: linked, error: linkedError } = await context.supabase.from("ordens_servico").select("id").eq("lead_id", lead.id).limit(1).maybeSingle();
    if(linkedError || (linked && linked.id !== data.orderId)) throw new Error("Já existe vínculo ou não foi possível verificá-lo");
    if(linked?.id === data.orderId) return {ok:true};
    const result = await context.supabase.from("ordens_servico").update({lead_id:lead.id,journey_id:lead.journey_id,origin_route:lead.origin_route,city:lead.city,neighborhood_slug:lead.neighborhood_slug,service_slug:lead.service_slug}).eq("id",data.orderId).is("lead_id",null).gte("created_at",lead.created_at).select("id").single();
    if (result.error || !result.data) throw new Error("OS já vinculada, anterior à solicitação ou indisponível");
    return {ok:true};
  });