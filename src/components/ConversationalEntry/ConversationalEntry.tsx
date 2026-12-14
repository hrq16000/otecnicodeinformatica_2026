import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CircuitBoard, Send } from "lucide-react";
import "./conversational-entry.css";
import { waitForFunnel } from "./waitForFunnel";

/** Context is public, supplied by the surface, never an arbitrary error URL. */
export interface EntryContext {
  surface: "home" | "error" | "campaign" | "commercial";
  ctaLocation: string;
  message: string;
  route?: string;
}
export interface EntrySuggestion { label: string; text: string }
export interface EntryField {
  id: string;
  label: string;
  value: string;
  source: "reported" | "suggested" | "route" | "confirmed";
  options?: readonly { value: string; label: string }[];
  /** Derived/locality fields are corrected by editing the relato or in the canonical dialog. */
  readOnly?: boolean;
}
export interface EntryAssessment {
  summary: string;
  status?: "local" | "ai" | "unavailable" | "rate-limited" | "quota" | "invalid-response";
  fields: readonly EntryField[];
  question?: string;
  /** Optional catalog choices for a conversational reply. */
  questionOptions?: readonly { value: string; label: string }[];
  /** Opaque state owned by the canonical adapter; never persisted by this view. */
  state?: unknown;
}
export interface EntryRequest {
  context: EntryContext;
  description: string;
  /** Visitor-authored observations kept only in this mounted view. */
  reportedResults?: readonly string[];
  reply?: string;
  previous?: EntryAssessment;
  edits: Readonly<Record<string, string>>;
  signal: AbortSignal;
}
/** F1 owns validation, questions, precedence, attribution and funnel state.
 * The adapter must sanitize before transmission and never bypass final review.
 * A requested result means the canonical bridge was invoked; final dialog acceptance stays with F3. */
export interface EntryAdapter {
  analyze(request: EntryRequest): Promise<EntryAssessment>;
  continue(request: EntryRequest): Promise<"requested" | "unavailable">;
}
export interface ConversationalEntryProps {
  context: EntryContext;
  suggestions: readonly EntrySuggestion[];
  adapter?: EntryAdapter;
  title?: string;
  placeholder?: string;
  fallbackHref: string;
  fallbackLabel?: string;
  /** Existing canonical manual opening, only on surfaces where the root is healthy. */
  onManual?: () => void;
}
const MAX = 1200;
const MAX_OBSERVED_RESULTS = 4;
interface ReportedResult { text: string; safety: boolean }
const SOURCE_LABEL = {
  reported: "Informado no relato",
  suggested: "Sugestão — revise",
  route: "Contexto da página — revise",
  confirmed: "Confirmado",
} as const;

export function ConversationalEntry({
  context, suggestions, adapter, title = "Conte o que está acontecendo",
  placeholder = "Ex.: meu notebook liga, mas a tela fica preta.",
  fallbackHref, fallbackLabel = "Acessar o atendimento", onManual,
}: ConversationalEntryProps) {
  const uid = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const request = useRef<AbortController | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [description, setDescription] = useState("");
  const [reply, setReply] = useState("");
  const [assessment, setAssessment] = useState<EntryAssessment>();
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"analysis" | "handoff" | null>(null);
  const [notice, setNotice] = useState("");
  const [catalog, setCatalog] = useState<{ href: string; label: string; summary?: string; related?: readonly { href: string; label: string }[] } | null>(null);
  const [catalogChecked, setCatalogChecked] = useState(false);
  const [analyzedText, setAnalyzedText] = useState("");
  // Only results explicitly reported by the visitor, in this mounted view.
  const [reportedResults, setReportedResults] = useState<ReportedResult[]>([]);
  useEffect(() => {
    setHydrated(true);
    return () => { request.current?.abort(); request.current = null; };
  }, []);

  function changeText(text: string) {
    setDescription(text.slice(0, MAX));
    setAssessment(undefined);
    setEdits({});
    setReply("");
    setCatalog(null);
    setCatalogChecked(false);
    setNotice("");
    setAnalyzedText("");
    setReportedResults([]);
  }

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = description.trim();
    const knowledgeFollowup = !assessment && !!catalog?.summary && text === analyzedText && !!reply.trim();
    if (!hydrated || !text || request.current ||
      (text === analyzedText && (!assessment?.question && !knowledgeFollowup || !reply.trim()))) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy("analysis");
    setNotice("");
    let handoff: EntryAssessment | undefined;
    let failed = false;
    let allowAutomaticHandoff = false;
    try {
      // Knowledge is a private view of existing portal content. A question
      // during a technical assessment does not replace its answers or edits.
      const { knowledgeIntent, knowledgeReply } = await import("@/lib/funnel/entryReplies");
      const turn = reply.trim() || text;
      // "Observei" or "testei" may introduce a risk, not an ordinary result.
      const safetyReport = knowledgeIntent(turn) === "safety";
      if (knowledgeFollowup && !safetyReport) {
        const normalized = turn.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
        const resolved = /^(?:resolvi|funcionou|consegui resolver|deu certo)\b/.test(normalized) && !/\b(?:nao|mas|porem|voltou|ainda)\b/.test(normalized);
        const reported = resolved || /^(?:ja fiz|testei|verifiquei|observei|medi|nao resolveu|nao funcionou)\b/.test(normalized);
        if (reported) {
          setReportedResults(previous => {
            const next = [...previous, { text: turn, safety: false }];
            const ordinary = next.filter(result => !result.safety);
            if (ordinary.length <= MAX_OBSERVED_RESULTS) return next;
            const drop = ordinary.length - MAX_OBSERVED_RESULTS;
            let dropped = 0;
            return next.filter(result => result.safety || dropped++ >= drop);
          });
          setCatalog(current => current && { ...current, summary: resolved
            ? "Você informou que resolveu. Nenhum atendimento foi solicitado. Se o problema voltar, pode continuar por aqui enquanto esta página permanecer aberta."
            : "Resultado informado, não verificado pelo portal. Se não resolveu, evite repetir tentativas arriscadas. Você pode continuar aprendendo ou solicitar avaliação." });
          setReply("");
          return;
        }
      }
      const guidance = await knowledgeReply(turn, context.route);
      if (controller.signal.aborted) return;
      if (guidance) {
        // Preserve visitor-authored risk statements verbatim for human review,
        // including uncertainty; do not discard or promote them to confirmed fields.
        if (safetyReport && turn !== text) {
          setReportedResults(previous => [...previous, { text: turn, safety: true }]);
        }
        setCatalog(guidance);
        setCatalogChecked(true);
        setAnalyzedText(text);
        setReply("");
        return;
      }
      if (knowledgeFollowup) {
        // A question or an unknown reply is not permission for a commercial
        // handoff. The existing explicit assistance button retains the relato.
        setNotice("Não encontramos uma resposta segura no conteúdo disponível. Você pode continuar pesquisando ou solicitar atendimento explicitamente.");
        setReply("");
        return;
      }
      setCatalog(null);
      setCatalogChecked(false);
      if (adapter) {
        allowAutomaticHandoff = true;
        const next = await adapter.analyze({
          context, description: text, reply: reply.trim() || undefined,
          previous: assessment, edits, signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setAssessment(next);
        setReply("");
        if (!next.question) handoff = next;
      } else {
        // Existing on-device catalogue only. No model request, no storage and no
        // second triage engine. The final F1 adapter replaces this fallback.
        const { resolverBusca, sugerir } = await import("@/lib/buscaInteligente");
        if (controller.signal.aborted) return;
        const match = resolverBusca(text);
        const item = sugerir(text).find((candidate) => candidate.href === match.href);
        setCatalog(match.confianca !== "nenhuma" && item
          ? { href: item.href, label: item.label } : null);
        setCatalogChecked(true);
      }
      setAnalyzedText(text);
    } catch {
      if (!controller.signal.aborted) {
        failed = true;
        setNotice("Não foi possível concluir a análise agora. Seu relato continua aqui; o atendimento manual permanece disponível.");
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(null);
      }
    }
    // The canonical dialog owns the final, editable review. Not a second click.
    // Runtime error recovery intentionally keeps its independent link.
    if (adapter && allowAutomaticHandoff && !controller.signal.aborted &&
        (context.surface !== "error" || context.ctaLocation === "recovery_not_found_entry") &&
        (handoff || failed)) {
      void continueToFunnel(handoff ?? assessment, handoff ? "" : reply.trim() || undefined, failed);
    }
  }

  async function continueToFunnel(previous = assessment, pendingReply = reply.trim() || undefined, preserveNotice = false) {
    if (!adapter || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy("handoff");
    if (!preserveNotice) setNotice("");
    try {
      const outcome = await adapter.continue({
        context, description: description.trim(), reportedResults: reportedResults.map(result => result.text), previous, edits,
        reply: pendingReply || undefined, signal: controller.signal,
      });
      if (!controller.signal.aborted && outcome !== "requested") {
        setNotice("Não foi possível abrir a triagem nesta página. Use o atendimento manual abaixo.");
      } else if (!controller.signal.aborted) {
        await waitForFunnel(controller.signal);
      }
    } catch {
      if (!controller.signal.aborted) setNotice("A triagem está temporariamente indisponível. Use o atendimento manual abaixo.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(null);
      }
    }
  }

  const equipmentChanged = "equipment" in edits && edits.equipment !== assessment?.fields.find((field) => field.id === "equipment")?.value;
  const customerChanged = "customerType" in edits && edits.customerType !== assessment?.fields.find((field) => field.id === "customerType")?.value;
  const visibleFields = assessment?.fields.filter((field) =>
    !(equipmentChanged && (field.id === "symptom" || field.id.startsWith("fields."))) &&
    !(customerChanged && (field.id === "equipment" || field.id === "symptom" || field.id.startsWith("fields.") || field.id.startsWith("business."))));
  const canAnalyze = hydrated && !busy && Boolean(description.trim()) &&
    (description.trim() !== analyzedText || Boolean((assessment?.question || (!assessment && catalog?.summary)) && reply.trim()));

  return (
    <section className="oti-entry" aria-labelledby={uid + "-title"} data-entry-surface={context.surface}>
      <div className="oti-entry__top">
        <span className="oti-entry__mark" aria-hidden="true"><CircuitBoard size={24} /></span>
        <div>
          <p className="oti-entry__kicker">CENTRAL DE TRIAGEM</p>
          <h2 id={uid + "-title"}>{title}</h2>
        </div>
      </div>
      <p className="oti-entry__intro">Descreva o sintoma com suas palavras. Você poderá revisar o que foi compreendido antes de seguir para o atendimento.</p>
      <form onSubmit={analyze} action={fallbackHref} aria-busy={busy === "analysis"}>
        <label className="oti-entry__label" htmlFor={uid + "-description"}>O que está acontecendo?</label>
        <div className="oti-entry__composer">
          <textarea
            id={uid + "-description"} ref={input} value={description}
            onChange={(event) => changeText(event.target.value)} maxLength={MAX}
            rows={4} placeholder={placeholder} disabled={!hydrated || Boolean(busy)}
            aria-describedby={uid + "-privacy"} autoComplete="off"
          />
          <div className="oti-entry__toolbar">
            <span id={uid + "-privacy"}>Não inclua senhas, documentos ou dados pessoais.</span>
            <button type="submit" disabled={!canAnalyze} className="oti-entry__primary">
              {busy === "analysis" ? "Analisando…" : adapter ? "Analisar e preparar atendimento" : "Buscar orientação"}
              <Send size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
        {!assessment && <ul className="oti-entry__suggestions" aria-label="Exemplos editáveis de sintomas">
          {suggestions.map((item) => (
            <li key={item.label}><button type="button" disabled={!hydrated || Boolean(busy)}
              onClick={() => { changeText(item.text); input.current?.focus(); }}>{item.label}</button></li>
          ))}
        </ul>}
        {assessment && (
          <div className="oti-entry__result" aria-labelledby={uid + "-summary"}>
            <h3 id={uid + "-summary"}>O que compreendemos</h3>
            <p>{assessment.summary}</p>
            {assessment.status && assessment.status !== "ai" && assessment.status !== "local" &&
              <p>Orientação local disponível. A análise assistida está temporariamente indisponível; revise as informações antes de continuar.</p>}
            {Boolean(visibleFields?.length) && <div className="oti-entry__fields">
              {visibleFields?.map((field, index) => {
                const id = uid + "-field-" + index;
                const value = edits[field.id] ?? field.value;
                const source = Object.prototype.hasOwnProperty.call(edits, field.id)
                  ? (value ? "Confirmado pelo visitante" : "A confirmar") : SOURCE_LABEL[field.source];
                return <div key={field.id}>
                  {field.readOnly ? <span className="oti-entry__label">{field.label}</span> : <label htmlFor={id}>{field.label}</label>}
                  {field.readOnly ? <p id={id}>{value || "A confirmar"}</p> : field.options ? <select id={id} value={value} disabled={Boolean(busy)}
                    onChange={(event) => setEdits((old) => ({ ...old, [field.id]: event.target.value }))}>
                    <option value="">A confirmar</option>
                    {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select> : <input id={id} value={value} maxLength={160} disabled={Boolean(busy)}
                    onChange={(event) => setEdits((old) => ({ ...old, [field.id]: event.target.value }))} />}
                  <small>{source}{field.readOnly ? " · Corrija no relato ou na triagem." : ""}</small>
                </div>;
              })}
            </div>}
            {(equipmentChanged || customerChanged) && <p>As informações dependentes serão revistas na triagem.</p>}
            {assessment.question && <div className="oti-entry__question">
              <label htmlFor={uid + "-reply"}>{assessment.question}</label>
              <input id={uid + "-reply"} value={reply} maxLength={MAX}
                disabled={Boolean(busy)} autoComplete="off"
                onChange={(event) => setReply(event.target.value)} />
              <button className="oti-entry__primary" type="submit" disabled={!canAnalyze}>Responder <ArrowRight size={17} aria-hidden="true" /></button>
            </div>}
          </div>
        )}
        {!assessment && catalog?.summary && <div className="oti-entry__question">
          <label htmlFor={uid + "-knowledge-reply"}>Outra dúvida ou resultado observado</label>
          <input id={uid + "-knowledge-reply"} value={reply} maxLength={MAX}
            disabled={Boolean(busy)} autoComplete="off" onChange={event => setReply(event.target.value)} />
          <button className="oti-entry__primary" type="submit" disabled={!canAnalyze}>Continuar aprendendo <ArrowRight size={17} aria-hidden="true" /></button>
        </div>}
      </form>
      <p role="status" aria-live="polite" aria-atomic="true" className="oti-entry__status">
        {busy === "analysis" ? "Organizando o relato…" : busy === "handoff" ? "Abrindo a triagem…" :
          assessment ? "Resumo disponível para revisão." : catalogChecked ? "Consulta local concluída." : ""}
      </p>
      {catalogChecked && <div className="oti-entry__result">
        <h3>Orientação pelo catálogo</h3>
        <p>{catalog?.summary ?? (catalog ? "Encontramos um caminho possível. Não é um diagnóstico." : "Não encontramos uma correspondência segura. Você pode editar seu relato ou seguir pelo atendimento.")}</p>
        {catalog && <a href={catalog.href}>{catalog.label} <ArrowRight size={16} aria-hidden="true" /></a>}
        {!!catalog?.related?.length && <ul aria-label="Conteúdos e ferramentas relacionados">{catalog.related.map(link => <li key={link.href}><a href={link.href}>{link.label} <ArrowRight size={16} aria-hidden="true" /></a></li>)}</ul>}
      </div>}
      {notice && <p role="alert" className="oti-entry__notice">{notice}</p>}
      <div className="oti-entry__footer">
        {adapter && <button type="button" className="oti-entry__primary" disabled={!hydrated || Boolean(busy)}
          data-cta-location={context.ctaLocation} data-wa-funnel="required" data-wa-message={context.message}
          onClick={() => void continueToFunnel()}>
          {assessment ? "Revisar e continuar" : catalog?.summary ? "Solicitar atendimento (opcional)" : "Continuar sem análise"} <ArrowRight size={17} aria-hidden="true" />
        </button>}
        {!adapter && onManual && <button type="button" className="oti-entry__primary" disabled={!hydrated || Boolean(busy)}
          data-cta-location={context.ctaLocation} data-wa-funnel="required" data-wa-message={context.message}
          onClick={onManual}>Abrir atendimento manual <ArrowRight size={17} aria-hidden="true" /></button>}
        <a href={fallbackHref}>{fallbackLabel} <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
      {!adapter && <p className="oti-entry__fineprint">Orientação local disponível sem IA; o relato não é enviado nem transferido automaticamente.</p>}
      <noscript><p className="oti-entry__fineprint">Sem JavaScript, use o link de atendimento acima ou os caminhos de navegação da página.</p></noscript>
    </section>
  );
}
