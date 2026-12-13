import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TriageField } from "@/components/funnel/TriageField";
import { WHATSAPP_CONFIGURED, CONTACT_FALLBACK_URL, whatsappLink } from "@/lib/config/contact";
import { appendUtmsToUrl, captureUtmsFromUrl, type UtmPayload } from "@/lib/utmCapture";
import {
  resetFunnelBranchContext, setFunnelBranchContext, trackFunnelAgendarClick,
  trackFunnelBlocked, trackFunnelBranch, trackFunnelClose, trackFunnelOpen,
  trackFunnelQualification, trackFunnelStep, trackFunnelSubmit, trackWaClick,
} from "@/lib/funnelAnalytics";
import { getSessionId, makeSubmissionId, recordSubmission, type SubmissionReceipt } from "@/lib/funnelSubmission";
import { EMPTY_ANSWERS, PROJECTT_TRIAGE_CONTEXT, type Field, type TriageAnswers } from "@/lib/funnel/triageConfig";
import {
  buildTriageSummary, buildWhatsAppMessage, getBusinessNeedFields, getBusinessContextFields,
  getBusinessModalityFields, getSteps, getTermsForAnswers, makeTriageId, resetForCustomerType,
  validateStep, type StepName,
} from "@/lib/funnel/triageMachine";

type FunnelIntent = { location?: string; message?: string } | null;
type Attempt = { key: string; submissionId: string | undefined; triageId: string; message: string };
type VisibleStepName = Exclude<StepName, "customer">;
const DEFAULT_MESSAGE = "Olá! Gostaria de solicitar uma avaliação da campanha OTI × PROJECTT — segurança eletrônica.";
const ALLOWED_LOCATIONS = new Set(["header", "hero", "service_residents", "service_administration", "service_digital_access", "final_cta", "footer", "sticky", "other"]);
const VISIBLE_STEP_NAMES: VisibleStepName[] = ["business-need", "business-context", "business-modality", "terms", "review"];

function normalizeLocation(raw?: string) {
  return raw && ALLOWED_LOCATIONS.has(raw) ? raw : "other";
}

function getFieldValue(answers: TriageAnswers, field: Field): string {
  if (field.id.startsWith("biz-")) return answers.business[field.id] ?? "";
  if (field.id === "symptom") return answers.symptom ?? "";
  return answers.fields[field.id] ?? "";
}

function getStepTitle(step: StepName): string {
  switch (step) {
    case "business-need": return "Qual é o seu empreendimento?";
    case "business-context": return "O que deseja avaliar ou modernizar?";
    case "business-modality": return "Onde está o empreendimento?";
    case "terms": return "Antes de registrar";
    case "review": return "Revise sua solicitação";
    default: return "Avaliação de segurança eletrônica";
  }
}

export function ProjecttFunnel({ intent, onClose }: { intent: FunnelIntent; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  // This is only the active canonical StepName; qualification rules remain in triageMachine.
  const [stepName, setStepName] = useState<VisibleStepName>("business-need");
  const [answers, setAnswers] = useState<TriageAnswers>(() => resetForCustomerType(EMPTY_ANSWERS, "business"));
  const answersRef = useRef(answers);
  const [location, setLocation] = useState("hero");
  const locationRef = useRef(location);
  locationRef.current = location;
  const [presetMessage, setPresetMessage] = useState(DEFAULT_MESSAGE);
  const [originPath, setOriginPath] = useState("/seguranca-eletronica");
  const [error, setError] = useState("");
  const [invalidField, setInvalidField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [registered, setRegistered] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [reviewTriageId, setReviewTriageId] = useState(() => makeTriageId());
  const openRef = useRef(false);
  const stepRef = useRef<VisibleStepName>(stepName);
  stepRef.current = stepName;
  const attemptRef = useRef<Attempt | null>(null);
  const utmsRef = useRef<UtmPayload>({});
  const sessionId = useMemo(() => getSessionId(), []);
  const steps = getSteps(answers);
  const visibleSteps = steps.filter((name): name is VisibleStepName => name !== "customer");
  const visibleIndex = Math.max(0, visibleSteps.indexOf(stepName));
  const terms = getTermsForAnswers(answers, PROJECTT_TRIAGE_CONTEXT);

  const commit = useCallback((next: TriageAnswers) => {
    answersRef.current = next;
    setAnswers(next);
    attemptRef.current = null;
    setRegistered(false);
    setWhatsappUrl("");
    setError("");
    setInvalidField(null);
    setReviewTriageId(makeTriageId());
  }, []);

  const openFunnel = useCallback((incoming: Exclude<FunnelIntent, null>) => {
    if (openRef.current) return;
    const safeLocation = normalizeLocation(incoming.location);
    const message = typeof incoming.message === "string" && incoming.message.trim()
      ? incoming.message.trim().slice(0, 500)
      : DEFAULT_MESSAGE;
    setLocation(safeLocation);
    setPresetMessage(message);
    const path = window.location.pathname || "/seguranca-eletronica";
    setOriginPath(path);
    utmsRef.current = captureUtmsFromUrl();

    let current = answersRef.current;
    if (current.customerType !== "business") {
      current = resetForCustomerType(current, "business");
      answersRef.current = current;
      setAnswers(current);
      setStepName("business-need");
    } else if (!registered) {
      const currentSteps = getSteps(current);
      const firstIncomplete = currentSteps.find((name, index): name is VisibleStepName =>
        name !== "customer" && name !== "review" && !validateStep(index, current, PROJECTT_TRIAGE_CONTEXT).ok
      );
      setStepName(firstIncomplete ?? "review");
    }

    openRef.current = true;
    setOpen(true);
    document.body.setAttribute("data-triage-open", "1");
    setFunnelBranchContext({ customer_type: "business" });
    trackFunnelBranch({ customerType: "business", ctaLocation: safeLocation });
    trackFunnelOpen(safeLocation, false);
  }, [registered]);

  const closeFunnel = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    document.body.removeAttribute("data-triage-open");
    trackFunnelClose(visibleIndex, "seguranca_eletronica");
    resetFunnelBranchContext();
    setOpen(false);
  }, [visibleIndex]);

  useEffect(() => {
    if (intent) openFunnel(intent);
  }, [intent, openFunnel]);

  useEffect(() => {
    if (open) trackFunnelStep(visibleIndex, "seguranca_eletronica", "projectt_avaliacao", location, stepName);
  }, [open, visibleIndex, location, stepName]);

  useEffect(() => () => {
    document.body.removeAttribute("data-triage-open");
    resetFunnelBranchContext();
    if (openRef.current) {
      const currentSteps = getSteps(answersRef.current);
      const currentIndex = currentSteps.indexOf(stepRef.current);
      trackFunnelClose(Math.max(0, currentIndex - 1), "seguranca_eletronica");
      openRef.current = false;
    }
  }, []);

  const currentFields = useMemo(() => {
    if (stepName === "business-need") return getBusinessNeedFields(answers, PROJECTT_TRIAGE_CONTEXT);
    if (stepName === "business-context") return getBusinessContextFields(answers, PROJECTT_TRIAGE_CONTEXT);
    if (stepName === "business-modality") return getBusinessModalityFields(answers, PROJECTT_TRIAGE_CONTEXT);
    return [];
  }, [answers, stepName]);

  const updateField = (field: Field, value: string) => {
    const current = answersRef.current;
    const next = field.id.startsWith("biz-")
      ? { ...current, business: { ...current.business, [field.id]: value } }
      : { ...current, fields: { ...current.fields, [field.id]: value } };
    commit(next);
  };

  const updateTerm = (id: string, checked: boolean) => {
    commit({ ...answersRef.current, termsAccepted: { ...answersRef.current.termsAccepted, [id]: checked } });
  };

  const focusInvalidField = (id?: string) => {
    if (!id) return;
    window.requestAnimationFrame(() => {
      const direct = document.getElementById(id);
      const option = document.querySelector<HTMLElement>('[aria-labelledby="' + id + '-label"] button');
      (direct ?? option)?.focus();
    });
  };

  const goForward = () => {
    const index = steps.indexOf(stepName);
    const result = validateStep(index, answers, PROJECTT_TRIAGE_CONTEXT);
    if (!result.ok) {
      setError(result.reason ?? "Revise os campos obrigatórios para continuar.");
      setInvalidField(result.firstIncomplete ?? null);
      focusInvalidField(result.firstIncomplete);
      return;
    }
    const next = steps[index + 1];
    if (next && next !== "customer") {
      setStepName(next);
      setError("");
      setInvalidField(null);
      if (next === "review" && !reviewTriageId) setReviewTriageId(makeTriageId());
    }
  };

  const goBack = () => {
    const index = steps.indexOf(stepName);
    const previous = steps[index - 1];
    if (previous && previous !== "customer") {
      setStepName(previous);
      setError("");
      setInvalidField(null);
    }
  };

  const summaryRows = useMemo(() => buildTriageSummary(answers, PROJECTT_TRIAGE_CONTEXT), [answers]);
  const canonicalMessage = useMemo(
    () => buildWhatsAppMessage(answers, reviewTriageId, originPath, PROJECTT_TRIAGE_CONTEXT),
    [answers, reviewTriageId, originPath],
  );
  const previewMessage = useMemo(
    () => [presetMessage !== DEFAULT_MESSAGE ? presetMessage : null, canonicalMessage].filter(Boolean).join("\n\n"),
    [presetMessage, canonicalMessage],
  );

  const submitReviewedRequest = async () => {
    if (submittingRef.current || stepName !== "review") return;
    for (const name of VISIBLE_STEP_NAMES.filter((item) => item !== "review")) {
      const index = steps.indexOf(name);
      const result = validateStep(index, answers, PROJECTT_TRIAGE_CONTEXT);
      if (!result.ok) {
        setStepName(name);
        setError(result.reason ?? "Revise os campos obrigatórios para continuar.");
        setInvalidField(result.firstIncomplete ?? null);
        focusInvalidField(result.firstIncomplete);
        return;
      }
    }

    const triageId = reviewTriageId;
    const message = previewMessage;
    const key = JSON.stringify({ answers, message, location, originPath });
    let attempt = attemptRef.current;
    if (!attempt || attempt.key !== key) {
      attempt = { key, submissionId: makeSubmissionId(), triageId, message };
      attemptRef.current = attempt;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError("");
    try {
      let timeout: ReturnType<typeof setTimeout> | undefined;
      const recording = recordSubmission({
        submissionId: attempt.submissionId,
        sessionId,
        equipamento: "Segurança eletrônica",
        marca: "PROJECTT",
        sintoma: "projectt_avaliacao",
        requiresColeta: false,
        minimumAccepted: true, // Existing recorder gate; PROJECTT acceptance is collected in the terms step.
        ctaLocation: location,
        waMessage: attempt.message,
        reviewedLocality: answers.fields.bairro,
        originPath,
        utms: utmsRef.current,
      });
      const receipt: SubmissionReceipt = await Promise.race([
        recording,
        new Promise<SubmissionReceipt>((resolve) => {
          timeout = setTimeout(() => resolve({ status: "unconfirmed" }), 1200);
        }),
      ]);
      if (timeout) clearTimeout(timeout);
      if (receipt.status !== "persisted") {
        trackFunnelBlocked("projectt_lead_unconfirmed", "seguranca_eletronica");
        setError("Não foi possível confirmar o registro da solicitação. Suas respostas continuam aqui; tente novamente.");
        return;
      }
      trackFunnelQualification({
        nome: answers.fields.nome,
        bairro: undefined,
        urgencia: undefined,
        sintoma: "projectt_avaliacao",
        categoria: "seguranca_eletronica",
        modalidade: "avaliacao",
        triageId,
        originUrl: originPath,
      });
      trackFunnelSubmit({
        equipamento: "seguranca_eletronica",
        sintoma: "projectt_avaliacao",
        requiresColeta: false,
        mediaCount: 0,
        ctaLocation: location,
        minimumAccepted: true,
      });
      setRegistered(true);
      if (WHATSAPP_CONFIGURED) {
        const url = new URL(whatsappLink(attempt.message), window.location.origin);
        appendUtmsToUrl(url);
        setWhatsappUrl(url.toString());
      } else {
        setWhatsappUrl(CONTACT_FALLBACK_URL);
      }
    } catch {
      trackFunnelBlocked("projectt_lead_error", "seguranca_eletronica");
      setError("O registro não pôde ser confirmado. Suas respostas foram preservadas para uma nova tentativa.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleWhatsAppClick = () => {
    if (!WHATSAPP_CONFIGURED) return;
    trackFunnelAgendarClick({
      equipamento: "seguranca_eletronica",
      sintoma: "projectt_avaliacao",
      modalidade: "avaliacao",
      ctaLocation: "funnel_" + location,
    });
    trackWaClick("funnel_" + location, {
      equipamento: "seguranca_eletronica",
      modalidade: "avaliacao",
    });
  };

  const resetAnswers = () => {
    commit(resetForCustomerType(EMPTY_ANSWERS, "business"));
    setStepName("business-need");
  };

  const title = registered ? "Solicitação registrada" : getStepTitle(stepName);
  const description = registered
    ? "O registro foi confirmado. A mensagem ainda não foi enviada; você decide se deseja continuar pelo WhatsApp."
    : "A avaliação é organizada em etapas curtas. Você revisa as informações antes do registro e do encaminhamento.";
  const fieldRenderer = (field: Field) => (
    <TriageField
      key={field.id}
      field={field}
      value={getFieldValue(answers, field)}
      invalid={invalidField === field.id}
      error={invalidField === field.id ? error : undefined}
      onChange={(value) => updateField(field, value)}
    />
  );

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !submittingRef.current) closeFunnel(); }}>
      <DialogContent
        id="projectt-evaluation"
        data-triage="1"
        data-projectt-funnel="1"
        data-cta-location={location}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onClose();
          // Radix restores focus after its close animation. Resolve the CTA by
          // its unique campaign location after the focus scope has unmounted.
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              const opener = Array.from(
                document.querySelectorAll<HTMLAnchorElement>('#projectt-campaign a[data-projectt-open="true"]'),
              ).find((anchor) => anchor.dataset.ctaLocation === location);
              opener?.focus({ preventScroll: true });
            });
          });
        }}
        onEscapeKeyDown={(event) => { if (submittingRef.current) event.preventDefault(); }}
        className="landing-dark [&>button:last-child]:hidden z-[130] w-[calc(100vw-1.25rem)] max-w-[680px] max-h-[92dvh] overflow-y-auto border border-cyan-300/20 bg-[#081426] p-0 text-slate-50 shadow-2xl sm:rounded-2xl"
      >
        <div className="border-b border-white/10 bg-gradient-to-r from-cyan-400/10 via-indigo-400/10 to-violet-400/10 px-5 py-5 sm:px-7">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200">OTI × PROJECTT · AVALIAÇÃO TÉCNICA</p>
            <button type="button" disabled={submitting} onClick={closeFunnel} aria-label="Fechar solicitação"
              className="rounded-full border border-white/15 px-3 py-1 text-sm text-slate-300 hover:bg-white/10 disabled:opacity-50">Fechar</button>
          </div>
          <DialogHeader className="mt-4 space-y-2 text-left">
            <DialogTitle className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-slate-300">
              {description} {!registered && "Etapa " + (visibleIndex + 1) + " de " + visibleSteps.length + "."}
            </DialogDescription>
          </DialogHeader>
          {!registered && (
            <div className="mt-5 flex items-center gap-2" aria-label={"Etapa " + (visibleIndex + 1) + " de " + visibleSteps.length}>
              {visibleSteps.map((name, index) => (
                <span key={name} className={"h-1.5 flex-1 rounded-full " + (index <= visibleIndex ? "bg-cyan-300" : "bg-white/15")} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5 px-5 py-6 sm:px-7">
          {registered ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] p-5">
                <p className="text-lg font-semibold text-white">Solicitação registrada com sucesso.</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">O registro foi confirmado no portal. A mensagem ainda não foi enviada; clique abaixo para abrir o WhatsApp e encaminhá-la.</p>
              </div>
              <a href={whatsappUrl || CONTACT_FALLBACK_URL} target={WHATSAPP_CONFIGURED ? "_blank" : undefined}
                rel={WHATSAPP_CONFIGURED ? "noopener noreferrer" : undefined}
                data-funnel-skip={WHATSAPP_CONFIGURED ? "1" : undefined}
                onClick={handleWhatsAppClick}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-950/30 transition-transform hover:-translate-y-0.5">
                {WHATSAPP_CONFIGURED ? "Abrir WhatsApp e encaminhar" : "Acessar contato do portal"} <span aria-hidden="true">↗</span>
              </a>
              {!WHATSAPP_CONFIGURED && <p className="text-xs text-slate-400">O WhatsApp não está configurado neste ambiente; use o canal de contato do portal.</p>}
            </div>
          ) : (
            <>
              {stepName === "business-need" || stepName === "business-context" || stepName === "business-modality" ? (
                <fieldset disabled={submitting} className="space-y-4">
                  {currentFields.map(fieldRenderer)}
                </fieldset>
              ) : null}

              {stepName === "terms" && (
                <div className="space-y-3">
                  {terms.map((term) => (
                    <label key={term.id} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-200">
                      <Checkbox
                        id={term.id}
                        checked={!!answers.termsAccepted[term.id]}
                        onCheckedChange={(value) => updateTerm(term.id, !!value)}
                        className="mt-0.5 border-white/30 data-[state=checked]:border-cyan-300 data-[state=checked]:bg-cyan-300"
                      />
                      <span>{term.text}</span>
                    </label>
                  ))}
                </div>
              )}

              {stepName === "review" && (
                <div className="space-y-4">
                  <dl className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-2">
                    {summaryRows.map((row) => (
                      <div key={row.label} className="min-w-0">
                        <dt className="text-xs uppercase tracking-wide text-slate-400">{row.label}</dt>
                        <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-white">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-cyan-200">Mensagem que será preparada</p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{previewMessage}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    A solicitação será registrada para acompanhamento. O WhatsApp só será aberto após a confirmação do registro e por sua ação. Consulte a <a href="/politica-de-privacidade" className="underline underline-offset-2 hover:text-cyan-200">Política de Privacidade</a>.
                  </p>
                </div>
              )}
            </>
          )}

          {error && <p role="alert" aria-live="polite" className="rounded-lg border border-rose-300/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p>}
          <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            {registered ? (
              <Button type="button" variant="ghost" onClick={closeFunnel} className="text-slate-300 hover:bg-white/10 hover:text-white">Concluir</Button>
            ) : (
              <>
                {stepName !== "business-need" && <Button type="button" variant="ghost" disabled={submitting} onClick={goBack} className="text-slate-300 hover:bg-white/10 hover:text-white">Voltar</Button>}
                {stepName === "review" ? (
                  <Button type="button" disabled={submitting} onClick={submitReviewedRequest} className="bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">
                    {submitting ? "Registrando..." : "Registrar solicitação"}
                  </Button>
                ) : (
                  <Button type="button" disabled={submitting} onClick={goForward} className="bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">Continuar</Button>
                )}
                <Button type="button" variant="ghost" disabled={submitting} onClick={resetAnswers} className="ml-auto text-slate-400 hover:bg-white/10 hover:text-white">Recomeçar</Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
