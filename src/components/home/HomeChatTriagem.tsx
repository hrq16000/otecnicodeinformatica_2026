import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SERVICOS_IA } from "@/lib/diagnosticoIa.functions";
import type {
  TriagemChatInput,
  TriagemChatOutput,
} from "@/lib/triagemChat.functions";
import { EQUIPMENTS } from "@/lib/funnel/triageConfig";
import { LOCALIDADES } from "@/lib/bairrosSelect";
import {
  openFunilComChat,
  readChatResult,
  clearChatResult,
  type ChatExtraction,
} from "@/lib/funnel/chatBridge";
import { publishCompletedTriage } from "@/lib/funnel/ai-funnel-bridge.js";
import { commercialConfig } from "@/lib/config/commercial";

const MAX_DESCRICAO = 1200;
const ATALHOS = [
  "Não liga",
  "Superaquecendo",
  "Lentidão/Vírus",
  "Tela Azul",
  "Upgrade SSD",
  "Notebook molhou",
  "Wi-Fi caindo",
];
const SAUDACAO =
  "Olá! Descreva o que está acontecendo com seu computador ou notebook. Ex: está travando, tela azul, ventoinha barulhenta ou não liga.";
const LOCAL = "home_diagnostico_ia";

const MODALIDADE: Record<string, string> = {
  remoto: "Atendimento remoto",
  visita: "Visita técnica",
  coleta: "Coleta para bancada",
};
/** Referência de modalidade, nunca orçamento de reparo inventado pela IA. */
function referenciaComercial(modalidade?: string): {
  label: string;
  scope: string;
} {
  if (modalidade === "remoto")
    return {
      label: commercialConfig.remoteSupport.priceLabel,
      scope: commercialConfig.policies.remoto,
    };
  if (modalidade === "visita")
    return {
      label: `A partir de ${commercialConfig.presentialVisit.startingPriceLabel}`,
      scope: `Até ${commercialConfig.presentialVisit.startingTimeLabel} de atendimento inicial; extensão e deslocamento seguem a política comercial.`,
    };
  if (modalidade === "coleta")
    return {
      label: `A partir de ${commercialConfig.collection.minimumLabel}`,
      scope:
        "Mínimo pré-aprovado da modalidade, conforme região e equipamento.",
    };
  return {
    label: "Sob consulta",
    scope: "A modalidade e o valor serão confirmados durante a triagem.",
  };
}

const PRIORIDADE: Record<string, string> = {
  baixa: "baixa",
  media: "média",
  alta: "alta — evite usar o equipamento até a avaliação",
};

const TAG_URGENCIA: Record<string, { label: string; className: string }> = {
  baixa: {
    label: "Normal",
    className: "border-emerald-700 bg-emerald-950 text-emerald-200",
  },
  media: {
    label: "Atenção",
    className: "border-amber-700 bg-amber-950 text-amber-200",
  },
  alta: {
    label: "Crítico",
    className: "border-rose-700 bg-rose-950 text-rose-200",
  },
};

type Mensagem = { role: "assistant" | "user"; text: string };

type Resultado = {
  nome: string;
  motivo: string;
  modalidade?: string;
  urgencia?: string;
  extraction: ChatExtraction;
};
type Props = {
  analisar: (data: TriagemChatInput) => Promise<TriagemChatOutput>;
  onFallback: (descricao: string) => void;
};

function descricaoDoVisitante(transcript: Mensagem[]) {
  return transcript
    .filter((m) => m.role === "user")
    .map((m) => m.text)
    .join("\n");
}

// Aceita apenas a localidade canônica fornecida explicitamente em uma frase
// afirmativa. Uma sugestão do modelo não constitui confirmação de endereço.
function localidadeConfirmada(value: string | undefined, description: string) {
  if (!value || !LOCALIDADES.includes(value)) return undefined;
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const expected = normalize(value);
  const assertions = normalize(description)
    .split(/[.!?;\n]+/)
    .map((sentence) => sentence.trim())
    .map((sentence) =>
      sentence
        .match(
          /^(?:localidade\s*:|bairro\s*:|moro\s+(?:no|na|em)|estou\s+(?:no|na|em)|atendimento\s+(?:no|na|em))\s*(.+)$/,
        )?.[1]
        ?.trim(),
    )
    .filter((sentence): sentence is string => Boolean(sentence));
  // Mais de uma localidade ou uma afirmação contraditória fica para revisão.
  const occurrences = LOCALIDADES.filter((location) =>
    normalize(description).includes(normalize(location)),
  );
  return assertions.length === 1 &&
    assertions[0] === expected &&
    occurrences.length === 1
    ? value
    : undefined;
}

function completar(result: TriagemChatOutput, description: string): Resultado {
  const e = result.extracao;
  const bairro = localidadeConfirmada(e.localidade, description);
  const service = e.servicoSlug
    ? SERVICOS_IA[e.servicoSlug as keyof typeof SERVICOS_IA]
    : undefined;
  const symptom = EQUIPMENTS.find(
    (eq) => eq.id === e.equipment,
  )?.symptomField.options?.find((opt) => opt.value === e.symptom)?.label;
  const nome = service || symptom || "Triagem preliminar";
  const motivo = result.pronto
    ? result.motivo
    : "Confirme os dados restantes no resumo do funil.";
  return {
    nome,
    motivo,
    modalidade: e.modalidade,
    urgencia: e.urgencia,
    extraction: {
      equipment: e.equipment,
      symptom: e.symptom,
      fields: {
        ...(e.liga ? { liga: e.liga } : {}),
        ...(e.tipo ? { tipo: e.tipo } : {}),
        ...(bairro ? { bairro } : {}),
      },
      description,
      diagnosis: nome,
      category: e.servicoSlug,
      estimatedUrgency: e.urgencia,
    },
  };
}

export function HomeChatTriagem({ analisar, onFallback }: Props) {
  const [transcript, setTranscript] = useState<Mensagem[]>([
    { role: "assistant", text: SAUDACAO },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const busy = useRef(false);
  const pendingResult = useRef<Resultado | null>(null);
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
  const canSend = !loading && !finished && draft.trim().length > 0;
  const referencia = resultado
    ? referenciaComercial(resultado.modalidade)
    : null;

  // O evento confirma apenas o resultado da solicitação viva deste chat.
  // Eventos externos arbitrários não podem inserir dados no funil.
  useEffect(() => {
    function onCompleted(event: Event) {
      if (
        (event as CustomEvent<{ source?: unknown }>).detail?.source !==
          "chat_ia" ||
        !pendingResult.current
      )
        return;
      const completed = pendingResult.current;
      pendingResult.current = null;
      setResultado(completed);
    }
    window.addEventListener("ai:diagnostico-concluido", onCompleted);
    return () =>
      window.removeEventListener("ai:diagnostico-concluido", onCompleted);
  }, []);

  useEffect(() => {
    mounted.current = true;
    const saved = readChatResult();
    if (saved && !saved.diagnostic) {
      const urgencia =
        typeof saved.extraction.estimatedUrgency === "string"
          ? saved.extraction.estimatedUrgency
          : undefined;
      setTranscript([
        { role: "assistant", text: SAUDACAO },
        { role: "user", text: saved.description },
      ]);
      setResultado({
        nome: saved.diagnosis || "Triagem preliminar",
        motivo: "Confirme os dados restantes no resumo do funil.",
        urgencia,
        extraction: saved.extraction,
      });
    }
    return () => {
      mounted.current = false;
    };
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
    else if (turns > 0 && !loading)
      input.current?.focus({ preventScroll: true });
  }, [resultado, erro, turns, loading]);

  async function enviar(value: string) {
    const text = value.trim().slice(0, Math.max(0, remaining));
    if (!text || busy.current || finished) return;
    const next: Mensagem[] = [...transcript, { role: "user", text }];
    const full = descricaoDoVisitante(next);

    busy.current = true;
    // Evento de UI para o bridge; não encaminha dados a analytics nem faz
    // outra chamada ao gateway. A mensagem só é emitida após ser aceita.
    chat.current?.dispatchEvent(
      new CustomEvent("chat:user-submit", {
        detail: { source: "chat_ia" },
        bubbles: true,
      }),
    );
    window.dispatchEvent(
      new CustomEvent("ai:user-message", { detail: { source: "chat_ia" } }),
    );
    setDraft("");
    setTranscript(next);
    setLoading(true);
    try {
      // O texto da saudação não é enviado. O servidor decide se faltam
      // dados; known contém somente confirmações explícitas, não hipóteses.
      const result = await analisar({
        mensagens: next
          .slice(1)
          .map((m) => ({ role: m.role, content: m.text })),
        known: {},
      });
      if (!mounted.current) return;
      if (
        !result.pronto &&
        result.proximaPergunta &&
        turns === 0 &&
        full.length < MAX_DESCRICAO - 1
      ) {
        setTranscript([
          ...next,
          { role: "assistant", text: result.proximaPergunta },
        ]);
      } else {
        // No máximo dois relatos; qualquer lacuna permanece para confirmação.
        const completed = completar(result, full);
        publishCompletedTriage(completed.extraction, full);
        pendingResult.current = completed;
        // Só informação canônica de diagnóstico: nunca o relato, endereço,
        // identificadores de sessão ou outros dados do visitante.
        window.dispatchEvent(
          new CustomEvent("ai:diagnostico-concluido", {
            detail: {
              source: "chat_ia",
              servicoId: completed.extraction.category,
              servico: completed.nome,
              urgencia: completed.urgencia,
              modalidade: completed.modalidade,
              precoEstimado: referenciaComercial(completed.modalidade).label,
              resumo: "Diagnóstico preliminar. Confirme os dados no funil.",
            },
          }),
        );
      }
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
      className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 text-slate-100 shadow-sm"
    >
      <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-emerald-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <rect x="6" y="6" width="12" height="12" rx="2" />
            <path d="M9 9h6v6H9zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-slate-100">Técnico Virtual IA</p>
          <p
            className={`mt-1 flex items-center gap-2 text-xs font-medium ${erro ? "text-slate-400" : "text-emerald-300"}`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${erro ? "bg-slate-400" : "bg-emerald-400 motion-status-live"}`}
            />
            {erro ? "Indisponível agora" : "Online agora"}
          </p>
        </div>
        <span className="ml-auto shrink-0 text-xs tabular-nums text-slate-400">
          {Math.min(turns, 2)}/2
        </span>
      </div>

      <div
        ref={thread}
        role="log"
        aria-label="Conversa de triagem"
        aria-live="polite"
        aria-relevant="additions"
        tabIndex={0}
        className="max-h-[min(480px,60vh)] min-h-32 space-y-3 overflow-y-auto overscroll-contain motion-safe:scroll-smooth px-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-300 sm:px-5"
      >
        {transcript.map((m, i) => (
          <div
            key={i}
            className={`flex min-w-0 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[92%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[84%] ${m.role === "user" ? "rounded-br-sm bg-emerald-300 text-slate-950" : "rounded-bl-sm border border-slate-700 bg-slate-900 text-slate-100"}`}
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
            className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300"
          >
            <span aria-hidden="true" className="flex gap-1">
              {[0, 160, 320].map((delay) => (
                <span
                  key={delay}
                  className="h-2 w-2 rounded-full bg-emerald-300 motion-status-live"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </span>
            Digitando…
          </div>
        )}

        {resultado && (
          <article
            aria-label="Diagnóstico preliminar"
            className="space-y-3 rounded-xl border border-slate-600 bg-slate-900 p-4 text-sm leading-relaxed text-slate-100"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300">
                Diagnóstico preliminar · Serviço mais adequado
              </p>
              {resultado.urgencia && TAG_URGENCIA[resultado.urgencia] && (
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${TAG_URGENCIA[resultado.urgencia].className}`}
                >
                  {TAG_URGENCIA[resultado.urgencia].label}
                </span>
              )}
            </div>
            <p className="text-lg font-semibold">{resultado.nome}</p>
            <p>{resultado.motivo}</p>
            {resultado.modalidade && MODALIDADE[resultado.modalidade] && (
              <p className="text-slate-300">
                Modalidade sugerida: {MODALIDADE[resultado.modalidade]}
              </p>
            )}
            {resultado.urgencia && PRIORIDADE[resultado.urgencia] && (
              <p className="text-slate-300">
                Prioridade estimada: {PRIORIDADE[resultado.urgencia]}
              </p>
            )}
            {referencia && (
              <div className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                <p className="text-xs font-medium text-slate-300">
                  Valor estimado · referência da modalidade
                </p>
                <p className="mt-1 text-xl font-bold tabular-nums text-emerald-300">
                  {referencia.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {referencia.scope}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Não é um orçamento de reparo. O valor final depende de
                  avaliação, peças, deslocamento e aprovação prévia.
                </p>
              </div>
            )}
            <Button
              ref={cta}
              id="btn-continuar-funil"
              type="button"
              data-wa-funnel="required"
              data-wa-source="whatsapp_cta"
              data-cta-location={LOCAL}
              data-wa-message="Continuar com o diagnóstico preliminar da Home."
              onClick={() =>
                openFunilComChat(
                  resultado.extraction,
                  descricaoDoVisitante(transcript),
                )
              }
              className="w-full min-h-12 justify-between whitespace-normal rounded-xl bg-emerald-300 text-slate-950 hover:bg-emerald-200 focus-visible:ring-emerald-300"
            >
              Continuar Atendimento com este Diagnóstico{" "}
              <span aria-hidden="true">→</span>
            </Button>
          </article>
        )}
        {erro && (
          <p
            role="alert"
            className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-slate-100"
          >
            A análise automática está indisponível no momento.
          </p>
        )}
      </div>

      <div className="space-y-3 border-t border-slate-800 px-4 py-4 sm:px-5">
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
                    className="min-h-11 rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 motion-safe:transition-colors hover:border-emerald-400 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:opacity-50"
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
                className="min-h-12 min-w-0 resize-y rounded-xl border-slate-600 bg-slate-900 text-base text-slate-100 placeholder:text-slate-400 focus-visible:ring-emerald-300"
              />
              <Button
                type="submit"
                disabled={!canSend}
                size="icon"
                aria-label="Enviar mensagem"
                className="group h-12 w-12 shrink-0 rounded-xl bg-emerald-300 text-slate-950 hover:bg-emerald-200 focus-visible:ring-emerald-300 motion-surface"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 motion-safe:transition-transform motion-safe:group-focus-visible:translate-x-0.5 motion-safe:group-focus-visible:-translate-y-0.5"
                >
                  <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />
                </svg>
              </Button>
            </form>
            <p id="home-chat-teclado" className="text-xs text-slate-400">
              Enter envia · Shift + Enter quebra a linha. Não informe senhas nem
              dados pessoais.
            </p>
          </>
        )}
        <button
          ref={fallback}
          type="button"
          onClick={() => {
            clearChatResult();
            onFallback(
              [descricao, draft.trim()]
                .filter(Boolean)
                .join("\n")
                .slice(0, MAX_DESCRICAO),
            );
          }}
          disabled={loading}
          className="min-h-11 text-sm text-slate-300 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:opacity-50"
        >
          Voltar ao formulário
        </button>
      </div>
    </div>
  );
}
