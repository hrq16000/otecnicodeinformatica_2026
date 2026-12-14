import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, RefreshCw } from "lucide-react";
import { knownOsStatus, OS_STATUS_OPTIONS } from "@/lib/os/osStatus";
import { summarizeOrders } from "@/lib/os/orderMetrics";
import type { Json } from "@/integrations/supabase/types";
import { useServerFn } from "@tanstack/react-start";
import { respondToOrder, readOrdersPage, editOrder, authorizeOrderSummaryExport } from "@/lib/os/orderAttendance.functions";
import { OrderResponseChart } from "./OrderResponseChart";
import { orderAgeDays } from "@/lib/os/orderMetrics";
import { orderMargin } from "@/lib/os/orderProfit";
import { OrderProfitPanel } from "./OrderProfitPanel";
import { CommercialOrderReviewPanel } from "./CommercialOrderReviewPanel";
import { buildOrderSummaryCsv, CONFIRMATION, FINANCIAL_UNAVAILABLE, ORDER_PAGE_SIZE, ORDER_MAX_ROWS, editOrderSchema, type OrderEdit } from "@/lib/os/orderOperations";
import { normalizeOsHistory } from "@/lib/os/osHistory";
import { isDeniedOrderError, isDefinitiveOrderError, UNKNOWN_ORDER_RESULT } from "@/lib/os/orderMutationReceipt";

interface OrdemRow {
  id: string;
  lead_id?: string | null;
  protocolo: string;
  status: string;
  modalidade: string | null;
  equipamento: string | null;
  cliente_nome: string | null;
  previsao_conclusao: string | null;
  observacoes_publicas: string | null;
  created_at: string;
  updated_at: string;
  sintomas: string | null;
  city: string | null;
  neighborhood_slug: string | null;
  marca_modelo: string | null;
  etapas: Json;
  valor_cobrado: number | null;
  custo_real: number | null;
}

const DISPLAY_PAGE_SIZE = 25;
const duration=(ms:number|null)=>ms===null?"Sem registro":`${(ms/3600000).toLocaleString("pt-BR",{maximumFractionDigits:1})} h`;

type Draft = { value: string; baseline: string };
type PendingWrite = { id:string; operationId:string; expectedUpdatedAt:string } &
  ({kind:"edit";patch:OrderEdit["patch"];confirmed:boolean}|{kind:"reply";text:string});
const fieldPrefix: Record<keyof OrderEdit["patch"],string> = {status:"status",previsao_conclusao:"prazo",observacoes_publicas:"obs",equipamento:"equip",marca_modelo:"modelo",sintomas:"sintoma",valor_cobrado:"valor-cobrado",custo_real:"custo-real"};

/** Keep an unsaved edit separate from the latest confirmed server value. */
function OrderDraftField({
  id,
  label,
  persisted,
  disabled,
  multiline,
  textField,
  numeric,
  draft,
  onDraftChange,
  onSave,
}: {
  id: string;
  label: string;
  persisted: string;
  disabled: boolean;
  multiline?: boolean;
  textField?: boolean;
  numeric?: boolean;
  draft: Draft | null;
  onDraftChange: (draft: Draft | null) => void;
  onSave: (value: string) => Promise<boolean>;
}) {
  const conflict = draft !== null && draft.baseline !== persisted;
  const value = draft?.value ?? persisted;
  const save = async () => {
    if (!draft || conflict || disabled) return;
    if (await onSave(draft.value)) onDraftChange(null);
  };
  const props = {
    id,
    value,
    disabled,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.target.value;
      onDraftChange(next === persisted ? null : { value: next, baseline: draft?.baseline ?? persisted });
    },
  };
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? <Textarea {...props} rows={2} /> : <Input {...props} type={numeric ? "number" : textField ? "text" : "date"} {...(numeric ? {min:0,max:99999999.99,step:0.01,inputMode:"decimal" as const} : {})} />}
      {conflict && <p role="alert" className="text-sm text-destructive">O valor foi alterado no servidor. Confira o valor atual antes de editar novamente.</p>}
      {draft && <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" disabled={disabled || conflict} onClick={() => void save()}>Salvar {label.toLowerCase()}</Button>
        <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={() => onDraftChange(null)}>Descartar edição de {label.toLowerCase()}</Button>
      </div>}
    </div>
  );
}

function OrderStatusEditor({ id, persisted, disabled, draft, onDraftChange, onSave }: {
  id: string; persisted: string; disabled: boolean; draft: Draft | null;
  onDraftChange: (draft: Draft | null) => void; onSave: (status: OrderEdit["patch"]["status"]) => Promise<boolean>;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const actual = knownOsStatus(persisted);
  const selected = draft ? knownOsStatus(draft.value) : actual;
  const conflict = draft !== null && draft.baseline !== persisted;
  return <div className="grid gap-1.5">
    <Label htmlFor={id}>Etapa</Label>
    <Select disabled={disabled} value={selected?.id ?? ""} onValueChange={v => {
      setConfirmed(false);
      onDraftChange(v === actual?.id ? null : { value: v, baseline: persisted });
    }}>
      <SelectTrigger id={id}><SelectValue placeholder="Etapa não reconhecida" /></SelectTrigger>
      <SelectContent>{OS_STATUS_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
    {draft && selected && <>
      {conflict ? <p role="alert" className="text-sm text-destructive">Etapa alterada no servidor. Descarte a seleção anterior.</p> :
      <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} disabled={disabled} />{CONFIRMATION[selected.id]} Registro do operador, não assinatura independente do cliente.</label>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" type="button" disabled={disabled || conflict || !confirmed} onClick={async()=>{if(await onSave(selected.id)){setConfirmed(false);onDraftChange(null)}}}>Confirmar e salvar etapa</Button>
        <Button size="sm" type="button" variant="ghost" disabled={disabled} onClick={()=>{setConfirmed(false);onDraftChange(null)}}>Descartar etapa</Button>
      </div>
    </>}
  </div>;
}

/**
 * Painel de ordens de serviço: busca por código único, filtros por modalidade
 * e status, e atualização de etapa/prazo/observação pública.
 * A observação pública é o único texto que o cliente vê na consulta.
 */
export const OrdensServicoPanel = () => {
  const [ordens, setOrdens] = useState<OrdemRow[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [codigo, setCodigo] = useState("");
  const [modalidade, setModalidade] = useState("todas");
  const [status, setStatus] = useState("todos");
  const [salvando, setSalvando] = useState<string | null>(null);
  const [dias,setDias] = useState(30);
  const [erro,setErro] = useState<string|null>(null);
  const [selected,setSelected] = useState<string|null>(null);
  const [replies,setReplies] = useState<Record<string,string>>({});
  const [drafts,setDrafts] = useState<Record<string,Draft>>({});
  const [pending,setPending]=useState<Record<string,PendingWrite>>({});
  const pendingRef=useRef<Record<string,PendingWrite>>({});
  const updatePending=(id:string,command:PendingWrite|null)=>{
    const next={...pendingRef.current};if(command)next[id]=command;else delete next[id];
    pendingRef.current=next;setPending(next);
  };
  const [page,setPage] = useState(0);
  const [snapshotReady,setSnapshotReady] = useState(false);
  const [financialAvailable,setFinancialAvailable] = useState(false);
  const [exporting,setExporting] = useState(false);
  const sendReply=useServerFn(respondToOrder);
  const readPage=useServerFn(readOrdersPage);
  const updateOrder=useServerFn(editOrder);
  const authorizeExport=useServerFn(authorizeOrderSummaryExport);
  const readPageRef=useRef(readPage);readPageRef.current=readPage;
  const activeRead=useRef<number|null>(null);
  const exportBusy=useRef(false);
  const reply=selected ? replies[selected] ?? "" : "";
  const setReply=(value:string)=>{if(selected)setReplies(prev=>({...prev,[selected]:value}))};
  const draftProps=(id:string)=>({draft:drafts[id]??null,onDraftChange:(draft:Draft|null)=>setDrafts(prev=>{const next={...prev};if(draft)next[id]=draft;else delete next[id];return next})});
  const hasDrafts=Object.keys(drafts).length>0 || Object.values(replies).some(v=>v.trim()) || Object.keys(pending).length>0;
  useEffect(()=>{if(!hasDrafts)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[hasDrafts]);
  const [now,setNow]=useState(Date.now());
  const metricas=useMemo(()=>summarizeOrders(ordens,dias,now),[ordens,dias,now]);
  const profitRows=useMemo(()=>ordens.filter(o=>{const created=Date.parse(o.created_at);return Number.isFinite(created)&&created>=now-dias*86400000&&created<=now}),[ordens,dias,now]);

  // Cada leitura tem uma geração. Uma gravação invalida leituras iniciadas
  // antes do recibo, sem comparar ou normalizar os timestamps do banco.
  const readGeneration = useRef(0);
  const writing = useRef(false);

  const clearDenied = useCallback(() => {
    ++readGeneration.current;activeRead.current=null;setCarregando(false);
    pendingRef.current={};setPending({});setOrdens([]);setSnapshotReady(false);setFinancialAvailable(false);setSelected(null);setReplies({});setDrafts({});
    setErro("Acesso administrativo necessário.");
  },[]);

  const carregar = useCallback(async () => {
    if (writing.current || activeRead.current !== null) return;
    const generation = ++readGeneration.current;
    activeRead.current = generation;
    setCarregando(true);
    setErro(null);
    try {
      // Só um erro explícito de coluna financeira permite reiniciar a leitura,
      // sob os mesmos limites e autorização antes/depois de cada página.
      for (const includeFinancial of [true,false]) {
        const all: OrdemRow[] = [];
        const seen = new Set<string>();
        let total: number | null = null;
        let restart=false;
        for (let offset = 0; offset < ORDER_MAX_ROWS; offset += ORDER_PAGE_SIZE) {
          const result = await readPageRef.current({data:{offset,includeFinancial}});
          if (generation !== readGeneration.current) return;
          if (result.kind === "denied") {clearDenied();return}
          if (includeFinancial && result.kind==="financial-missing") {restart=true;break}
          if (result.kind !== "ok" || !Number.isSafeInteger(result.count) || result.count < 0 || result.count > ORDER_MAX_ROWS) throw new Error("Leitura indisponível ou acima do limite de segurança.");
          if (total === null) total = result.count;
          if (result.count !== total || result.rows.length !== Math.min(ORDER_PAGE_SIZE,total-offset)) throw new Error("A lista mudou durante a leitura. Atualize novamente.");
          for (const row of result.rows as OrdemRow[]) {
            if (!row.id || seen.has(row.id)) throw new Error("A lista mudou durante a leitura. Atualize novamente.");
            seen.add(row.id);
            all.push(includeFinancial?row:{...row,valor_cobrado:null,custo_real:null});
          }
          if (all.length === total) break;
        }
        if (generation !== readGeneration.current) return;
        if (restart) continue;
        if (total === null || all.length !== total) throw new Error("Leitura incompleta.");
        setOrdens(all);setFinancialAvailable(includeFinancial);setSnapshotReady(true);setNow(Date.now());
        break;
      }
    } catch (error) {
      if (generation === readGeneration.current) {
        const message=error instanceof Error ? error.message : "Não foi possível carregar as ordens";
        if (isDeniedOrderError(message)) clearDenied();
        else setErro(message);
      }
    } finally {
      if (generation === readGeneration.current) setCarregando(false);
      if (activeRead.current===generation) activeRead.current=null;
    }
  }, [clearDenied]);

  useEffect(() => {
    void carregar();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void carregar();
    }, 30000);
    return () => {
      window.clearInterval(timer);
      ++readGeneration.current;activeRead.current=null;
    };
  }, [carregar]);

  const beginWrite = (id: string) => {
    // O ref é síncrono, inclusive em eventos consecutivos antes do novo render.
    if (writing.current) return false;
    writing.current = true;
    ++readGeneration.current;activeRead.current=null;
    setCarregando(false);
    setSalvando(id);
    return true;
  };

  const endWrite = () => {
    writing.current = false;
    setSalvando(null);
  };

  const modalidades = useMemo(
    () => Array.from(new Set(ordens.map((o) => o.modalidade).filter(Boolean) as string[])).sort(),
    [ordens],
  );

  const filtradas = useMemo(() => {
    const busca = codigo.trim().toUpperCase();
    return ordens.filter((o) => {
      if (busca && ![o.protocolo,o.equipamento,o.marca_modelo,o.city,o.cliente_nome].some(value=>value?.toUpperCase().includes(busca))) return false;
      if (modalidade !== "todas" && o.modalidade !== modalidade) return false;
      if (status !== "todos" && knownOsStatus(o.status)?.id !== status) return false;
      return true;
    });
  }, [ordens, codigo, modalidade, status]);

  const pages=Math.max(1,Math.ceil(filtradas.length/DISPLAY_PAGE_SIZE));
  const pageIndex=Math.min(page,pages-1);
  const displayed=filtradas.slice(pageIndex*DISPLAY_PAGE_SIZE,(pageIndex+1)*DISPLAY_PAGE_SIZE);
  useEffect(()=>setPage(0),[codigo,modalidade,status]);

  const runWrite = async (command: PendingWrite) => {
    if(!beginWrite(command.id))return false;
    const {id,operationId,expectedUpdatedAt}=command;
    try {
      let saved: Partial<OrdemRow>;
      let metric: string|null=null;
      if(command.kind==="edit"){
        const result=await updateOrder({data:{id,operationId,expectedUpdatedAt,patch:command.patch,confirmed:command.confirmed}});
        saved=result.order;metric=result.metric;
      } else saved=await sendReply({data:{id,operationId,expectedUpdatedAt,text:command.text}});
      if(!saved?.updated_at || !Array.isArray(saved.etapas) || !saved.etapas.some(step=>step && typeof step==="object" && !Array.isArray(step) && step.operation_id===operationId))throw new Error(UNKNOWN_ORDER_RESULT);
      setOrdens(prev=>prev.map(o=>o.id===id?{...o,...saved}:o));
      updatePending(id,null);
      if(command.kind==="edit"){
        setDrafts(prev=>{const next={...prev};for(const field of Object.keys(command.patch) as Array<keyof OrderEdit["patch"]>)delete next[fieldPrefix[field]+"-"+id];return next});
        if(metric){try{window.__lovableEvents?.track?.("project.order_service_progressed",{stage:metric})}catch{/* telemetry is not a write receipt */}}
      }else setReplies(prev=>({...prev,[id]:""}));
      toast.success(command.kind==="edit"?"Ordem atualizada.":"Resposta publicada na consulta da ordem.");return true;
    } catch(error) {
      const msg=error instanceof Error?error.message:"";
      if(isDeniedOrderError(msg)){clearDenied();toast.error("Acesso administrativo necessário.");}
      else if(msg===FINANCIAL_UNAVAILABLE && command.kind==="edit"){
        updatePending(id,null);setFinancialAvailable(false);
        setDrafts(prev=>{const next={...prev};delete next["valor-cobrado-"+id];delete next["custo-real-"+id];return next});
        toast.error(msg);
      } else if(isDefinitiveOrderError(msg)){updatePending(id,null);toast.error(msg);}
      else{updatePending(id,command);toast.error(UNKNOWN_ORDER_RESULT);}
      return false;
    } finally {endWrite()}
  };

  const atualizar = async (id: string, patch: OrderEdit["patch"], confirmed = false) => {
    const anterior=ordens.find(o=>o.id===id);
    if(!anterior || pendingRef.current[id])return false;
    const validation=editOrderSchema.safeParse({id,expectedUpdatedAt:anterior.updated_at,patch,confirmed});
    if(!validation.success){toast.error("Dados inválidos. Revise o formato e os limites dos campos antes de salvar.");return false;}
    return runWrite({kind:"edit",operationId:crypto.randomUUID(),...validation.data,confirmed});
  };

  const exportSummary = async () => {
    if (!snapshotReady || erro || carregando || writing.current || exportBusy.current || Object.keys(pendingRef.current).length || !filtradas.length) return;
    exportBusy.current=true;setExporting(true);
    const version=readGeneration.current;
    try {
      const result=await authorizeExport({data:{}});
      if(!result.authorized){clearDenied();return}
      if(version!==readGeneration.current)throw new Error("Os dados mudaram; atualize antes da exportação.");
      const csv=buildOrderSummaryCsv(filtradas,new Date().toISOString().slice(0,10));
      const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download="oti-os-resumo.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    } catch(error) {const msg=error instanceof Error?error.message:"Exportação indisponível";if(/Unauthorized|Acesso administrativo necessário/i.test(msg))clearDenied();toast.error(msg)}
    finally {exportBusy.current=false;setExporting(false)}
  };

  const responder = async (os: OrdemRow) => {
    if(!reply.trim() || pendingRef.current[os.id])return;
    if(reply.trim().length>4000){toast.error("A resposta deve ter até 4.000 caracteres.");return;}
    await runWrite({kind:"reply",id:os.id,expectedUpdatedAt:os.updated_at,operationId:crypto.randomUUID(),text:reply.trim()});
  };

  return (
    <div className="space-y-4" data-testid="admin-ordens-servico">
      {!snapshotReady ? <p role="status" className="text-sm text-muted-foreground">Indicadores aguardam leitura completa e autorizada.</p> : <section className="border-b border-border pb-5 [&_th]:pr-4 [&_td]:pr-4">
        <h2 className="text-lg font-semibold">Ordens por sintoma, cidade e bairro</h2>
        <Select value={String(dias)} onValueChange={v=>setDias(Number(v))}><SelectTrigger aria-label="Período das ordens" className="my-3 w-40"><SelectValue /></SelectTrigger><SelectContent>{[7,30,90].map(n=><SelectItem key={n} value={String(n)}>{n} dias</SelectItem>)}</SelectContent></Select>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left"><th>Sintoma · cidade · bairro</th><th>Criadas</th></tr></thead><tbody>{metricas.groups.map(([key,n])=><tr key={key}><td className="py-2">{key}</td><td>{n}</td></tr>)}</tbody></table></div>
        <h2 className="mt-5 text-lg font-semibold">Atendimentos por semana</h2>
        <p className="text-sm text-muted-foreground">Semanas de São Paulo. Início e conclusão são separados; histórico anterior sem transição registrada não é presumido.</p>
        <table className="mt-3 w-full text-sm"><thead><tr className="text-left"><th>Semana de</th><th>Iniciados</th><th>Concluídos</th></tr></thead><tbody>{metricas.weeks.map(([week,n])=><tr key={week}><td className="py-2">{week}</td><td>{n.started}</td><td>{n.completed}</td></tr>)}</tbody></table>
        {!metricas.weeks.length && <p className="py-3 text-muted-foreground">Sem transições registradas no período.</p>}
        <h2 className="mt-5 text-lg font-semibold">Fechamento por dia</h2>
        <table className="mt-3 w-full text-sm"><thead><tr className="text-left"><th>Dia · São Paulo</th><th>Criadas</th><th>Concluídas</th></tr></thead><tbody>{metricas.daily.map(([day,n])=><tr key={day}><td className="py-2">{day}</td><td>{n.created}</td><td>{n.completed}</td></tr>)}</tbody></table>
        <h2 className="mt-5 text-lg font-semibold">Tempo médio por sintoma e bairro</h2>
        <p className="text-sm text-muted-foreground">Primeira resposta publicada na OS, desde sua criação. Conclusão: criação até serviço pronto. Não inclui mensagens externas do WhatsApp.</p>
        <OrderResponseChart rows={metricas.durations} />
        {financialAvailable ? <OrderProfitPanel rows={profitRows} stale={!!erro} /> : <p role="status" className="text-sm text-muted-foreground">Campos financeiros indisponíveis no ambiente gerenciado; os demais dados e operações da OS permanecem disponíveis.</p>}
        <div className="overflow-x-auto"><table className="mt-3 w-full text-sm"><thead><tr className="text-left"><th>Sintoma · bairro</th><th>Primeira resposta</th><th>OS medidas</th><th>Conclusão</th><th>OS medidas</th></tr></thead><tbody>{metricas.durations.map(d=><tr key={d.key}><td className="py-2">{d.key}</td><td>{duration(d.responseMs)}</td><td>{d.responseCount}</td><td>{duration(d.completionMs)}</td><td>{d.completionCount}</td></tr>)}</tbody></table></div>
        {!metricas.durations.length && <p className="py-3 text-muted-foreground">Sem tempos registrados no período.</p>}
      </section>}
      {erro && <p role="alert" className="text-destructive">Leitura incompleta: {erro}</p>}
      {carregando && <p role="status">Carregando ordens…</p>}
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
        <div className="grid gap-1.5">
          <Label htmlFor="filtro-codigo">Buscar ordem (código, equipamento, cidade ou cliente)</Label>
          <Input
            id="filtro-codigo"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="OS-OTI-…"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="filtro-modalidade">Modalidade</Label>
          <Select value={modalidade} onValueChange={setModalidade}>
            <SelectTrigger id="filtro-modalidade" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem>
              {modalidades.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="filtro-status">Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="filtro-status" className="w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              {OS_STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" onClick={() => void carregar()} disabled={carregando || salvando !== null}>
          {carregando ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="mr-1.5 h-4 w-4" aria-hidden="true" />
          )}
          Atualizar
        </Button>
      </div>

      {snapshotReady && <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{filtradas.length} ordem(ns) no filtro atual · {ordens.length} carregada(s). {erro ? "Última leitura confirmada; dados podem estar desatualizados." : ""}</p><Button type="button" variant="outline" disabled={!!erro || carregando || salvando!==null || exporting || Object.keys(pending).length>0 || !filtradas.length} onClick={()=>void exportSummary()}>{exporting?"Autorizando…":"Exportar resumo CSV (sem dados pessoais)"}</Button></div>}
      {hasDrafts && <p role="status" className="text-xs text-muted-foreground">Há edições locais não salvas. Os filtros e páginas preservam os rascunhos; salve ou descarte antes de sair.</p>}

      <div className="space-y-3">
        {displayed.map((os) => {
          const atual = knownOsStatus(os.status);
          const uncertain=pending[os.id];const editDisabled=salvando!==null || !!uncertain;
          const margem=orderMargin(os.valor_cobrado,os.custo_real);
          return (
            <Card key={os.id} className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-mono text-sm font-semibold">{os.protocolo}</h3>
                <span className="text-xs text-muted-foreground">
                  Criada em {new Date(os.created_at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"short",timeStyle:"short"})} · {atual?.label ?? "Etapa não reconhecida"}
                  {os.modalidade ? ` · ${os.modalidade}` : ""}
                  {os.equipamento ? ` · ${os.equipamento}` : ""}
                  {` · ${orderAgeDays(os.created_at,now)?.toLocaleString("pt-BR",{maximumFractionDigits:1}) ?? "—"} dias desde a criação`}
                </span>
              </div>

              <p className="mt-3 text-sm">{os.cliente_nome || "Cliente não informado"} · {os.marca_modelo || "Modelo não informado"}</p>
              <p className="text-sm">{os.sintomas || "Sintoma não informado"} · {os.city || "Cidade não informada"} · {os.neighborhood_slug || "Bairro não informado"}</p>
              {financialAvailable && <>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <OrderDraftField id={`valor-cobrado-${os.id}`} label="Valor cobrado (R$)" persisted={os.valor_cobrado==null?"":String(os.valor_cobrado)} numeric disabled={editDisabled} {...draftProps(`valor-cobrado-${os.id}`)} onSave={value=>atualizar(os.id,{valor_cobrado:value===""?null:Number(value)})}/>
                <OrderDraftField id={`custo-real-${os.id}`} label="Custo real (R$)" persisted={os.custo_real==null?"":String(os.custo_real)} numeric disabled={editDisabled} {...draftProps(`custo-real-${os.id}`)} onSave={value=>atualizar(os.id,{custo_real:value===""?null:Number(value)})}/>
              </div>
              <p className="mt-2 text-sm">{margem?`Lucro ${margem.lucro.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})} · margem ${margem.margem===null?"—":`${(margem.margem*100).toFixed(1)}%`}`:"Preencha valor e custo para ver o lucro"}</p>
              </>}
              {uncertain && <div role="alert" className="mt-3 space-y-2 rounded border border-destructive/40 p-3"><p className="font-medium">Resultado da operação desconhecido.</p><p className="text-sm">A última gravação pode ter sido concluída. Não altere a solicitação; repita somente a mesma operação para obter o recibo ou concluir com a versão original. Nenhuma nova operação será criada.</p><Button type="button" variant="outline" disabled={salvando!==null} onClick={()=>void runWrite(uncertain)}>Conciliar mesma operação</Button></div>}
              <Button variant="outline" className="mt-3" disabled={salvando !== null} onClick={()=>{setSelected(selected===os.id?null:os.id);}}>Atender ordem</Button>
              {selected===os.id && <section className="mt-4 space-y-3 border-t border-border pt-4" aria-label={`Atendimento ${os.protocolo}`}>
                {os.lead_id ? <CommercialOrderReviewPanel key={os.id} leadId={os.lead_id} expectedOrderId={os.id} orderVersion={os.updated_at}/> : <p className="text-sm text-muted-foreground">Sem lead vinculado; contexto comercial não pode ser recuperado por inferência.</p>}
                <h4 className="font-semibold">Dados confirmados do equipamento e relato</h4>
                <OrderDraftField id={`equip-${os.id}`} label="Equipamento" persisted={os.equipamento??""} textField disabled={editDisabled} {...draftProps(`equip-${os.id}`)} onSave={value=>atualizar(os.id,{equipamento:value})}/>
                <OrderDraftField id={`modelo-${os.id}`} label="Marca e modelo" persisted={os.marca_modelo??""} textField disabled={editDisabled} {...draftProps(`modelo-${os.id}`)} onSave={value=>atualizar(os.id,{marca_modelo:value})}/>
                <OrderDraftField id={`sintoma-${os.id}`} label="Relato do cliente" persisted={os.sintomas??""} multiline disabled={editDisabled} {...draftProps(`sintoma-${os.id}`)} onSave={value=>atualizar(os.id,{sintomas:value})}/>
                <h4 className="font-semibold">Histórico de etapas registradas</h4>
                <ul className="space-y-1 text-sm">{normalizeOsHistory(os.etapas).filter(step=>step.titulo!=="Resposta do atendimento").map((step,index)=><li key={index}>{step.titulo}{step.em ? <> · <time>{new Date(step.em).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})}</time></> : null}</li>)}</ul>
                <h4 className="font-semibold">Histórico de respostas</h4>
                <div className="space-y-2">{(Array.isArray(os.etapas)?os.etapas:[]).flatMap((step,index)=>{
                  if(!step || typeof step!=="object" || Array.isArray(step) || step.metric!=="responded" || typeof step.detalhe!=="string")return [];
                  return <div key={index} className="border-l-2 border-primary pl-3 text-sm"><time className="text-xs text-muted-foreground">{typeof step.at==="string"?new Date(step.at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"}):""}</time><p className="whitespace-pre-wrap break-words">{step.detalhe}</p></div>;
                })}</div>
                <Label htmlFor={`reply-${os.id}`}>Resposta ao cliente (pública na consulta da OS)</Label>
                <Textarea id={`reply-${os.id}`} value={reply} disabled={editDisabled} onChange={e=>setReply(e.target.value)} maxLength={4000} rows={4} />
                <Button disabled={editDisabled || !reply.trim()} onClick={()=>void responder(os)}>{salvando===os.id?"Salvando…":"Publicar resposta"}</Button>
              </section>}

              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <OrderStatusEditor id={`status-${os.id}`} persisted={os.status} disabled={editDisabled} {...draftProps(`status-${os.id}`)} onSave={v=>atualizar(os.id,{status:v},true)}/>
                <OrderDraftField
                  id={`prazo-${os.id}`}
                  {...draftProps(`prazo-${os.id}`)}
                  label="Previsão de conclusão"
                  persisted={os.previsao_conclusao?.slice(0, 10) ?? ""}
                  disabled={editDisabled}
                  onSave={(value) =>
                    atualizar(os.id, {
                      previsao_conclusao: value
                        ? new Date(`${value}T12:00:00`).toISOString()
                        : null,
                    })
                  }
                />
                <OrderDraftField
                  id={`obs-${os.id}`}
                  {...draftProps(`obs-${os.id}`)}
                  label="Observação pública"
                  persisted={os.observacoes_publicas ?? ""}
                  disabled={editDisabled}
                  multiline
                  onSave={(value) => atualizar(os.id, { observacoes_publicas: value })}
                />
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                O cliente vê: <strong>{atual?.label ?? "Etapa não reconhecida"}</strong>{atual ? ` — ${atual.proximoPasso}` : ""}
                {salvando === os.id ? " · salvando…" : ""}
              </p>
            </Card>
          );
        })}
        {pages>1 && <div className="flex items-center justify-center gap-3"><Button type="button" variant="outline" disabled={pageIndex===0} onClick={()=>setPage(pageIndex-1)}>Anterior</Button><span role="status">Página {pageIndex+1} de {pages}</span><Button type="button" variant="outline" disabled={pageIndex===pages-1} onClick={()=>setPage(pageIndex+1)}>Próxima</Button></div>}
        {!carregando && snapshotReady && !erro && filtradas.length === 0 ? (
          <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
            Nenhuma ordem encontrada com esses filtros.
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default OrdensServicoPanel;

