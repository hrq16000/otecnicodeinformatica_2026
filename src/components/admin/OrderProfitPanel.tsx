import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { profitBy, summarizeProfit, type ProfitDimension, type ProfitRow } from "@/lib/os/orderProfit";

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pct = (n: number | null) => (n === null ? "—" : `${(n * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);

const labels: Record<ProfitDimension, string> = { sintoma: "Sintoma", bairro: "Bairro", modalidade: "Modalidade", equipamento: "Equipamento" };

export function OrderProfitPanel({ rows, stale = false }: { rows: ProfitRow[]; stale?: boolean }) {
  const [dim, setDim] = useState<ProfitDimension>("sintoma");
  const groups = useMemo(() => profitBy(rows, dim), [rows, dim]);
  const { total, missing } = useMemo(() => summarizeProfit(rows), [rows]);
  return (
    <section className="mt-5" aria-label="Custo e lucro">
      <h2 className="text-lg font-semibold">Custo médio e lucro real</h2>
      <p className="text-sm text-muted-foreground">Só entram ordens com valor cobrado e custo real preenchidos. {missing} de {rows.length} ordem(ns) criadas no período não têm os dois valores válidos. Os valores abaixo são cobrados/registrados, não confirmação de pagamento.</p>
      {stale && <p role="status" className="text-sm text-muted-foreground">Última leitura confirmada; estes dados podem estar desatualizados.</p>}
      {total && <dl className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4" aria-label="Totais financeiros confirmados">
        <div><dt>Valor cobrado</dt><dd className="font-semibold">{brl(total.receita)}</dd></div>
        <div><dt>Custo real</dt><dd className="font-semibold">{brl(total.custo)}</dd></div>
        <div><dt>Lucro real</dt><dd className="font-semibold">{brl(total.lucro)}</dd></div>
        <div><dt>Margem ponderada</dt><dd className="font-semibold">{pct(total.margem)}</dd></div>
      </dl>}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant={dim === "sintoma" ? "default" : "outline"} onClick={() => setDim("sintoma")}>Por sintoma</Button>
        <Button size="sm" variant={dim === "bairro" ? "default" : "outline"} onClick={() => setDim("bairro")}>Por bairro</Button>
        <Button size="sm" variant={dim === "modalidade" ? "default" : "outline"} onClick={() => setDim("modalidade")}>Por modalidade</Button>
        <Button size="sm" variant={dim === "equipamento" ? "default" : "outline"} onClick={() => setDim("equipamento")}>Por equipamento</Button>
      </div>
      <div className="overflow-x-auto"><table className="mt-3 w-full min-w-[640px] text-sm"><thead><tr className="text-left"><th>{labels[dim]}</th><th>Ordens</th><th>Custo médio</th><th>Valor cobrado</th><th>Lucro</th><th>Lucro médio</th><th>Margem</th></tr></thead>
        <tbody>{groups.map(g => <tr key={g.key} className="border-t border-border"><td className="py-2">{g.key}</td><td>{g.ordens}</td><td>{brl(g.custoMedio)}</td><td>{brl(g.receita)}</td><td>{brl(g.lucro)}</td><td>{brl(g.lucroMedio)}</td><td>{pct(g.margem)}</td></tr>)}</tbody></table></div>
      {!groups.length && <p className="py-3 text-muted-foreground">Nenhuma ordem com custo e valor registrados ainda.</p>}
    </section>
  );
}
