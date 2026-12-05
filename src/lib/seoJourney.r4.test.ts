import {describe,it,expect,beforeEach,vi} from "vitest";
const mocks=vi.hoisted(()=>({from:vi.fn(),rpc:vi.fn()}));
vi.mock("@/integrations/supabase/auth-middleware",()=>({requireSupabaseAuth:{}}));
vi.mock("@tanstack/react-start",()=>({createServerFn:()=>({middleware:()=>({validator:()=>({handler:(handler:unknown)=>handler})})})}));
import {createSeoOrder,linkSeoOrder} from "./seoJourney.functions";
const leadId="00000000-0000-4000-8000-000000000011",legacyId="00000000-0000-4000-8000-000000000022";
const time="2026-12-05T12:00:00.000Z";
type Row={id:string;protocolo:string;lead_id:string|null;created_at:string;updated_at:string;etapas:unknown[];[key:string]:unknown};
let orders:Row[],inserts:number,updates:number,loseAck:boolean;
let leadRead:'ok'|'missing'|'error'|'throw',orderRead:'ok'|'error'|'throw',failReadAfterWrite:boolean;
let lead:{id:string;created_at:string;utm_source:string;utm_medium:string;utm_campaign:string;session_id:string;equipamento:string;marca:string;sintoma:string};
const receipt=(r:Row)=>({id:r.id,protocolo:r.protocolo});
function table(name:string){
 if(name==="funnel_submissions")return {select:()=>({eq:()=>({maybeSingle:async()=>{
  if(leadRead==="throw")throw Error("Synthetic lead timeout");
  if(leadRead==="error")return {data:null,error:{code:"08006"}};
  return {data:leadRead==="missing"?null:lead,error:null};
 }})})};
 if(name!=="ordens_servico")throw Error("Unexpected table");
 return {
  select:(columns:string)=>{
    let key="",value="";
    const query={eq:(field:string,v:string)=>{key=field;value=v;return query},limit:(n:number)=>{expect(n).toBe(2);return query},
      maybeSingle:async()=>{if(orderRead==="throw")throw Error("Synthetic order timeout");if(orderRead==="error")return {data:null,error:{code:"08006"}};const found=orders.filter(r=>r[key]===value);return found.length>1?{data:null,error:{code:"PGRST116"}}:{data:found[0]?(key==="lead_id"?receipt(found[0]):found[0]):null,error:null}},
      single:async()=>({data:orders.find(r=>r[key]===value)??null,error:null})};
    return query;
  },
  insert:(data:Row)=>({select:()=>({single:async()=>{
    if(orders.some(r=>r.id===data.id))return {data:null,error:{code:"23505"}};
    inserts++;const row={...data,created_at:time,updated_at:time};orders.push(row);
    if(failReadAfterWrite)orderRead="error";
    if(loseAck){loseAck=false;throw Error("Synthetic timeout after insert")}
    return {data:receipt(row),error:null};
  }})}),
  update:(patch:Partial<Row>)=>{
    const checks:Record<string,unknown>={};const query={eq:(k:string,v:unknown)=>{checks[k]=v;return query},is:(k:string,v:unknown)=>{checks[k]=v;return query},gte:()=>query,
      select:()=>({maybeSingle:async()=>{
        const row=orders.find(r=>Object.entries(checks).every(([k,v])=>r[k]===v));
        if(!row)return {data:null,error:null};
        updates++;Object.assign(row,patch);
        if(failReadAfterWrite)orderRead="throw";
        if(loseAck){loseAck=false;throw Error("Synthetic timeout after link")}
        return {data:receipt(row),error:null};
      }})};
    return query;
  }
 };
}
type Handler=(args:{data:unknown;context:{userId:string;supabase:typeof mocks}})=>Promise<unknown>;
const run=(handler:unknown,data:unknown)=>(handler as Handler)({data,context:{userId:"synthetic-admin",supabase:mocks}});
const input={leadId,name:"Cliente sintético",phone:"41990000000",confirmed:true};
const legacy=():Row=>({id:legacyId,lead_id:null,protocolo:"OS-SINTETICA",created_at:time,updated_at:time,etapas:[]});
beforeEach(()=>{
 orders=[];inserts=0;updates=0;loseAck=false;leadRead='ok';orderRead='ok';failReadAfterWrite=false;
 lead={id:leadId,created_at:time,utm_source:"synthetic",utm_medium:"",utm_campaign:"",session_id:"synthetic",equipamento:"Notebook",marca:"Modelo sintético",sintoma:"Relato sintético"};
 mocks.from.mockReset().mockImplementation(table);mocks.rpc.mockReset().mockResolvedValue({data:true,error:null});
});
describe("criação e vínculo de OS a partir de lead persistido",()=>{
 it("converge duas criações concorrentes sem reprecificar ou sobrescrever",async()=>{
  const pair=await Promise.all([run(createSeoOrder,input),run(createSeoOrder,{...input,name:"Outro nome sintético"})]);
  expect(pair).toEqual([expect.objectContaining({id:leadId}),expect.objectContaining({id:leadId})]);
  expect(inserts).toBe(1);expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({status:"recebida",equipamento:"Notebook",marca_modelo:"Modelo sintético",sintomas:"Relato sintético",lead_id:leadId,etapas:[expect.objectContaining({status:"recebida",confirmed_by_operator:true})]});
 });
 it("confirma recibo após resposta perdida e bloqueia duplicidade legada prévia",async()=>{
  loseAck=true;expect(await run(createSeoOrder,input)).toMatchObject({id:leadId,alreadyExists:true});
  expect(inserts).toBe(1);
  orders.push({...legacy(),lead_id:leadId});
  await expect(run(createSeoOrder,input)).rejects.toThrow("vínculo único");
  expect(inserts).toBe(1);
 });
 it("recusa lead QA ou revogação após leitura sem persistir",async()=>{
  lead.utm_source="qa";
  await expect(run(createSeoOrder,input)).rejects.toThrow("teste");
  lead.utm_source="synthetic";
  mocks.rpc.mockResolvedValueOnce({data:true,error:null}).mockResolvedValueOnce({data:false,error:null});
  await expect(run(createSeoOrder,input)).rejects.toThrow("Acesso restrito");
  expect(inserts).toBe(0);
 });
 it("vínculo respeita versão selecionada e recupera confirmação perdida sem repetir escrita",async()=>{
  orders=[legacy()];
  const data={leadId,orderId:legacyId,expectedUpdatedAt:"2026-12-04T12:00:00.000Z"};
  await expect(run(linkSeoOrder,data)).rejects.toThrow("OS alterada");
  expect(updates).toBe(0);
  loseAck=true;
  expect(await run(linkSeoOrder,{...data,expectedUpdatedAt:time})).toEqual({ok:true});
  expect(await run(linkSeoOrder,{...data,expectedUpdatedAt:time})).toEqual({ok:true});
  expect(updates).toBe(1);
  expect(orders[0].etapas).toEqual([expect.objectContaining({operation_kind:"link_lead",confirmed_by_operator:true})]);
 });
 it("distingue ausência confirmada de falha de leitura do lead, sem gravar",async()=>{
  leadRead="missing";
  await expect(run(createSeoOrder,input)).rejects.toThrow("Chamado não encontrado");
  const data={leadId,orderId:legacyId,expectedUpdatedAt:time};
  await expect(run(linkSeoOrder,data)).rejects.toThrow("Solicitação não encontrada");
  for(const failure of ["error","throw"] as const){
    leadRead=failure;
    await expect(run(createSeoOrder,input)).rejects.toThrow("Consulta indisponível antes de gravar");
    await expect(run(linkSeoOrder,data)).rejects.toThrow("Consulta indisponível antes de gravar");
  }
  expect(inserts).toBe(0);expect(updates).toBe(0);
 });
 it("não confunde indisponibilidade da consulta de vínculos com duplicidade",async()=>{
  orderRead="error";
  await expect(run(createSeoOrder,input)).rejects.toThrow("Consulta indisponível antes de gravar");
  await expect(run(linkSeoOrder,{leadId,orderId:legacyId,expectedUpdatedAt:time})).rejects.toThrow("Consulta indisponível antes de gravar");
  expect(inserts).toBe(0);expect(updates).toBe(0);
 });
 it("classifica falha de readback após INSERT como desconhecida e reconcilia o mesmo UUID sem duplicar",async()=>{
  failReadAfterWrite=true;
  await expect(run(createSeoOrder,input)).rejects.toThrow("Resultado desconhecido");
  expect(inserts).toBe(1);
  await expect(run(createSeoOrder,input)).rejects.toThrow("Consulta indisponível antes de gravar");
  orderRead="ok";failReadAfterWrite=false;
  expect(await run(createSeoOrder,input)).toMatchObject({id:leadId,alreadyExists:true});
  expect(inserts).toBe(1);
 });
 it("classifica falha de readback após vínculo como desconhecida e reconcilia a mesma OS sem novo evento",async()=>{
  orders=[legacy()];failReadAfterWrite=true;
  const data={leadId,orderId:legacyId,expectedUpdatedAt:time};
  await expect(run(linkSeoOrder,data)).rejects.toThrow("Resultado desconhecido");
  orderRead="ok";failReadAfterWrite=false;
  expect(await run(linkSeoOrder,data)).toEqual({ok:true});
  expect(updates).toBe(1);expect(orders[0].etapas).toHaveLength(1);
 });
});
