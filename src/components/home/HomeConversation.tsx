import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, Send, X } from "lucide-react";
import { waitForFunnel } from "@/components/ConversationalEntry/waitForFunnel";
import {
  canonicalEntryAdapter,
  type EntryAssessment,
  type EntrySuggestion,
} from "@/components/ConversationalEntry";
import {
  confirmHomeLocality,
  createHomeLocalityAdapter,
  readHomeLocality,
  type ConfirmedHomeLocality,
  type HomeLocality,
} from "./homeLocality";

const context = {
  surface: "home",
  route: "/",
  ctaLocation: "home_conversational_entry",
  message: "Quero iniciar a triagem técnica pela página inicial.",
} as const;

type Message = { role: "user" | "assistant"; text: string };
const MAX = 1200;
const suggestions: readonly EntrySuggestion[] = [
  { label: "Não liga", text: "Meu computador não liga." },
  { label: "Muito lento", text: "Meu computador está muito lento." },
  { label: "Tela preta", text: "Meu notebook liga, mas a tela fica preta." },
  { label: "Wi-Fi instável", text: "O Wi-Fi fica caindo durante o uso." },
];

/** The Home collects real catalog answers; commercial validation and WhatsApp delivery stay in the canonical funnel. */
export function HomeConversation({
  locality,
}: {
  locality: HomeLocality | null;
}) {
  const id = useId();
  const formInput = useRef<HTMLTextAreaElement>(null);
  const replyInput = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const confirmed = useRef<ConfirmedHomeLocality | null>(null);
  const latest = useRef<EntryAssessment | undefined>(undefined);
  const analysisFailedRef = useRef(false);
  const transcript = useRef<string[]>([]);
  const dialogCanceled = useRef(false);
  const geoEpoch = useRef(0);
  const pendingTurn = useRef<{ text: string; answer?: string; previous?: EntryAssessment; selection?: string } | null>(null);
  const [opening, setOpening] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState("");
  const [description, setDescription] = useState("");
  const [reply, setReply] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [assessment, setAssessment] = useState<EntryAssessment>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmedLabel, setConfirmedLabel] = useState("");
  const [geoBusy, setGeoBusy] = useState(false);
  const [precise, setPrecise] = useState<HomeLocality | null>(null);
  const candidate = precise ?? locality;
  const label = candidate
    ? [candidate.neighborhood, candidate.city, candidate.uf]
        .filter(Boolean)
        .join(", ")
    : "";
  const suggestedLocality = useRef<HomeLocality | null>(null);
  suggestedLocality.current = candidate;
  const adapter = useRef(
    createHomeLocalityAdapter(
      {
        ...canonicalEntryAdapter,
        analyze: async (input) =>
          (await import("./homeConversationAdapter")).analyzeHomeConversation(
            input,
          ),
      },
      () => confirmed.current,
      () => suggestedLocality.current,
    ),
  ).current;

  useEffect(() => {
    setHydrated(true);
    return () => {
      geoEpoch.current++;
      request.current?.abort();
      request.current = null;
    };
  }, []);
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
    if (!busy && assessment?.question && dialog.current?.open)
      replyInput.current?.focus({ preventScroll: true });
  }, [messages, busy, assessment]);

  function addSuggestion(text: string) {
    setDraft((old) =>
      old.includes(text)
        ? old
        : [old.trim(), text].filter(Boolean).join(" ").slice(0, MAX),
    );
    formInput.current?.focus();
  }

  async function analyze(
    text: string,
    answer?: string,
    previous?: EntryAssessment,
    selection?: string,
  ) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    pendingTurn.current = { text, answer, previous, selection };
    setBusy(true);
    setNotice("");
    let handoff: EntryAssessment | undefined;
    let failed = false;
    try {
      const next = await adapter.analyze({
        context,
        description: text,
        reply: answer,
        previous,
        edits: selection ? { answer: selection } : {},
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      pendingTurn.current = null;
      latest.current = next;
      analysisFailedRef.current = false;
      setAssessment(next);
      if (!next.question) handoff = next;
      setReply("");
      setMessages((old) => [
        ...old,
        ...(next.summary && next.summary !== previous?.summary
          ? [{ role: "assistant" as const, text: next.summary }]
          : []),
        ...(next.question
          ? [{ role: "assistant" as const, text: next.question }]
          : []),
      ]);
    } catch {
      if (!controller.signal.aborted) {
        failed = true;
        pendingTurn.current = null;
        analysisFailedRef.current = true;
        setNotice(
          "A análise está indisponível. Vou abrir o atendimento com seu relato.",
        );
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
    if (
      !controller.signal.aborted &&
      !dialogCanceled.current &&
      (handoff || failed)
    ) {
      void continueToFunnel(handoff ?? latest.current, text, failed, true);
    }
  }

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !hydrated || busy) return;
    dialogCanceled.current = false;
    if (!dialog.current?.open) dialog.current?.showModal();
    if (description === text && messages.length) {
      const pending = pendingTurn.current;
      if (pending) void analyze(pending.text, pending.answer, pending.previous, pending.selection);
      else if (analysisFailedRef.current || (latest.current && !latest.current.question))
        void continueToFunnel(latest.current, text, analysisFailedRef.current, true);
      return;
    }
    geoEpoch.current++;
    setGeoBusy(false);
    pendingTurn.current = null;
    transcript.current = [text];
    latest.current = undefined;
    analysisFailedRef.current = false;
    confirmed.current = null;
    setConfirmedLabel("");
    setDescription(text);
    setAssessment(undefined);
    setReply("");
    setMessages([{ role: "user", text }]);
    void analyze(text);
  }

  function pauseConversation() {
    dialogCanceled.current = true;
    geoEpoch.current++;
    setGeoBusy(false);
    // A stale async result cannot open the funnel after closing. Keep the
    // pending user turn in memory, so reopening resumes it exactly once.
    if (request.current && !opening) {
      request.current.abort();
      request.current = null;
      setBusy(false);
    }
    dialog.current?.close();
  }

  function sendReply(text: string, selection?: string) {
    if (!text.trim() || !assessment?.question || request.current) return;
    transcript.current.push(text);
    setMessages((old) => [...old, { role: "user", text }]);
    void analyze(description, text, assessment, selection);
  }
  function respond(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendReply(reply.trim());
  }

  function useLocal(value: HomeLocality) {
    const next = confirmHomeLocality(value);
    if (!next) return;
    confirmed.current = next;
    setConfirmedLabel(
      [value.neighborhood, value.city, value.uf].filter(Boolean).join(", "),
    );
  }

  async function requestLocation() {
    // User action inside the conversation; no GPS request during page load.
    const epoch = ++geoEpoch.current;
    const prior = confirmed.current;
    setGeoBusy(true);
    try {
      const { requestPreciseLocation } = await import("@/lib/geoContext");
      const result = await requestPreciseLocation(true);
      if (epoch !== geoEpoch.current || confirmed.current !== prior) return;
      const value = readHomeLocality({
        city: result?.city,
        uf: result?.region,
        neighborhood: result?.neighborhood,
      });
      if (value) {
        setPrecise(value);
        useLocal(value);
      } else
        setNotice(
          "Não foi possível obter a localização. Você pode continuar e revisar o endereço no atendimento.",
        );
    } catch {
      if (epoch !== geoEpoch.current || confirmed.current !== prior) return;
      setNotice(
        "Não foi possível obter a localização. Você pode continuar sem ela.",
      );
    } finally {
      if (epoch === geoEpoch.current) setGeoBusy(false);
    }
  }

  async function continueToFunnel(
    previous = latest.current,
    initial = description,
    analysisFailed = analysisFailedRef.current,
    automatic = false,
  ) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setOpening(true);
    setNotice("");
    dialog.current?.close();
    try {
      // If analysis failed, the complete private transcript remains available
      // for deterministic extraction by the existing bridge.
      const result = await adapter.continue({
        context,
        description: analysisFailed ? transcript.current.join("\n") : initial,
        previous: analysisFailed ? undefined : previous,
        reply:
          analysisFailed || automatic ? undefined : reply.trim() || undefined,
        edits: {},
        signal: controller.signal,
      });
      if (result !== "requested") throw new Error("funnel unavailable");
      if (controller.signal.aborted) return;
      // "requested" alone is not success: verify that the canonical dialog
      // actually appeared (including its lazy-loading path).
      await waitForFunnel(controller.signal);
    } catch {
      if (!controller.signal.aborted) {
        setNotice(
          "Não foi possível abrir o atendimento. Seu relato foi preservado. Tente novamente.",
        );
        if (
          !document.body.hasAttribute("data-f4-funnel-pending") &&
          !document.querySelector('[data-triage="1"]')
        )
          dialog.current?.showModal();
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
        setOpening(false);
      }
    }
  }

  return (
    <section
      data-entry-surface="home"
      className="oti-entry oti-home-conversation"
      aria-labelledby={id + "-title"}
    >
      <h2 id={id + "-title"}>O que está acontecendo?</h2>
      <form onSubmit={start} className="oti-home-composer">
        <textarea
          ref={formInput}
          aria-label="O que está acontecendo?"
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, MAX))}
          rows={2}
          maxLength={MAX}
          disabled={!hydrated || busy}
          placeholder="Ex.: meu notebook não liga…"
          autoComplete="off"
        />
        <div className="oti-home-composer__tools">
          <ul aria-label="Atalhos de sintomas">
            {suggestions.map(({ label, text }) => (
              <li key={label}>
                <button
                  type="button"
                  disabled={!hydrated || busy}
                  onClick={() => addSuggestion(text)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="submit"
            className="oti-home-analyze"
            disabled={!hydrated || busy || !draft.trim()}
          >
            Analisar <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </form>
      {opening && (
        <p role="status" className="oti-home-chat__notice">
          Abrindo seu atendimento…
        </p>
      )}
      {!opening && notice && !dialog.current?.open && (
        <p role="status" className="oti-home-chat__notice">
          {notice}{" "}
          <button type="button" onClick={() => void continueToFunnel()}>
            Tentar novamente
          </button>{" · "}
          <a href="/atendimento">Acessar atendimento</a>
        </p>
      )}
      <noscript>
        <a href="/atendimento">Acessar atendimento</a>
      </noscript>
      <dialog
        ref={dialog}
        className="oti-home-chat"
        aria-labelledby={id + "-chat-title"}
        onCancel={(event) => { event.preventDefault(); pauseConversation(); }}
      >
        <div className="oti-home-chat__heading">
          <div>
            <MessageCircle size={20} aria-hidden="true" />
            <h2 id={id + "-chat-title"}>Triagem técnica</h2>
          </div>
          <button
            type="button"
            aria-label="Fechar conversa"
            onClick={pauseConversation}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <p className="oti-home-chat__privacy">
          Não inclua senhas, documentos ou dados pessoais.
        </p>
        <div
          ref={thread}
          className="oti-home-chat__thread"
          role="log"
          aria-live="polite"
          aria-label="Conversa de atendimento"
        >
          <p className="oti-home-chat__bubble" data-role="assistant">
            Olá! Vamos entender o seu problema.
          </p>
          {messages.map((message, index) => (
            <p
              key={index}
              className="oti-home-chat__bubble"
              data-role={message.role}
            >
              <span className="sr-only">
                {message.role === "user" ? "Você: " : "Assistente: "}
              </span>
              {message.text}
            </p>
          ))}
          {busy && (
            <p className="oti-home-chat__bubble" data-role="assistant">
              Analisando…
            </p>
          )}
        </div>
        {assessment?.question && (
          <>
            {assessment.questionOptions?.length ? (
              <div
                className="oti-home-chat__choices"
                aria-label="Respostas rápidas"
              >
                {assessment.questionOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    disabled={busy}
                    onClick={() => sendReply(option.label, option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            ) : null}
            <form onSubmit={respond} className="oti-home-chat__reply">
              <input
                ref={replyInput}
                aria-label="Sua resposta"
                placeholder="Escreva sua resposta…"
                value={reply}
                onChange={(event) => setReply(event.target.value.slice(0, MAX))}
                maxLength={MAX}
                disabled={busy}
              />
              <button
                type="submit"
                aria-label="Enviar resposta"
                disabled={busy || !reply.trim()}
              >
                <Send size={19} aria-hidden="true" />
              </button>
            </form>
          </>
        )}
        {notice && (
          <p role="status" className="oti-home-chat__notice">
            {notice}{" "}<a href="/atendimento">Acessar atendimento</a>
          </p>
        )}
        <div className="oti-home-chat__location">
          {confirmedLabel ? (
            <span>Local confirmado: {confirmedLabel}</span>
          ) : (
            <>
              {label && (
                <button
                  type="button"
                  onClick={() => candidate && useLocal(candidate)}
                >
                  Usar {label}
                </button>
              )}
              <button
                type="button"
                disabled={geoBusy}
                title="Usar a localização do dispositivo para sugerir a região de atendimento"
                onClick={() => void requestLocation()}
              >
                {geoBusy ? "Localizando…" : "Usar minha localização"}
              </button>
            </>
          )}
        </div>
        <button
          className="oti-home-chat__continue"
          type="button"
          disabled={busy || geoBusy}
          onClick={() => void continueToFunnel()}
        >
          {assessment?.question
            ? "Pular perguntas e continuar"
            : "Continuar atendimento"}{" "}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </dialog>
    </section>
  );
}
