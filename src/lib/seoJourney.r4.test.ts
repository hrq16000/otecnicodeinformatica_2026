import {describe,it,expect,beforeEach,vi} from "vitest";
const mocks=vi.hoisted(()=>({from:vi.fn(),rpc:vi.fn()}));
vi.mock("@/integrations/supabase/auth-middleware",()=>({requireSupabaseAuth:{}}));
vi.mock("@tanstack/react-start",()=>({createServerFn:()=>({middleware:()=>({validator:()=>({handler:(handler:unknown)=>handler})})})}));
import {createSeoOrder,linkSeoOrder} from "./seoJourney.functions";
const leadId="00000000-0000-4000-8000-000000000011",legacyId="00000000-0000-4000-8000-000000000022";
const time="2026-12-05T12:00:00.000Z";
type Row={id:string;protocolo:string;lead_id:string|null;created_at:string;updated_at:string;etapas:unknown[];[key:string]:unknown};
let orders:Row[],inserts:number,updates:number,loseAck:boolean;
let lead:{id:string;created_at:string;utm_source:string;utm_medium:string;utm_campaign:string;session_id:string;equipamento:string;marca:string;sintoma:string};
const receipt=(r:Row)=>({id:r.id,protocolo:r.protocolo});
function table(name:string){
 if(name==="funnel_submissions")return {select:()=>({eq:()=>({single:async()=>({data:lead,error:null})})})};
 if(name!=="ordens_servico")throw Error("Unexpected table");
 return {
  select:(columns:string)=>{
    let key="",value="";
    const query={eq:(field:string,v:string)=>{key=field;value=v;return query},limit:(n:number)=>{expect(n).toBe(2);return query},
      maybeSingle:async()=>{const found=orders.filter(r=>r[key]===value);return found.length>1?{data:null,error:{code:"PGRST116"}}:{data:found[0]?receipt(found[0]):null,error:null}},
      single:async()=>({data:orders.find(r=>r[key]===value)??null,error:null})};
    return query;
  },
  insert:(data:Row)=>({select:()=>({single:async()=>{
    if(orders.some(r=>r.id===data.id))return {data:null,error:{code:"23505"}};
    inserts++;const row={...data,created_at:time,updated_at:time};orders.push(row);
    if(loseAck){loseAck=false;throw Error("Synthetic timeout after insert")}
    return {data:receipt(row),error:null};
  }})}),
  update:(patch:Partial<Row>)=>{
    const checks:Record<string,unknown>={};const query={eq:(k:string,v:unknown)=>{checks[k]=v;return query},is:(k:string,v:unknown)=>{checks[k]=v;return query},gte:()=>query,
      select:()=>({maybeSingle:async()=>{
        const row=orders.find(r=>Object.entries(checks).every(([k,v])=>r[k]===v));
        if(!row)return {data:null,error:null};
        updates++;Object.assign(row,patch);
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
 orders=[];inserts=0;updates=0;loseAck=false;
 lead={id:leadId,created_at:time,utm_source:"synthetic",utm_medium:"",utm_campaign:"",session_id:"synthetic",equipamento:"Notebook",marca:"Modelo sintético",sintoma:"Relato sintético"};
 mocks.from.mockReset().mockImplementation(table);mocks.rpc.mockReset().mockResolvedValue({data:true,error:null});
});
describe("criação e vínculo de OS a partir de lead persistido",()=>{
 it("converge duas criações concorrentes sem reprecificar ou sobrescrever",async()=>{
  const pair=await Promise.all([run(createSeoOrder,input),run(createSeoOrder,{...input,name:"Outro nome sintético"})]);
  expect(pair).toEqual([expect.objectContaining({id:leadId}),expect.objectContaining({id:leadId})]);
  expect(inserts).toBe(1);expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({status:"recebida",marca_modelo:"Modelo sintético",etapas:[expect.objectContaining({status:"recebida",confirmed_by_operator:true})]});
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
});
