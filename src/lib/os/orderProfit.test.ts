import { describe, it, expect } from "vitest";
import { orderMargin, profitBy } from "./orderProfit";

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
});
