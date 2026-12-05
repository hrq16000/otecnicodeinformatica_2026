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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, RefreshCw } from "lucide-react";
import { normalizarStatusOs, OS_STATUS_OPTIONS } from "@/lib/os/osStatus";
import { statusMilestone, summarizeOrders } from "@/lib/os/orderMetrics";
import type { Json } from "@/integrations/supabase/types";
import { useServerFn } from "@tanstack/react-start";
import { respondToOrder } from "@/lib/os/orderAttendance.functions";
import { OrderResponseChart } from "./OrderResponseChart";
import { orderAgeDays } from "@/lib/os/orderMetrics";

interface OrdemRow {
  id: string;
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
}

const CAMPOS =
  "id, protocolo, status, modalidade, equipamento, cliente_nome, previsao_conclusao, observacoes_publicas, created_at, updated_at, sintomas, city, neighborhood_slug, marca_modelo, etapas";
const duration=(ms:number|null)=>ms===null?"Sem registro":`${(ms/3600000).toLocaleString("pt-BR",{maximumFractionDigits:1})} h`;

type Draft = { value: string; baseline: string };

/** Keep an unsaved edit separate from the latest confirmed server value. */
function OrderDraftField({
  id,
  label,
  persisted,
  disabled,
  multiline,
  onSave,
}: {
  id: string;
  label: string;
  persisted: string;
  disabled: boolean;
  multiline?: boolean;
  onSave: (value: string) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const conflict = draft !== null && draft.baseline !== persisted;
  const value = draft?.value ?? persisted;
  const save = async () => {
    if (!draft || conflict || disabled) return;
    if (await onSave(draft.value)) setDraft((current) => (current === draft ? null : current));
  };
  const props = {
    id,
    value,
    disabled,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.target.value;
      setDraft((current) => next === persisted ? null : { value: next, baseline: current?.baseline ?? persisted });
    },
  };
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? <Textarea {...props} rows={2} /> : <Input {...props} type="date" />}
      {conflict && <p role="alert" className="text-sm text-destructive">O valor foi alterado no servidor. Confira o valor atual antes de editar novamente.</p>}
      {draft && <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" disabled={disabled || conflict} onClick={() => void save()}>Salvar {label.toLowerCase()}</Button>
        <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={() => setDraft(null)}>Descartar edição de {label.toLowerCase()}</Button>
      </div>}
    </div>
  );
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
  const [reply,setReply] = useState("");
  const sendReply=useServerFn(respondToOrder);
  const [now,setNow]=useState(Date.now());
  const metricas=useMemo(()=>summarizeOrders(ordens,dias),[ordens,dias]);

  // Cada leitura tem uma geração. Uma gravação invalida leituras iniciadas
  // antes do recibo, sem comparar ou normalizar os timestamps do banco.
  const readGeneration = useRef(0);
  const writing = useRef(false);

  const carregar = useCallback(async () => {
    if (writing.current) return;
    const generation = ++readGeneration.current;
    setCarregando(true);
    setErro(null);
    const all: OrdemRow[] = [];
    const seen = new Set<string>();
    try {
      for (let offset = 0; ; offset += 500) {
        const { data, error, status: httpStatus } = await supabase
          .from("ordens_servico")
          .select(CAMPOS)
          .order("created_at", { ascending: false })
          .order("id")
          .range(offset, offset + 499);
        if (generation !== readGeneration.current) return;
        if (error) {
          // Em falhas transitórias, não substituir o snapshot completo por
          // leitura parcial. Uma negativa explícita de acesso continua fail-closed.
          if (httpStatus === 401 || httpStatus === 403 || error.code === "42501") {
            setOrdens([]);
            setSelected(null);
            setReply("");
          }
          setErro(error.message);
          return;
        }
        for (const row of (data ?? []) as OrdemRow[]) {
          if (seen.has(row.id)) throw new Error("A lista mudou durante a leitura. Atualize novamente.");
          seen.add(row.id);
          all.push(row);
        }
        if ((data?.length ?? 0) < 500) break;
      }
      if (generation !== readGeneration.current) return;
      setOrdens(all);
      setNow(Date.now());
    } catch (error) {
      if (generation === readGeneration.current) {
        setErro(error instanceof Error ? error.message : "Não foi possível carregar as ordens");
      }
    } finally {
      if (generation === readGeneration.current) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void carregar();
    }, 30000);
    return () => {
      window.clearInterval(timer);
      ++readGeneration.current;
    };
  }, [carregar]);

  const beginWrite = (id: string) => {
    // O ref é síncrono, inclusive em eventos consecutivos antes do novo render.
    if (writing.current) return false;
    writing.current = true;
    ++readGeneration.current;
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
      if (busca && !o.protocolo.toUpperCase().includes(busca)) return false;
      if (modalidade !== "todas" && o.modalidade !== modalidade) return false;
      if (status !== "todos" && normalizarStatusOs(o.status).id !== status) return false;
      return true;
    });
  }, [ordens, codigo, modalidade, status]);

  const atualizar = async (id: string, patch: Partial<Pick<OrdemRow, "status" | "previsao_conclusao" | "observacoes_publicas">>) => {
    const anterior = ordens.find((o) => o.id === id);
    if (!anterior || !beginWrite(id)) return false;
    try {
      const metric = patch.status ? statusMilestone(anterior.status, patch.status) : null;
      const at = new Date().toISOString();
      const etapas = Array.isArray(anterior.etapas) ? anterior.etapas : [];
      const updated =
        patch.status && patch.status !== anterior.status
          ? { ...patch, etapas: [...etapas, { status: patch.status, at, ...(metric ? { metric } : {}) }] }
          : patch;
      const { error, data, status: httpStatus } = await supabase
        .from("ordens_servico")
        .update({ ...updated, updated_at: at })
        .eq("id", id)
        .eq("status", anterior.status)
        .eq("updated_at", anterior.updated_at)
        .select("status,previsao_conclusao,observacoes_publicas,etapas,updated_at")
        .maybeSingle();
      if (error || !data) {
        if (httpStatus === 401 || httpStatus === 403 || error?.code === "42501") {
          setOrdens([]);
          setSelected(null);
          setReply("");
          setErro("Acesso negado.");
        }
        toast.error(`Falha ao atualizar: ${error?.message ?? "Ordem alterada por outra pessoa; atualize a lista"}`);
        return false;
      }
      // Preserve o recibo efetivamente persistido como token da próxima edição.
      setOrdens((prev) => prev.map((o) => (o.id === id ? { ...o, ...data } : o)));
      if (metric) window.__lovableEvents?.track?.("project.order_service_progressed", { stage: metric });
      toast.success("Ordem atualizada.");
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível atualizar a ordem");
      return false;
    } finally {
      endWrite();
    }
  };

  const responder = async (os: OrdemRow) => {
    if (!reply.trim() || !beginWrite(os.id)) return;
    try {
      const saved = await sendReply({
        data: { id: os.id, expectedUpdatedAt: os.updated_at, text: reply },
      });
      setOrdens((prev) => prev.map((row) => (row.id === os.id ? { ...row, ...saved } : row)));
      setReply("");
      toast.success("Resposta publicada na consulta da ordem.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar a resposta");
    } finally {
      endWrite();
    }
  };

  return (
    <div className="space-y-4" data-testid="admin-ordens-servico">
      <section className="border-b border-border pb-5 [&_th]:pr-4 [&_td]:pr-4">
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
        <div className="overflow-x-auto"><table className="mt-3 w-full text-sm"><thead><tr className="text-left"><th>Sintoma · bairro</th><th>Primeira resposta</th><th>OS medidas</th><th>Conclusão</th><th>OS medidas</th></tr></thead><tbody>{metricas.durations.map(d=><tr key={d.key}><td className="py-2">{d.key}</td><td>{duration(d.responseMs)}</td><td>{d.responseCount}</td><td>{duration(d.completionMs)}</td><td>{d.completionCount}</td></tr>)}</tbody></table></div>
        {!metricas.durations.length && <p className="py-3 text-muted-foreground">Sem tempos registrados no período.</p>}
      </section>
      {erro && <p role="alert" className="text-destructive">Leitura incompleta: {erro}</p>}
      {carregando && <p role="status">Carregando ordens…</p>}
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
        <div className="grid gap-1.5">
          <Label htmlFor="filtro-codigo">Código único</Label>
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

      <p className="text-sm text-muted-foreground">
        {filtradas.length} ordem(ns) no filtro atual · {ordens.length} carregada(s).
      </p>

      <div className="space-y-3">
        {filtradas.map((os) => {
          const atual = normalizarStatusOs(os.status);
          return (
            <Card key={os.id} className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-mono text-sm font-semibold">{os.protocolo}</h3>
                <span className="text-xs text-muted-foreground">
                  Criada em {new Date(os.created_at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"short",timeStyle:"short"})} · {atual.label}
                  {os.modalidade ? ` · ${os.modalidade}` : ""}
                  {os.equipamento ? ` · ${os.equipamento}` : ""}
                  {` · ${orderAgeDays(os.created_at,now)?.toLocaleString("pt-BR",{maximumFractionDigits:1}) ?? "—"} dias desde a criação`}
                </span>
              </div>

              <p className="mt-3 text-sm">{os.cliente_nome || "Cliente não informado"} · {os.marca_modelo || "Modelo não informado"}</p>
              <p className="text-sm">{os.sintomas || "Sintoma não informado"} · {os.city || "Cidade não informada"} · {os.neighborhood_slug || "Bairro não informado"}</p>
              <Button variant="outline" className="mt-3" disabled={salvando !== null} onClick={()=>{setSelected(selected===os.id?null:os.id);setReply("");}}>Atender ordem</Button>
              {selected===os.id && <section className="mt-4 space-y-3 border-t border-border pt-4" aria-label={`Atendimento ${os.protocolo}`}>
                <h4 className="font-semibold">Histórico de respostas</h4>
                <div className="space-y-2">{(Array.isArray(os.etapas)?os.etapas:[]).flatMap((step,index)=>{
                  if(!step || typeof step!=="object" || Array.isArray(step) || step.metric!=="responded" || typeof step.detalhe!=="string")return [];
                  return <div key={index} className="border-l-2 border-primary pl-3 text-sm"><time className="text-xs text-muted-foreground">{typeof step.at==="string"?new Date(step.at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"}):""}</time><p className="whitespace-pre-wrap break-words">{step.detalhe}</p></div>;
                })}</div>
                <Label htmlFor={`reply-${os.id}`}>Resposta ao cliente (pública na consulta da OS)</Label>
                <Textarea id={`reply-${os.id}`} value={reply} disabled={salvando !== null} onChange={e=>setReply(e.target.value)} maxLength={4000} rows={4} />
                <Button disabled={salvando!==null || !reply.trim()} onClick={()=>void responder(os)}>{salvando===os.id?"Salvando…":"Publicar resposta"}</Button>
              </section>}

              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <div className="grid gap-1.5">
                  <Label htmlFor={`status-${os.id}`}>Etapa</Label>
                  <Select
                    disabled={salvando!==null}
                    value={atual.id}
                    onValueChange={(v) => void atualizar(os.id, { status: v })}
                  >
                    <SelectTrigger id={`status-${os.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OS_STATUS_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <OrderDraftField
                  id={`prazo-${os.id}`}
                  label="Previsão de conclusão"
                  persisted={os.previsao_conclusao?.slice(0, 10) ?? ""}
                  disabled={salvando !== null}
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
                  label="Observação pública"
                  persisted={os.observacoes_publicas ?? ""}
                  disabled={salvando !== null}
                  multiline
                  onSave={(value) => atualizar(os.id, { observacoes_publicas: value })}
                />
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                O cliente vê: <strong>{atual.label}</strong> — {atual.proximoPasso}
                {salvando === os.id ? " · salvando…" : ""}
              </p>
            </Card>
          );
        })}
        {!carregando && !erro && filtradas.length === 0 ? (
          <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
            Nenhuma ordem encontrada com esses filtros.
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default OrdensServicoPanel;

