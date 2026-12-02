import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { ArrowRight, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type {
  TriagemChatInput,
  TriagemChatOutput,
} from "@/lib/triagemChat.functions";
import {
  analyzeAndDispatch,
  installAITriageEvents,
  type TriageResult,
} from "@/lib/ai-triage-engine.js";
import { EQUIPMENTS } from "@/lib/funnel/triageConfig";
import { CHAT_LOCATION, confirmedChatContext } from "@/lib/funnel/chatBridge";
import type { FunnelIntent } from "@/components/WhatsAppFunnelOnDemand";

const MAX_DESCRICAO = 1200;
const ATALHOS = [
  "Não liga",
  "Muito lento",
  "Tela azul",
  "Notebook molhou",
  "Wi-Fi caindo",
];
const SAUDACAO =
  "Olá! Descreva o que está acontecendo com seu computador/notebook.";
const LOCAL = CHAT_LOCATION;
const CONTEXTO =
  "Contexto: atendimento solicitado após a triagem inicial da Home.";
type Mensagem = { role: "assistant" | "user"; text: string };
type Props = {
  analisar: (input: TriagemChatInput) => Promise<TriagemChatOutput>;
  onFallback: (descricao: string) => void;
};

function descricaoDoVisitante(transcript: Mensagem[]) {
  return transcript
    .filter((m) => m.role === "user")
    .map((m) => m.text)
    .join("\n");
}

function abrirFunil(result: TriagemChatOutput | null, trigger: HTMLElement) {
  const confirmedChat = result
    ? confirmedChatContext(result.extracao)
    : undefined;
  const detail: FunnelIntent = {
    location: LOCAL,
    message: CONTEXTO,
    trigger,
    ...(confirmedChat ? { confirmedChat } : {}),
  };
  window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail }));
}

function erroSeguro(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  return [
    "Muitas consultas agora. Tente novamente em instantes.",
    "A análise automática está indisponível no momento.",
    "Serviço de IA não configurado.",
  ].includes(message)
    ? message
    : "Não foi possível analisar agora.";
}

export function HomeChatTriagem({ analisar, onFallback }: Props) {
  const [transcript, setTranscript] = useState<Mensagem[]>([
    { role: "assistant", text: SAUDACAO },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<TriagemChatOutput | null>(null);
  const [local, setLocal] = useState<TriageResult | null>(null);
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
  const finished = Boolean(turns >= 3 || resultado !== null || erro);
  const extracted = resultado
    ? confirmedChatContext(resultado.extracao)
    : undefined;
  const equipment = EQUIPMENTS.find((item) => item.id === extracted?.equipment);
  const symptom = equipment?.symptomField.options?.find(
    (item) => item.value === extracted?.symptom,
  );
  const fieldLabels =
    equipment?.identityFields.flatMap((field) => {
      if (field.id !== "tipo" && field.id !== "liga") return [];
      const option = field.options?.find(
        (item) => item.value === extracted?.fields[field.id as "tipo" | "liga"],
      );
      return option ? [option.label] : [];
    }) ?? [];
  const canSend =
    !loading && !finished && draft.trim().length > 0 && remaining > 0;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => installAITriageEvents(), []);

  // Não mover o scroll da página quando a seção carrega ou chega uma resposta.
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [transcript, loading, resultado, erro]);

  useEffect(() => {
    // Se a pessoa já seguiu para outra seção, não roubar o foco ao concluir.
    const active = document.activeElement;
    if (active !== document.body && !chat.current?.contains(active)) return;
    if (resultado) cta.current?.focus({ preventScroll: true });
    else if (erro) cta.current?.focus({ preventScroll: true });
    else if (turns > 0 && !loading)
      input.current?.focus({ preventScroll: true });
  }, [resultado, erro, turns, loading]);

  async function enviar(value: string) {
    const text = value.trim().slice(0, Math.max(0, remaining));
    if (!text || busy.current || finished) return;
    const next: Mensagem[] = [...transcript, { role: "user", text }];
    busy.current = true;
    setDraft("");
    setTranscript(next);
    // Uma análise por mensagem aceita; o relato permanece dentro do chat.
    // Somente o resultado local estruturado é emitido para integração.
    setLocal(analyzeAndDispatch(descricaoDoVisitante(next)));
    setLoading(true);
    try {
      // A saudação não é um turno de IA. Extrações ainda não confirmadas
      // não são known: o modelo recebe as respostas reais do visitante.
      const result = await analisar({
        mensagens: next
          .slice(1)
          .map(({ role, text }) => ({ role, content: text })),
        known: {},
      });
      if (!mounted.current) return;
      if (
        !result.pronto &&
        result.proximaPergunta &&
        turns + 1 < 3 &&
        remaining > text.length + 1
      ) {
        setTranscript([
          ...next,
          { role: "assistant", text: result.proximaPergunta },
        ]);
      } else {
        setResultado(result);
      }
    } catch (error) {
      if (mounted.current) setErro(erroSeguro(error));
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
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    event.preventDefault();
    if (canSend) void enviar(draft);
  }

  return (
    <div
      ref={chat}
      className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <MessageCircle aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-foreground">Triagem por IA</p>
          <p className="text-xs text-muted-foreground">
            Diagnóstico preliminar
          </p>
        </div>
        <span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">
          {Math.min(turns, 3)}/3
        </span>
      </div>

      <div
        ref={thread}
        role="log"
        aria-label="Conversa de triagem"
        aria-live="polite"
        aria-relevant="additions"
        tabIndex={0}
        className="max-h-[min(420px,55vh)] min-h-32 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5"
      >
        {transcript.map((m, i) => (
          <div
            key={i}
            className={`flex min-w-0 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[92%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[84%] ${m.role === "user" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border border-border bg-muted text-foreground"}`}
            >
              <span className="sr-only">
                {m.role === "user" ? "Você: " : "Triagem: "}
              </span>
              <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                {m.text}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-muted px-4 py-3 text-sm text-muted-foreground"
          >
            <span aria-hidden="true" className="flex gap-1">
              {[0, 160, 320].map((delay) => (
                <span
                  key={delay}
                  className="h-2 w-2 rounded-full bg-primary motion-status-live"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </span>
            Digitando…
          </div>
        )}

        {local && (loading || erro || local.urgency === "Crítica") && (
          <div className="rounded-xl border border-border bg-muted p-3 text-sm text-foreground">
            <p className="font-medium">Orientação local preliminar</p>
            <p>{local.aiFeedbackText}</p>
          </div>
        )}
        {resultado && (
          <div className="space-y-3 rounded-xl border border-primary/30 bg-background p-4 text-sm leading-relaxed text-foreground">
            <p className="text-xs font-medium text-muted-foreground">
              Diagnóstico preliminar · confira antes de continuar
            </p>
            <p className="text-lg font-semibold">
              {symptom?.label ?? "Avaliação técnica"}
            </p>
            <p>{resultado.motivo}</p>
            {equipment && (
              <p>
                <strong>Equipamento:</strong> {equipment.label}
              </p>
            )}
            {fieldLabels.map((label) => (
              <p key={label}>{label}</p>
            ))}
            <p className="text-muted-foreground">
              Você poderá corrigir estas sugestões e completar os dados no
              atendimento. A modalidade e o valor serão definidos pelo funil.
            </p>
          </div>
        )}
        {erro && (
          <p
            role="alert"
            className="rounded-xl border border-border bg-muted p-3 text-sm text-foreground"
          >
            {erro}
          </p>
        )}
      </div>

      <div className="space-y-3 border-t border-border px-4 py-4 sm:px-5">
        {!finished && (
          <>
            {turns === 0 && (
              <div
                role="group"
                aria-label="Sintomas rápidos"
                className="flex flex-wrap gap-2"
              >
                {ATALHOS.map((atalho) => (
                  <button
                    key={atalho}
                    type="button"
                    disabled={loading || draft.trim().length > 0}
                    onClick={() => void enviar(atalho)}
                    className="min-h-11 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground motion-safe:transition-colors hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  >
                    {atalho}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={submit} className="flex min-w-0 items-end gap-2">
              <Textarea
                ref={input}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={keyboard}
                maxLength={Math.max(0, remaining)}
                rows={2}
                disabled={loading}
                aria-label="Descreva o problema"
                aria-describedby="home-chat-teclado"
                placeholder={
                  turns
                    ? "Acrescente um detalhe…"
                    : "Ex.: meu notebook liga, mas a tela fica preta…"
                }
                className="min-h-12 min-w-0 resize-y rounded-xl"
              />
              <Button
                type="submit"
                disabled={!canSend}
                size="icon"
                aria-label="Enviar mensagem"
                className="h-12 w-12 shrink-0 rounded-xl motion-surface"
              >
                <Send aria-hidden="true" className="h-5 w-5" />
              </Button>
            </form>
            <p id="home-chat-teclado" className="text-xs text-muted-foreground">
              Enter envia · Shift + Enter quebra a linha
            </p>
          </>
        )}
        {(resultado || erro) && (
          <Button
            ref={cta}
            type="button"
            data-wa-funnel="required"
            data-wa-source="whatsapp_cta"
            data-cta-location={LOCAL}
            data-wa-message={CONTEXTO}
            onClick={(event) => abrirFunil(resultado, event.currentTarget)}
            className="w-full min-h-12 justify-between rounded-xl"
          >
            {resultado && extracted
              ? "Confirmar sugestões e continuar"
              : "Continuar com a triagem manual"}{" "}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Button>
        )}
        <button
          ref={fallback}
          type="button"
          onClick={() =>
            onFallback(
              [descricao, draft.trim()]
                .filter(Boolean)
                .join("\n")
                .slice(0, MAX_DESCRICAO),
            )
          }
          disabled={loading}
          className="min-h-11 text-sm text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          Voltar ao formulário
        </button>
      </div>
    </div>
  );
}
