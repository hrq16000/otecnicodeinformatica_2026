import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { orderMargin, profitBy, type ProfitRow } from "@/lib/os/orderProfit";

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pct = (n: number | null) => (n === null ? "—" : `${(n * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);

export function OrderProfitPanel({ rows }: { rows: ProfitRow[] }) {
  const [dim, setDim] = useState<"sintoma" | "bairro">("sintoma");
  const groups = useMemo(() => profitBy(rows, dim), [rows, dim]);
  const semCusto = rows.filter(r => orderMargin(r.valor_cobrado, r.custo_real) === null).length;
  return (
    <section className="mt-5" aria-label="Custo e lucro">
      <h2 className="text-lg font-semibold">Custo médio e lucro real</h2>
      <p className="text-sm text-muted-foreground">Só entram ordens com valor cobrado e custo real preenchidos. {semCusto} ordem(ns) da lista carregada ainda sem valores financeiros válidos.</p>
      <div className="mt-2 flex gap-2">
        <Button size="sm" variant={dim === "sintoma" ? "default" : "outline"} onClick={() => setDim("sintoma")}>Por sintoma</Button>
        <Button size="sm" variant={dim === "bairro" ? "default" : "outline"} onClick={() => setDim("bairro")}>Por bairro</Button>
      </div>
      <div className="overflow-x-auto"><table className="mt-3 w-full min-w-[640px] text-sm"><thead><tr className="text-left"><th>{dim === "sintoma" ? "Sintoma" : "Bairro"}</th><th>Ordens</th><th>Custo médio</th><th>Receita</th><th>Lucro</th><th>Lucro médio</th><th>Margem</th></tr></thead>
        <tbody>{groups.map(g => <tr key={g.key} className="border-t border-border"><td className="py-2">{g.key}</td><td>{g.ordens}</td><td>{brl(g.custoMedio)}</td><td>{brl(g.receita)}</td><td>{brl(g.lucro)}</td><td>{brl(g.lucroMedio)}</td><td>{pct(g.margem)}</td></tr>)}</tbody></table></div>
      {!groups.length && <p className="py-3 text-muted-foreground">Nenhuma ordem com custo e valor registrados ainda.</p>}
    </section>
  );
}
