import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { summarizeOrders, type OrderMetricRow } from "@/lib/os/orderMetrics";
import { readOrderMetricsPage } from "@/lib/os/orderAttendance.functions";
import { readOperationalPages } from "@/lib/admin/operationalSnapshot";
import { ORDER_PAGE_SIZE, ORDER_MAX_ROWS } from "@/lib/os/orderOperations";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export function OrderWeeklyPanel() {
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState<OrderMetricRow[] | null>(null);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(Date.now());
  const readPage = useServerFn(readOrderMetricsPage);
  const readPageRef = useRef(readPage);
  readPageRef.current = readPage;

  useEffect(() => {
    let active = true;
    let loading = false;
    const load = async () => {
      if (loading || !active) return;
      loading = true;
      try {
        const all = await readOperationalPages(async (offset) => {
          const result = await readPageRef.current({ data: { offset } });
          if (!active || result.kind !== "ok") throw new Error("Indicadores indisponíveis.");
          return { data: result.rows, count: result.count, error: null };
        }, ORDER_PAGE_SIZE, ORDER_MAX_ROWS);
        if (!active) return;
        setRows(all);
        setNow(Date.now());
        setError(false);
      } catch {
        if (active) { setRows(null); setError(true); }
      } finally {
        loading = false;
      }
    };
    void load();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  const summary = rows ? summarizeOrders(rows, days, now) : null;
  return <section className="mt-8 border-t border-border pt-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Chamados atendidos por semana</h2><Button asChild variant="outline"><a href="/admin/ordens">Ordens de serviço</a></Button></div>
    <Select value={String(days)} onValueChange={v => setDays(Number(v))}><SelectTrigger aria-label="Período dos atendimentos" className="my-3 w-40"><SelectValue /></SelectTrigger><SelectContent>{[7,30,90].map(n => <SelectItem key={n} value={String(n)}>{n} dias</SelectItem>)}</SelectContent></Select>
    <p className="text-sm text-muted-foreground">Conclusões registradas, separadas dos inícios. Semanas de São Paulo; criar uma OS não significa concluir o atendimento.</p>
    {error && <p role="alert" className="text-destructive">Indicadores indisponíveis: não foi possível confirmar uma leitura completa e autorizada.</p>}
    {!rows && !error && <p role="status">Carregando…</p>}
    {summary && <table className="my-3 w-full text-sm"><thead><tr className="text-left"><th>Semana de</th><th>Iniciados</th><th>Concluídos</th></tr></thead><tbody>{summary.weeks.map(([w,n]) => <tr key={w}><td className="py-3">{w}</td><td>{n.started}</td><td>{n.completed}</td></tr>)}</tbody></table>}
    {summary && !summary.weeks.length && <p className="text-muted-foreground">Sem transições registradas no período.</p>}
  </section>;
}
