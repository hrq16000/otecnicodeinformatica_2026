/** Lucro real por OS: só entra quem tem valor cobrado E custo real registrados. */
type FinancialValue = number | string | null | undefined;
export interface ProfitRow {
  sintomas: string | null;
  neighborhood_slug: string | null;
  modalidade?: string | null;
  equipamento?: string | null;
  valor_cobrado: FinancialValue;
  custo_real: FinancialValue;
}
export type ProfitDimension = "sintoma" | "bairro" | "modalidade" | "equipamento";
export interface ProfitGroup { key: string; ordens: number; receita: number; custo: number; lucro: number; custoMedio: number; lucroMedio: number; margem: number | null }

const cents = (v: FinancialValue): number | null => {
  if (v == null || (typeof v === "string" && !/^\d+(?:\.\d{1,2})?$/.test(v.trim()))) return null;
  const amount = Number(v);
  if (!Number.isFinite(amount) || amount < 0 || amount > 99999999.99) return null;
  const rounded = Math.round(amount * 100);
  return Math.abs(amount - rounded / 100) < 1e-8 ? rounded : null;
};

export function orderMargin(valor: FinancialValue, custo: FinancialValue) {
  const r = cents(valor), c = cents(custo);
  if (r === null || c === null) return null;
  return { lucro: (r - c) / 100, margem: r > 0 ? (r - c) / r : null };
}

const keys: Record<ProfitDimension, keyof ProfitRow> = {
  sintoma: "sintomas", bairro: "neighborhood_slug", modalidade: "modalidade", equipamento: "equipamento",
};
const missing: Record<ProfitDimension, string> = {
  sintoma: "Sintoma não informado", bairro: "Bairro não informado", modalidade: "Modalidade não informada", equipamento: "Equipamento não informado",
};
type GroupCents = { ordens: number; receita: number; custo: number };
function toGroup(key: string, g: GroupCents): ProfitGroup {
  const lucro = g.receita - g.custo;
  return { key, ordens: g.ordens, receita: g.receita / 100, custo: g.custo / 100, lucro: lucro / 100,
    custoMedio: g.custo / (100 * g.ordens), lucroMedio: lucro / (100 * g.ordens), margem: g.receita > 0 ? lucro / g.receita : null };
}
function aggregate(rows: ProfitRow[], groupKey: (row: ProfitRow) => string) {
  const map = new Map<string, GroupCents>();
  for (const row of rows) {
    const r = cents(row.valor_cobrado), c = cents(row.custo_real);
    if (r === null || c === null) continue;
    const key = groupKey(row);
    const g = map.get(key) ?? { ordens: 0, receita: 0, custo: 0 };
    g.ordens++; g.receita += r; g.custo += c; map.set(key, g);
  }
  return [...map].map(([key, g]) => toGroup(key, g)).sort((a, b) => b.lucro - a.lucro || a.key.localeCompare(b.key, "pt-BR"));
}

export function profitBy(rows: ProfitRow[], dim: ProfitDimension): ProfitGroup[] {
  return aggregate(rows, row => {
    const value = row[keys[dim]];
    return typeof value === "string" && value.trim() ? value.trim() : missing[dim];
  });
}

export function summarizeProfit(rows: ProfitRow[]): { total: ProfitGroup | null; missing: number } {
  const total = aggregate(rows, () => "Total")[0] ?? null;
  return { total, missing: rows.length - (total?.ordens ?? 0) };
}
