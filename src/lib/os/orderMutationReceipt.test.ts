import {describe,it,expect} from "vitest";
import {makeOperationMarker,matchOperation,canonicalIntent} from "./orderMutationReceipt";
const id="00000000-0000-4000-8000-000000000009";
describe("recibo de operação R4",()=>{
  it("estabiliza ordem de chaves e vincula operação, ator e intenção sem armazenar texto",async()=>{
    const a=await makeOperationMarker(id,"edit","actor-a",{patch:{status:"pronta",observacoes_publicas:"Sintético"}}, "2026-12-05");
    const b=await makeOperationMarker(id,"edit","actor-a",{patch:{observacoes_publicas:"Sintético",status:"pronta"}}, "outro instante");
    expect(a.intent_sha256).toBe(b.intent_sha256);
    expect(JSON.stringify(a)).not.toMatch(/Sintético|actor-a/);
    expect(matchOperation([a],b)).toBe("confirmed");
    expect(matchOperation([a,a],b)).toBe("conflict");
    expect(matchOperation([],b)).toBe("absent");
    const c=await makeOperationMarker(id,"edit","actor-b",{patch:{status:"pronta",observacoes_publicas:"Sintético"}},"2026-12-05");
    expect(matchOperation([a],c)).toBe("conflict");
    expect(canonicalIntent({b:1,a:2})).toBe('{"a":2,"b":1}');
  });
});
