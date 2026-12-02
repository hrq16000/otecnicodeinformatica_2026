import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { DiagnosticoIa as Resultado } from "@/lib/diagnosticoIa.functions";

const MAX_DESCRICAO = 1200;
const ATALHOS = [
  "Não liga", "Lentidão / Vírus", "Tela Azul / Travando",
  "Aquecimento / Barulho", "Upgrade de SSD", "Notebook molhou", "Wi-Fi caindo",
];
const SAUDACAO = "Olá! Sou o assistente de triagem. Me conte o que está acontecendo com o seu computador ou notebook (ex: travando, tela azul, esquentando, não liga)...";
const COMPLEMENTO = "Quando isso acontece? Conte o que você percebe ou o que aconteceu antes.";
const LOCAL = "home_diagnostico_ia";

const MODALIDADE: Record<Resultado["modalidade"], string> = {
  remoto: "Atendimento remoto",
  domicilio: "Visita técnica",
  coleta: "Coleta para bancada",
};
const PRIORIDADE: Record<Resultado["urgencia"], string> = {
  baixa: "baixa",
  media: "média",
  alta: "alta — evite usar o equipamento até a avaliação",
};

const TAG_URGENCIA: Record<Resultado["urgencia"], { label: string; className: string }> = {
  baixa: { label: "Normal", className: "border-emerald-700 bg-emerald-950 text-emerald-200" },
  media: { label: "Atenção", className: "border-amber-700 bg-amber-950 text-amber-200" },
  alta: { label: "Crítico", className: "border-rose-700 bg-rose-950 text-rose-200" },
};

type Mensagem = { role: "assistant" | "user"; text: string };

type Props = {
  analisar: (descricao: string) => Promise<Resultado>;
  onFallback: (descricao: string) => void;
};

function descricaoDoVisitante(transcript: Mensagem[]) {
  return transcript.filter((m) => m.role === "user").map((m) => m.text).join("\n");
}

/**
 * Adaptador do CTA ao evento contextual já consumido pelo funil sob demanda.
 * A extração estruturada da Frente 3 ainda não existe na base: não inventar
 * campos de triagem, sobrescrever respostas do visitante ou abrir WhatsApp.
 * A descrição e a recomendação exibidas na thread são preservadas no preset.
 */
export function openFunilComChat(extracao: Resultado, transcript: Mensagem[]) {
  const message = [
    "[Descrição do visitante]",
    descricaoDoVisitante(transcript),
    "[Diagnóstico preliminar]",
    extracao.nome,
    extracao.motivo,
    `Modalidade sugerida: ${MODALIDADE[extracao.modalidade]}`,
    `Prioridade estimada: ${PRIORIDADE[extracao.urgencia]}`,
  ].join("\n");
  window.dispatchEvent(new CustomEvent("wa-funnel:open", {
    detail: { location: LOCAL, message },
  }));
}

export function HomeChatTriagem({ analisar, onFallback }: Props) {
  const [transcript, setTranscript] = useState<Mensagem[]>([{ role: "assistant", text: SAUDACAO }]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const busy = useRef(false);
  const chat = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLButtonElement>(null);
  const fallback = useRef<HTMLButtonElement>(null);
  const mounted = useRef(true);
  const turns = transcript.filter((m) => m.role === "user").length;
  const descricao = descricaoDoVisitante(transcript);
  const remaining = MAX_DESCRICAO - descricao.length - (turns ? 1 : 0);
  const finished = turns >= 2 || resultado !== null || erro;
  const canSend = !loading && !finished && draft.trim().length > 0
    && (turns === 0 || descricao.length + 1 + draft.trim().length >= 10);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  // Não mover o scroll da página quando a seção carrega ou chega uma resposta.
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [transcript, loading, resultado, erro]);

  useEffect(() => {
    if (turns === 1 && !loading && !resultado && !erro) busy.current = false;
    // Se a pessoa já seguiu para outra seção, não roubar o foco ao concluir.
    const active = document.activeElement;
    if (active !== document.body && !chat.current?.contains(active)) return;
    if (resultado) cta.current?.focus({ preventScroll: true });
    else if (erro) fallback.current?.focus({ preventScroll: true });
    else if (turns > 0 && !loading) input.current?.focus({ preventScroll: true });
  }, [resultado, erro, turns, loading]);

  async function enviar(value: string) {
    const text = value.trim().slice(0, Math.max(0, remaining));
    if (!text || busy.current || finished) return;
    const next: Mensagem[] = [...transcript, { role: "user", text }];
    const full = descricaoDoVisitante(next);
    if (turns > 0 && full.length < 10) return;

    busy.current = true;
    // Evento de UI para o bridge; não encaminha dados a analytics nem faz
    // outra chamada ao gateway. A mensagem só é emitida após ser aceita.
    chat.current?.dispatchEvent(new CustomEvent("chat:user-submit", {
      detail: { text }, bubbles: true,
    }));
    setDraft("");
    // Uma única pergunta de complemento, local e explícita. Não duplica
    // chamadas de IA nem presume sintomas/equipamento não informados.
    if (turns === 0 && full.length < 32) {
      setTranscript([...next, { role: "assistant", text: COMPLEMENTO }]);
      // A liberação ocorre após o commit do turno, no efeito acima.
      return;
    }
    setTranscript(next);
    setLoading(true);
    try {
      const result = await analisar(full);
      if (mounted.current) setResultado(result);
    } catch {
      if (mounted.current) setErro(true);
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (canSend) void enviar(draft);
  }

  function keyboard(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (canSend) void enviar(draft);
  }

  return (
    <div ref={chat} className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 text-slate-100 shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-emerald-300">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
            <rect x="6" y="6" width="12" height="12" rx="2" />
            <path d="M9 9h6v6H9zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 font-semibold text-slate-100">
            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${erro ? "bg-slate-400" : "bg-emerald-400 motion-status-live"}`} />
            {erro ? "Técnico Virtual indisponível" : "Técnico Virtual Online"}
          </p>
          <p className="text-xs text-slate-400">Assistente automatizado · Diagnóstico preliminar</p>
        </div>
        <span className="ml-auto shrink-0 text-xs tabular-nums text-slate-400">{Math.min(turns, 2)}/2</span>
      </div>

      <div ref={thread} role="log" aria-label="Conversa de triagem" aria-live="polite"
        aria-relevant="additions" tabIndex={0}
        className="max-h-[min(420px,55vh)] min-h-32 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-300 sm:px-5">
        {transcript.map((m, i) => (
          <div key={i} className={`flex min-w-0 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[92%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[84%] ${m.role === "user" ? "rounded-br-sm bg-emerald-300 text-slate-950" : "rounded-bl-sm border border-slate-700 bg-slate-900 text-slate-100"}`}>
              <span className="sr-only">{m.role === "user" ? "Você: " : "Triagem: "}</span>
              <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.text}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div role="status" className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300">
            <span aria-hidden="true" className="flex gap-1">
              {[0, 160, 320].map((delay) => (
                <span key={delay} className="h-2 w-2 rounded-full bg-emerald-300 motion-status-live" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </span>
            Digitando…
          </div>
        )}

        {resultado && (
          <div className="space-y-3 rounded-xl border border-slate-600 bg-slate-900 p-4 text-sm leading-relaxed text-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300">Diagnóstico preliminar · Serviço mais adequado</p>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${TAG_URGENCIA[resultado.urgencia].className}`}>
                {TAG_URGENCIA[resultado.urgencia].label}
              </span>
            </div>
            <p className="text-lg font-semibold">{resultado.nome}</p>
            <p>{resultado.motivo}</p>
            <p><strong>Antes de tudo, verifique:</strong> {resultado.verificacaoSegura}</p>
            <p className="text-slate-300">Modalidade sugerida: {MODALIDADE[resultado.modalidade]}</p>
            <p className="text-slate-300">Prioridade estimada: {PRIORIDADE[resultado.urgencia]}</p>
          </div>
        )}
        {erro && <p role="alert" className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-slate-100">A análise automática está indisponível no momento.</p>}
      </div>

      <div className="space-y-3 border-t border-slate-800 px-4 py-4 sm:px-5">
        {!finished && (
          <>
            {turns === 0 && (
              <div role="group" aria-label="Sintomas rápidos" className="flex flex-wrap gap-2">
                {ATALHOS.map((atalho) => (
                  <button key={atalho} type="button" disabled={loading || draft.trim().length > 0}
                    onClick={() => void enviar(atalho)}
                    className="min-h-11 rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 motion-safe:transition-colors hover:border-emerald-400 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:opacity-50">
                    {atalho}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={submit} className="flex min-w-0 items-end gap-2">
              <Textarea ref={input} value={draft} onChange={(e) => setDraft(e.target.value)}
                onKeyDown={keyboard} maxLength={Math.max(0, remaining)} rows={2}
                disabled={loading} aria-label="Descreva o problema" aria-describedby="home-chat-teclado"
                placeholder={turns ? "Acrescente um detalhe…" : "Ex.: meu notebook liga, mas a tela fica preta…"}
                className="min-h-12 min-w-0 resize-y rounded-xl border-slate-600 bg-slate-900 text-slate-100 placeholder:text-slate-400 focus-visible:ring-emerald-300" />
              <Button type="submit" disabled={!canSend} size="icon" aria-label="Enviar mensagem"
                className="group h-12 w-12 shrink-0 rounded-xl bg-emerald-300 text-slate-950 hover:bg-emerald-200 focus-visible:ring-emerald-300 motion-surface">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 motion-safe:transition-transform motion-safe:group-focus-visible:translate-x-0.5 motion-safe:group-focus-visible:-translate-y-0.5">
                  <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />
                </svg>
              </Button>
            </form>
            <p id="home-chat-teclado" className="text-xs text-slate-400">Enter envia · Shift + Enter quebra a linha</p>
          </>
        )}
        {resultado && (
          <Button ref={cta} id="btn-chat-continue" type="button" data-wa-funnel="required" data-wa-source="whatsapp_cta"
            data-cta-location={LOCAL} data-wa-message="Continuar com o diagnóstico preliminar da Home."
            onClick={() => openFunilComChat(resultado, transcript)} className="w-full min-h-12 justify-between whitespace-normal rounded-xl bg-emerald-300 text-slate-950 hover:bg-emerald-200 focus-visible:ring-emerald-300">
            Avançar com este diagnóstico <span aria-hidden="true">→</span>
          </Button>
        )}
        <button ref={fallback} type="button" onClick={() => onFallback([descricao, draft.trim()].filter(Boolean).join("\n").slice(0, MAX_DESCRICAO))}
          disabled={loading}
          className="min-h-11 text-sm text-slate-300 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:opacity-50">
          Voltar ao formulário
        </button>
      </div>
    </div>
  );
}
