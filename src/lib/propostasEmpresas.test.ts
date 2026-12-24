import { describe, expect, it } from "vitest";
import { PropostaEmpresaSchema } from "./propostasEmpresas";

const valido = {
  nome: "Ana Souza",
  empresa: "Clínica Exemplo Ltda",
  email: "ana@clinicaexemplo.com.br",
  telefone: "(41) 3333-4444",
  cidade: "Curitiba/PR",
  computadores: "8",
};

describe("PropostaEmpresaSchema", () => {
  it("aceita um pedido completo e converte o número de computadores", () => {
    const r = PropostaEmpresaSchema.parse(valido);
    expect(r.computadores).toBe(8);
  });

  it("rejeita e-mail inválido, telefone sem DDD e cidade fora da área", () => {
    expect(PropostaEmpresaSchema.safeParse({ ...valido, email: "ana@" }).success).toBe(false);
    expect(PropostaEmpresaSchema.safeParse({ ...valido, telefone: "3333-4444" }).success).toBe(false);
    expect(PropostaEmpresaSchema.safeParse({ ...valido, cidade: "Itatiba/SP" }).success).toBe(false);
  });

  it("exige nome, empresa e ao menos um computador", () => {
    expect(PropostaEmpresaSchema.safeParse({ ...valido, nome: " " }).success).toBe(false);
    expect(PropostaEmpresaSchema.safeParse({ ...valido, empresa: "" }).success).toBe(false);
    expect(PropostaEmpresaSchema.safeParse({ ...valido, computadores: "0" }).success).toBe(false);
  });
});
