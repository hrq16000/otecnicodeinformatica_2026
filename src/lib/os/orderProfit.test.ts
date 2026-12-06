import { describe, it, expect } from "vitest";
import { orderMargin, profitBy, summarizeProfit } from "./orderProfit";

describe("lucro por OS", () => {
  it("margem = (cobrado - custo) / cobrado", () => {
    expect(orderMargin(200, 50)).toEqual({ lucro: 150, margem: 0.75 });
  });
  it("sem custo ou sem valor não entra na conta", () => {
    expect(orderMargin(200, null)).toBeNull();
    const g = profitBy([
      { sintomas: "lento", neighborhood_slug: "batel", valor_cobrado: "100", custo_real: "40" },
      { sintomas: "lento", neighborhood_slug: "centro", valor_cobrado: 300, custo_real: 60 },
      { sintomas: "lento", neighborhood_slug: "centro", valor_cobrado: 300, custo_real: null },
    ], "sintoma");
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ ordens: 2, receita: 400, custo: 100, lucro: 300, custoMedio: 50, margem: 0.75 });
  });
  it("não transforma dados ausentes, vazios ou inválidos em zero", () => {
    for (const value of [null, undefined, "", "  ", "não informado", NaN, Infinity, -1, "0x10", "1e2", 0.001]) {
      expect(orderMargin(200, value)).toBeNull();
      expect(orderMargin(value, 50)).toBeNull();
      expect(profitBy([{ sintomas: "lento", neighborhood_slug: "centro", valor_cobrado: 200, custo_real: value }], "bairro")).toEqual([]);
    }
    expect(orderMargin(200, 0)).toEqual({ lucro: 200, margem: 1 });
    expect(orderMargin(0, 50)).toEqual({ lucro: -50, margem: null });
  });

  it("mantém o agrupamento por bairro, receita, custo, lucro e margem reais", () => {
    const rows = [
      { sintomas: "lento", neighborhood_slug: "batel", valor_cobrado: 200, custo_real: 50 },
      { sintomas: "rede", neighborhood_slug: "batel", valor_cobrado: 100, custo_real: 60 },
      { sintomas: "rede", neighborhood_slug: "centro", valor_cobrado: 100, custo_real: 120 },
    ];
    expect(profitBy(rows, "bairro")).toEqual([
      { key: "batel", ordens: 2, receita: 300, custo: 110, lucro: 190, custoMedio: 55, lucroMedio: 95, margem: 190 / 300 },
      { key: "centro", ordens: 1, receita: 100, custo: 120, lucro: -20, custoMedio: 120, lucroMedio: -20, margem: -0.2 },
    ]);
    expect(profitBy(rows, "sintoma")).toHaveLength(2);
  });

  it("soma centavos exatos e calcula margem ponderada, sem assumir receita ausente", () => {
    const common = { sintomas: null, neighborhood_slug: null, modalidade: "remoto", equipamento: "notebook" };
    const rows = [
      { ...common, valor_cobrado: 0.1, custo_real: 0 },
      { ...common, valor_cobrado: 0.2, custo_real: 0.15 },
      { ...common, modalidade: null, valor_cobrado: 0, custo_real: 0.05 },
      { ...common, valor_cobrado: null, custo_real: 25 },
      { ...common, valor_cobrado: -1, custo_real: 0 },
    ];
    expect(summarizeProfit(rows)).toMatchObject({total: {ordens: 3, receita: 0.3, custo: 0.2, lucro: 0.1, margem: 1 / 3}, missing: 2});
    expect(profitBy(rows, "modalidade").map(g => g.key)).toEqual(["remoto", "Modalidade não informada"]);
    expect(profitBy(rows, "equipamento")).toHaveLength(1);
    expect(summarizeProfit([rows[3]])).toEqual({ total: null, missing: 1 });
  });
});
