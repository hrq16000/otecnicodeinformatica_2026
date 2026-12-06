/** Lucro real por OS: só entra quem tem valor cobrado E custo real registrados. */
type FinancialValue = number | string | null | undefined;
export interface ProfitRow { sintomas: string | null; neighborhood_slug: string | null; valor_cobrado: FinancialValue; custo_real: FinancialValue }
export interface ProfitGroup { key: string; ordens: number; receita: number; custo: number; lucro: number; custoMedio: number; lucroMedio: number; margem: number | null }

const num = (v: FinancialValue) => {
  if (v == null || (typeof v === "string" && v.trim() === "")) return null;
  return Number.isFinite(Number(v)) ? Number(v) : null;
};

export function orderMargin(valor: FinancialValue, custo: FinancialValue) {
  const r = num(valor), c = num(custo);
  if (r === null || c === null) return null;
  return { lucro: r - c, margem: r > 0 ? (r - c) / r : null };
}

export function profitBy(rows: ProfitRow[], dim: "sintoma" | "bairro"): ProfitGroup[] {
  const map = new Map<string, { ordens: number; receita: number; custo: number }>();
  for (const row of rows) {
    const r = num(row.valor_cobrado), c = num(row.custo_real);
    if (r === null || c === null) continue;
    const key = (dim === "sintoma" ? row.sintomas : row.neighborhood_slug)?.trim() || (dim === "sintoma" ? "Sintoma não informado" : "Bairro não informado");
    const g = map.get(key) ?? { ordens: 0, receita: 0, custo: 0 };
    g.ordens++; g.receita += r; g.custo += c; map.set(key, g);
  }
  return [...map].map(([key, g]) => ({ key, ...g, lucro: g.receita - g.custo, custoMedio: g.custo / g.ordens, lucroMedio: (g.receita - g.custo) / g.ordens, margem: g.receita > 0 ? (g.receita - g.custo) / g.receita : null }))
    .sort((a, b) => b.lucro - a.lucro);
}
