import {describe,it,expect} from "vitest";
import {reviewPartnerImportGeography,PARTNER_REVIEW_PORTAL} from "./partners-import-review";
const candidate={sourceId:"synthetic_source",deduplicationKey:"synthetic_key",consentConfirmed:true,eligible:true,blocked:false,city:"Curitiba",uf:"PR",provenance:"voluntary"};
const registry=[{city:"Curitiba",uf:"PR"}];
describe("política local de revisão de parceiros",()=>{
 it("revogação local prevalece sobre consentimento alegado e não indica cobertura",()=>{
  const result=reviewPartnerImportGeography({version:2,candidates:[candidate]},registry,[],{portal:PARTNER_REVIEW_PORTAL,revokedKeys:[candidate.deduplicationKey]});
  expect(result).toMatchObject({status:"review-only",revokedCount:1,counts:{"no-consent":1,"manual-review":0},geography:{}});
  expect(JSON.stringify(result)).not.toContain(candidate.deduplicationKey);
 });
 it("recusa política de outro portal ou chave inválida",()=>{
  const policy={portal:"other",revokedKeys:[]} as unknown as Parameters<typeof reviewPartnerImportGeography>[3];
  expect(reviewPartnerImportGeography({version:2,candidates:[candidate]},registry,[],policy)).toMatchObject({status:"invalid"});
  expect(reviewPartnerImportGeography({version:2,candidates:[candidate]},registry,[],{portal:PARTNER_REVIEW_PORTAL,revokedKeys:["bad"]})).toMatchObject({status:"invalid"});
 });
});
