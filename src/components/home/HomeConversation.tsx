import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, Send, X } from "lucide-react";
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

function waitForFunnel(signal: AbortSignal): Promise<void> {
  const isOpen = () => Boolean(document.querySelector('[data-triage="1"]'));
  if (isOpen()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const observer = new MutationObserver(check);
    const timeout = window.setTimeout(() => finish(false), 12000);
    function finish(ok: boolean) {
      observer.disconnect();
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", abort);
      if (ok) resolve();
      else reject(new Error("funnel unavailable"));
    }
    function abort() {
      finish(false);
    }
    function check() {
      if (isOpen()) finish(true);
      else if (document.querySelector("[data-f4-funnel-unavailable]"))
        finish(false);
    }
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-triage-open"],
    });
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
    else check();
  });
}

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
  const transcript = useRef<string[]>([]);
  const dialogCanceled = useRef(false);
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
      latest.current = next;
      setAssessment(next);
      if (!next.question) handoff = next;
      setReply("");
      setMessages((old) => [
        ...old,
        {
          role: "assistant",
          text:
            next.question ||
            next.summary ||
            "Seu relato está pronto para revisão.",
        },
      ]);
    } catch {
      if (!controller.signal.aborted) {
        failed = true;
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
      if (latest.current && !latest.current.question)
        void continueToFunnel(latest.current, text, false, true);
      return;
    }
    transcript.current = [text];
    latest.current = undefined;
    confirmed.current = null;
    setConfirmedLabel("");
    setDescription(text);
    setAssessment(undefined);
    setReply("");
    setMessages([{ role: "user", text }]);
    void analyze(text);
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
    setGeoBusy(true);
    try {
      const { requestPreciseLocation } = await import("@/lib/geoContext");
      const result = await requestPreciseLocation(true);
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
      setNotice(
        "Não foi possível obter a localização. Você pode continuar sem ela.",
      );
    } finally {
      setGeoBusy(false);
    }
  }

  async function continueToFunnel(
    previous = latest.current,
    initial = description,
    analysisFailed = false,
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
          </button>
        </p>
      )}
      <noscript>
        <a href="/atendimento">Acessar atendimento</a>
      </noscript>
      <dialog
        ref={dialog}
        className="oti-home-chat"
        aria-labelledby={id + "-chat-title"}
        onCancel={() => {
          dialogCanceled.current = true;
        }}
      >
        <div className="oti-home-chat__heading">
          <div>
            <MessageCircle size={20} aria-hidden="true" />
            <h2 id={id + "-chat-title"}>Triagem técnica</h2>
          </div>
          <button
            type="button"
            aria-label="Fechar conversa"
            onClick={() => {
              dialogCanceled.current = true;
              dialog.current?.close();
            }}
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
            {notice}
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
