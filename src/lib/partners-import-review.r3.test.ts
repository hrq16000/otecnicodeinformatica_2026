import { describe, expect, it } from "vitest";
import { reviewPartnerImportGeography } from "./partners-import-review";
const row={sourceId:"synthetic_A",deduplicationKey:"synthetic_K",city:"São José dos Pinhais",uf:"PR",provenance:"voluntary",consentConfirmed:true,eligible:true,blocked:false};
const registry=[{city:"São José dos Pinhais",uf:"PR"}];
describe("revisão offline R3",()=>{
  it("rejeita dados fora do contrato e mantém quarentena de duplicidade",()=>{
    const result=reviewPartnerImportGeography({version:2,candidates:[row,{...row,phone:"synthetic"}]},registry);
    expect(result).toMatchObject({status:"review-only",counts:{invalid:1,duplicate:1,"manual-review":0},geography:{}});
  });
  it("normaliza município, mas não presume cobertura ou consentimento",()=>{
    const result=reviewPartnerImportGeography({version:2,candidates:[{...row,city:"sao jose dos pinhais",uf:"pr"},{...row,sourceId:"synthetic_B",deduplicationKey:"synthetic_L",consentConfirmed:false}]},registry);
    expect(result).toMatchObject({counts:{"manual-review":1,"no-consent":1},geography:{"PR:sao jose dos pinhais":1}});
  });
  it("rejeita envelope ou registro de referência inválido",()=>{
    expect(reviewPartnerImportGeography({version:2,candidates:[],extra:true},registry)).toMatchObject({status:"invalid"});
    expect(reviewPartnerImportGeography({version:2,candidates:[]},[{city:"",uf:"XX"}])).toMatchObject({status:"invalid"});
  });
});
