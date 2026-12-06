import { describe,it,expect } from "vitest";
import { buildOrderUpdate, editOrderSchema, normalizeOrderPhone, buildOrderSummaryCsv } from "./orderOperations";
const id="00000000-0000-4000-8000-000000000001";
const date="2026-12-04T10:00:00+00:00";
describe("contrato operacional R3",()=>{
  it("normaliza apenas celulares brasileiros compatíveis com consulta autenticada",()=>{
    expect(normalizeOrderPhone("+55 (41) 99000-0000")).toBe("41990000000");
    expect(normalizeOrderPhone("41990000000")).toBe("41990000000");
    expect(normalizeOrderPhone("4130000000")).toBeNull();
    expect(normalizeOrderPhone("abc41990000000")).toBeNull();
    expect(normalizeOrderPhone("+1 41990000000")).toBeNull();
  });
  it("rejeita alteração de preço, campo arbitrário, etapa desconhecida ou data inválida",()=>{
    const input=(patch:unknown)=>editOrderSchema.safeParse({id,expectedUpdatedAt:date,patch});
    expect(input({status:"em_reparo"}).success).toBe(true);
    expect(input({status:"pagamento_aprovado"}).success).toBe(false);
    expect(input({valor:0}).success).toBe(false);
    expect(input({telefone:"41990000000"}).success).toBe(false);
    expect(input({previsao_conclusao:"amanhã"}).success).toBe(false);
  });
  it("valida apenas valores financeiros da OS, em centavos e no limite do schema",()=>{
    const input=(patch:unknown)=>editOrderSchema.safeParse({id,expectedUpdatedAt:date,patch});
    expect(input({valor_cobrado:99.99,custo_real:0}).success).toBe(true);
    expect(input({valor_cobrado:null}).success).toBe(true);
    expect(input({custo_real:-1}).success).toBe(false);
    expect(input({valor_cobrado:1.001}).success).toBe(false);
    expect(input({valor_cobrado:100000000}).success).toBe(false);
    expect(input({custo_real:Infinity}).success).toBe(false);
    expect(input({custo_real:"25"}).success).toBe(false);
    expect(input({valor:99.99}).success).toBe(false);
  });
  it("não inventa histórico nem aceite; preserva eventos existentes e exige confirmação explícita",()=>{
    const before={status:"em_laboratorio",etapas:[{status:"em_laboratorio",at:date}]};
    const data=editOrderSchema.parse({id,expectedUpdatedAt:date,patch:{status:"aguardando_aprovacao"},confirmed:false});
    expect(()=>buildOrderUpdate(before,data,date)).toThrow("Confirme");
    expect(()=>buildOrderUpdate({...before,etapas:{legacy:true}},{...data,confirmed:true},date)).toThrow("Histórico incompatível");
    const confirmed=buildOrderUpdate(before,{...data,confirmed:true},date);
    expect(confirmed.update.etapas).toEqual([...before.etapas,{status:"aguardando_aprovacao",at:date,confirmed_by_operator:true}]);
    expect(confirmed.metric).toBeNull();
  });
  it("CSV agregado não exporta PII, identificadores ou conteúdo de células injetável",()=>{
    const rows=[{status:"recebida",cliente_nome:"QA-NOME",protocolo:"QA-PROTOCOLO"},{status:"=FORMULA"}];
    const result=buildOrderSummaryCsv(rows,"2026-12-04");
    expect(result).toContain("Recebida;1");
    expect(result).toContain("Não classificado;1");
    expect(result).not.toMatch(/QA-NOME|QA-PROTOCOLO|=FORMULA/);
  });
});
