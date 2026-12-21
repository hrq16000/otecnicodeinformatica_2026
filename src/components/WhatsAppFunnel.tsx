import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  Copy,
  ExternalLink,
  Laptop,
  Tv,
  Smartphone,
  TabletSmartphone,
  Speaker,
  Gamepad2,
  HelpCircle,
  Network,
  type LucideIcon,
} from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";
import {
  trackFunnelOpen,
  trackFunnelStep,
  trackFunnelSubmit,
  trackFunnelClose,
  trackFunnelBlocked,
  trackFunnelAgendarClick,
  trackFunnelAgendarImpression,
  trackFunnelModalOpen,
  trackFunnelModalImpression,
  trackFunnelQualification,
  trackFunnelBranch,
  trackFunnelBusinessProfile,
  setFunnelBranchContext,
  trackWaClick,
  trackAgendamentoDeepLinkClick,
  trackTriagePreset,
  trackTriageFieldFill,
  trackTriageRestore,
  trackTriagePreview,
  trackTriageMessageCopy,
  trackTriageFallbackTab,
} from "@/lib/funnelAnalytics";
import {
  resolveTriagePreset,
  saveDeepLinkContext,
  readDeepLinkContext,
  safeFunnelOrigin,
  clearDeepLinkContext,
} from "@/lib/triagePreset";
import { appendUtmsToUrl, captureUtmsFromUrl, type UtmPayload } from "@/lib/utmCapture";
import { getSessionId, makeSubmissionId, recordSubmission, type SubmissionReceipt } from "@/lib/funnelSubmission";
import { TriageErrorBoundary } from "@/components/funnel/TriageErrorBoundary";
import { TriageField } from "@/components/funnel/TriageField";
import { CriteriosAceiteCard } from "@/components/funnel/CriteriosAceiteCard";
import { ColetaGateCard, type ColetaGateState } from "@/components/funnel/ColetaGateCard";
import { categoriaPorEquipamento } from "@/lib/operacaoCategorias";
import { TechnicalQuoteSummary } from "@/components/commercial/TechnicalQuoteSummary";
import { serializeTechnicalQuote } from "@/components/commercial/technicalQuotePresentation";
import { projectFunnelModality } from "@/components/commercial/funnelModalityPresentation";
import { estimateTriageBudget, isOwnOperationPolicySeat } from "@/lib/technicalBudgetTriage";
import { requiresManualScopeAssessment } from "@/lib/funnel/entryExtraction";
import { projectTechnicalQuote } from "@/lib/commercialQuotePresentation";
import type { ConversationalEntry as QuoteEntry } from "@/lib/funnel/entryContract";
import catalog from "@/features/service-catalog/data/services-catalog.json";
import type { TechnicalBudgetInput } from "@/lib/technicalBudget";
import { CommercialBudgetFacts, materialAnswersKey, materialNotesKey, modalityAcknowledgementKey, retainBudgetFacts, scopeReportForReview } from "./commercial/CommercialBudgetFacts";
import { parseExplicitLocality } from "@/lib/geoContext";
import { technicalOrientation } from "@/lib/funnel/entryReplies";

import {
  EQUIPMENTS,
  EMPTY_ANSWERS,
  CUSTOMER_TYPE_OPTIONS,
  RECURRING_NOTICE,
  URGENCY_OPTIONS,
  getTriageWhatsappNumber,
  STORAGE_KEY,
  getEquipment,
  type CustomerType,
  type EquipmentId,
  type TriageAnswers,
} from "@/lib/funnel/triageConfig";
import {
  buildTriageSummary,
  buildWhatsAppMessage,
  clearPersisted,
  determineServiceRoute,
  getBusinessContextFields,
  getBusinessModalityFields,
  getBusinessNeedFields,
  getDetailsFields,
  getIdentityFields,
  getPricingRules,
  getStepName,
  getSteps,
  getSymptomLabel,
  getTermsForAnswers,
  isBusiness,
  isRecurring,
  loadPersisted,
  makeTriageId,
  persist,
  resetBusinessDependents,
  resetForCustomerType,
  resetForEquipment,
  resetForSymptom,
  removeUnneededAddress,
  validateStep,
} from "@/lib/funnel/triageMachine";
import { setErrorContext } from "@/lib/errorReporter";
import { buildWhatsAppLink, scrollToFunnelStep } from "@/lib/funnel/ai-funnel-bridge.js";
import {
  applyChatExtraction, applyEntryLocation, catalogSymptom, CHAT_LOCATION, clearChatResult, consumeChatIntent,
  type Suggestions, type SuggestionOrigins,
  firstMissingStep,
} from "@/lib/funnel/chatBridge";


const WA_HOSTS = ["wa.me", "api.whatsapp.com"];
// O catálogo usa somente estes sete ícones. Importar `* as Icons` fazia o
// bundle inicial incluir todo o Lucide, elevando o custo de parse/execução.
const EQUIPMENT_ICONS: Record<string, LucideIcon> = {
  Laptop,
  Tv,
  Smartphone,
  TabletSmartphone,
  Speaker,
  Gamepad2,
  HelpCircle,
  Network,
};
const REDUCED_MOTION =
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

function isWhatsAppHref(href: string | null): boolean {
  if (!href) return false;
  try {
    const u = new URL(href, window.location.origin);
    return WA_HOSTS.includes(u.hostname) && u.protocol === "https:";
  } catch {
    return false;
  }
}

function appendUtms(url: URL, originPath?: string, utms: UtmPayload = {}) {
  for (const [key, value] of Object.entries(utms)) if (value) url.searchParams.set(key, value);
  if (!url.searchParams.has("utm_source")) url.searchParams.set("utm_source", "site");
  if (!url.searchParams.has("utm_medium")) url.searchParams.set("utm_medium", "cta_interno");
  // Preserve acquisition tags without forwarding arbitrary query parameters
  // or free text injected into legacy campaign storage.
  for (const [key, value] of [...url.searchParams.entries()]) {
    if (key === "text") continue; // explicit reviewed message
    if (key === "gclid" && /^[a-zA-Z0-9_-]{1,200}$/.test(value)) continue;
    if (["utm_source","utm_medium","utm_campaign","utm_term","utm_content"].includes(key) &&
        /^[a-zA-Z0-9_-]{1,80}$/.test(value) && !/\d{6,}/.test(value)) continue;
    url.searchParams.delete(key);
  }
  if (!url.searchParams.has("utm_medium") || url.searchParams.get("utm_medium") === "organic") {
    url.searchParams.set("utm_medium", "funnel");
  }
  if (!url.searchParams.has("utm_campaign")) {
    const path = originPath?.replace(/^\/+|\/+$/g, "") || "funnel";
    url.searchParams.set("utm_campaign", path.replace(/\//g, "_").slice(0, 80));
  }
}

/** Bip curtíssimo, apenas após tentativa explícita de avançar com erro. */
function playErrorBeep() {
  if (REDUCED_MOTION) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 320;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    /* respeita bloqueios do navegador */
  }
}

/**
 * Primeira etapa ainda incompleta para um conjunto de respostas.
 * Usada na restauração (reload/deep link) para não jogar o usuário de volta
 * à etapa 1 quando serviço, sintoma e localidade já estavam preenchidos.
 */
function primeiraEtapaIncompleta(a: TriageAnswers): number {
  return firstMissingStep(a);
}

/**
 * Route presets are starting context, not answers supplied by the visitor.
 * Unknown/restored values remain protected; only explicit route provenance is excluded.
 */
function hasVisitorProvidedAnswers(
  answers: TriageAnswers,
  provenance: SuggestionOrigins,
): boolean {
  const values: Array<[string, unknown]> = [
    ["customerType", answers.customerType],
    ["equipment", answers.equipment],
    ["symptom", answers.symptom],
    ["urgency", answers.urgency],
    ...Object.entries(answers.fields).map(([key, value]): [string, string] => [`fields.${key}`, value]),
    ...Object.entries(answers.business).map(([key, value]): [string, string] => [`business.${key}`, value]),
  ];
  const hasVisitorField = values.some(([key, value]) =>
    typeof value === "string" &&
    value.trim().length > 0 &&
    provenance[key]?.source !== "route",
  );
  return (
    hasVisitorField ||
    Boolean(answers.finalNotes.trim()) ||
    Object.values(answers.termsAccepted).some(Boolean)
  );
}

export const WhatsAppFunnel = () => {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  // Private, in-memory idempotency only: reopening the same handoff is not a new review.
  const lastHandoff = useRef<string | undefined>(undefined);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<TriageAnswers>(EMPTY_ANSWERS);
  const [originLocation, setOriginLocation] = useState("cta");
  const [presetMessage, setPresetMessage] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<string | null>(null);
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);
  const [pulse, setPulse] = useState(false);
  const [fallback, setFallback] = useState<{ message: string; url: string; receipt: SubmissionReceipt["status"]; path: string; key: string } | null>(null);
  const lastManualHandoff = useRef(0);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [previewCopied, setPreviewCopied] = useState(false);

  const submittingRef = useRef(false);
  const openingReviewedRef = useRef(false);
  const submissionEpoch = useRef(0);
  const [submitting, setSubmitting] = useState(false);
  const [revision, setRevision] = useState(0);
  const [reviewedRevision, setReviewedRevision] = useState<string | null>(null);
  const reviewedKeyRef = useRef<string | null>(null);
  const invalidateReview = useCallback(() => {
    reviewedKeyRef.current = null;
    setReviewedRevision(null);
    setRevision(v => v + 1);
    submissionEpoch.current++;
  }, []);
  useEffect(() => () => { submissionEpoch.current++; }, []);
  const entryUrlRef = useRef<string | undefined>(undefined);
  const entryPathRef = useRef<string | undefined>(undefined);
  const entryUtmsRef = useRef<UtmPayload>({});
  // Exact reviewed snapshot, private and in-memory. An unchanged reopening
  // keeps the same ID/message; an edit requires a new explicit review.
  const reviewedAttempt = useRef<{ key: string; id: string | undefined; triageId: string; message: string; handoffTracked?: boolean } | undefined>(undefined);
  const isTransitioning = useRef(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fieldRefs = useRef<Map<string, HTMLElement | null>>(new Map());
  const openerRef = useRef<HTMLElement | null>(null);
  const sessionId = useMemo(() => getSessionId(), []);

  // Espelho síncrono das respostas: o deep link abre o modal no mesmo tick da
  // restauração, antes de qualquer re-render, e precisa da versão mais nova.
  const answersRef = useRef<TriageAnswers>(EMPTY_ANSWERS);
  // Only known, untouched suggestions may be replaced by a later chat.
  // Restored/edited answers are conservatively treated as explicit.
  const suggestedRef = useRef<Suggestions>({});
  const provenanceRef = useRef<SuggestionOrigins>({});
  const chatSessionRef = useRef(false);
  const entryOriginRef = useRef<string | null>(null);
  const chatDescriptionRef = useRef("");
  const commercialEntryRef = useRef<QuoteEntry | undefined>(undefined);
  const [confirmedBudgetFacts, setConfirmedBudgetFacts] = useState<Omit<TechnicalBudgetInput, "evidenceConflict">>({});
  const modalityAcknowledgedRef = useRef<string | null>(null);
  const currentModalityKeyRef = useRef("");

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // Restaura estado persistido (com versionamento — descarta versões antigas).
  // Além das respostas, devolve o usuário à primeira etapa ainda incompleta:
  // reabrir sempre na etapa 1 fazia parecer que serviço, sintoma e localidade
  // tinham sido perdidos no reload.
  useEffect(() => {
    const restored = loadPersisted(STORAGE_KEY);
    if (!restored) return;
    answersRef.current = restored;
    setAnswers(restored);
    setStep(primeiraEtapaIncompleta(restored));
  }, []);

  const clearTimers = useCallback(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    if (pulseTimer.current) clearTimeout(pulseTimer.current);
    advanceTimer.current = null;
    pulseTimer.current = null;
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const commit = useCallback((next: TriageAnswers) => {
    const previous = answersRef.current;
    next = removeUnneededAddress(next);
    if (JSON.stringify(next) !== JSON.stringify(previous)) {
      invalidateReview();
      if (materialAnswersKey(previous) !== materialAnswersKey(next)) {
        modalityAcknowledgedRef.current = null;
        next = { ...next, termsAccepted: {} };
        setCriteriosOk(false);
        setConfirmedBudgetFacts(facts => retainBudgetFacts(facts, previous, next));
      }
      // The entry has already been reconciled into answers/provenance. Once
      // a visitor edits technical fields, an older dossier cannot override it.
      if (next.customerType !== previous.customerType || next.equipment !== previous.equipment ||
          next.symptom !== previous.symptom || JSON.stringify(next.fields) !== JSON.stringify(previous.fields) ||
          JSON.stringify(next.business) !== JSON.stringify(previous.business) || next.urgency !== previous.urgency) {
        commercialEntryRef.current = undefined;
        // Dependent facts are invalidated above; unrelated confirmations survive.
      }
    }
    for (const key of Object.keys(suggestedRef.current)) {
      const [kind, id] = key.split(".");
      const v = kind === "fields" ? next.fields[id] : kind === "business" ? next.business[id] : next[kind as "equipment" | "symptom" | "customerType" | "urgency"];
      const old = kind === "fields" ? previous.fields[id] : kind === "business" ? previous.business[id] : previous[kind as "equipment" | "symptom" | "customerType" | "urgency"];
      if (v !== old) {
        delete suggestedRef.current[key];
        delete provenanceRef.current[key];
      }
    }
    if (previous.equipment !== next.equipment || previous.symptom !== next.symptom ||
        previous.customerType !== next.customerType || previous.fields.bairro !== next.fields.bairro ||
        previous.fields["private-address"] !== next.fields["private-address"] ||
        materialNotesKey(previous.finalNotes) !== materialNotesKey(next.finalNotes) || determineServiceRoute(previous) !== determineServiceRoute(next)) {
      next = { ...next, termsAccepted: {} };
      setCriteriosOk(false);
      setColeta({ prerequisitos: [], status: "", ok: false });
    }
    answersRef.current = next;
    setAnswers(next);
    persist(STORAGE_KEY, next);
    return next;
  }, [invalidateReview]);

  // ---------- derivations ----------
  const equipment = getEquipment(answers.equipment);
  const rules = useMemo(() => getPricingRules(answers), [answers]);
  // Keep canonical term IDs and safety gates, but do not transform commercial
  // references into minimum charges, an approved quote or execution consent.
  const terms = useMemo(() => getTermsForAnswers(answers).map(term => ({
    ...term,
    text: ({
      "ciencia-geral": "Estou ciente de que esta triagem serve para solicitar atendimento. Modalidade, referências e disponibilidade serão confirmadas antes da execução.",
      "coleta-min": "Estou ciente de que o diagnóstico, escopo do reparo, peças e logística precisam ser confirmados; esta leitura não autoriza o serviço.",
      "coleta-cancel": "Estou ciente de que as condições de diagnóstico e eventual cancelamento serão esclarecidas antes de contratar.",
      "coleta-prazo": "Estou ciente de que prazos de avaliação, coleta e entrega dependem de confirmação.",
      "visita-valor": "Estou ciente de que horário, escopo, deslocamento e peças precisam ser definidos antes da visita.",
      "orientacao-valor": "Estou ciente de que esta etapa é de entendimento da necessidade e que o orçamento será definido após avaliação.",
      "remoto-valor": "Estou ciente de que o equipamento deve estar ligado, com o sistema iniciado e conexão estável. Duração, escopo e valor da sessão autorizada serão confirmados antes da execução.",
    } as Record<string, string>)[term.id] ?? term.text,
  })), [answers]);
  // Preserve acceptances and collection requirements; preview and final
  // submission use the same message including public CTA and logistics.
  const [criteriosOk, setCriteriosOk] = useState(false);
  const [coleta, setColeta] = useState<ColetaGateState>({ prerequisitos: [], status: "", ok: false });
  const recognizedLocality = parseExplicitLocality(answers.fields.bairro || "").locality;
  const knownLocality = confirmedBudgetFacts.coverage === "own-operation" ||
    (confirmedBudgetFacts.coverage !== "partner" && isOwnOperationPolicySeat(recognizedLocality));
  const reportedScope = scopeReportForReview(answers, chatDescriptionRef.current);
  const manualScope = requiresManualScopeAssessment(reportedScope);
  const requiresLocalCollection = rules.route === "coleta" && knownLocality;
  const routeSlug = entryPathRef.current?.match(/^\/servicos\/([a-z0-9-]+)\/?$/)?.[1];
  const quote = useMemo(() => {
    const result = estimateTriageBudget({
      answers,
      provenance: provenanceRef.current,
      entry: commercialEntryRef.current,
      confirmed: confirmedBudgetFacts,
      requireQuantityConfirmation: true,
      reportedScope,
      context: { serviceId: routeSlug },
      preset: resolveTriagePreset(entryPathRef.current || "/unknown"),
    });
    const view = projectTechnicalQuote(result, String(revision));
    const serviceName = result.kind === "assembly" && confirmedBudgetFacts.assemblyType
      ? confirmedBudgetFacts.assemblyType === "gamer" ? "Montagem completa de PC gamer" : "Montagem completa convencional"
      : catalog.services.find(service => service.path === `/servicos/${view.service}`)?.name;
    const modality = projectFunnelModality(answers, result, knownLocality);
    const logistics = requiresLocalCollection && coleta.faixa
      ? [`Faixa de coleta informada: ${coleta.faixa.nome}. Janelas: ${coleta.faixa.janelas}; disponibilidade e retirada a confirmar.`]
      : rules.route === "coleta" ? ["Coleta e entrega dependem da confirmação de cobertura e logística; nenhuma retirada agendada."] : [];
    return {
      ...view,
      service: (manualScope ? "Avaliação humana — escopo a esclarecer" : serviceName) ?? (view.service === "cabeamento-rede" ? "Cabeamento de rede" : null)
        ?? (isBusiness(answers) ? "Atendimento empresarial — escopo a confirmar" : getSymptomLabel(answers) || null),
      ...modality,
      complexity: result.complexity === "simple" ? "Simples" : result.complexity === "complex" ? "Complexa" : null,
      // Terms-stage logistics may refine the final review, not the modality already presented.
      modalityConditions: [...new Set([...view.conditions, ...terms.map(term => term.text)])],
      conditions: [...new Set([...view.conditions, ...logistics, ...terms.map(term => term.text),
        confirmedBudgetFacts.quantity === undefined ? "Quantidade de equipamentos a confirmar." : `Quantidade informada: ${confirmedBudgetFacts.quantity}.`,
        ...(manualScope ? ["O relato pode envolver necessidades distintas ou risco técnico. Modalidade e escopo de cada necessidade serão avaliados; nenhum reparo foi contratado."] : []),
        "As referências não são aditivas nem autorizam execução."])],
    };
  }, [answers, revision, requiresLocalCollection, knownLocality, coleta.faixa, terms, routeSlug, confirmedBudgetFacts, rules.route, reportedScope, manualScope]);
  const assemblyContext = answers.symptom === "montagem-de-pc";
  const selectAssemblyScope = (value: string) => {
    invalidateReview();
    modalityAcknowledgedRef.current = null;
    setConfirmedBudgetFacts(previous => ({ ...previous,
      serviceId: value === "gamer" ? "pc-gamer" : value === "conventional" ? "montagem-de-pc" : undefined,
      assemblyType: value === "gamer" || value === "conventional" ? value : undefined,
      compatibleScopeConfirmed: undefined,
    }));
    const updated = { ...answersRef.current, termsAccepted: {} };
    answersRef.current = updated;
    setAnswers(updated);
    persist(STORAGE_KEY, updated);
    setCriteriosOk(false);
  };
  const changeBudgetFacts = (next: Omit<TechnicalBudgetInput, "evidenceConflict">) => {
    if (JSON.stringify(next) === JSON.stringify(confirmedBudgetFacts)) return;
    modalityAcknowledgedRef.current = null;
    invalidateReview();
    setConfirmedBudgetFacts(next);
    const updated = { ...answersRef.current, termsAccepted: {} };
    answersRef.current = updated;
    setAnswers(updated);
    persist(STORAGE_KEY, updated);
    setCriteriosOk(false);
  };
  const modalityKey = modalityAcknowledgementKey(answers, confirmedBudgetFacts, quote);
  currentModalityKeyRef.current = modalityKey;
  useEffect(() => {
    const steps = getSteps(answers);
    const stage = steps[step];
    if ((stage === "terms" || stage === "review") && modalityAcknowledgedRef.current !== modalityKey) {
      setStep(steps.findIndex(name => name === "modality" || name === "business-modality"));
    }
  }, [answers, step, modalityKey]);
  const commercialSummary = useMemo(() => serializeTechnicalQuote(quote), [quote]);
  const reviewKey = JSON.stringify({ answers, coleta, criteriosOk, presetMessage, originLocation,
    path: entryPathRef.current, url: entryUrlRef.current, utms: entryUtmsRef.current, confirmedBudgetFacts, commercialSummary });
  const reviewCurrent = reviewedRevision === quote.revision && reviewedKeyRef.current === reviewKey;
  const confirmReview = (value: string | null) => {
    if (value === quote.revision) {
      reviewedKeyRef.current = reviewKey;
      setReviewedRevision(value);
      setInvalidMessage(null);
    } else invalidateReview();
  };
  const changeCriterios = (value: boolean) => {
    if (value !== criteriosOk) invalidateReview();
    setCriteriosOk(value);
  };
  const changeColeta = (value: ColetaGateState) => {
    if (JSON.stringify(value) !== JSON.stringify(coleta)) invalidateReview();
    setColeta(value);
  };
  const composeMessage = useCallback((triageId: string) => {
    const origin = entryUrlRef.current;
    const base = buildWhatsAppMessage(answers, triageId, origin, commercialSummary, quote.modality ?? "A confirmar");
    const logistics = requiresLocalCollection && coleta.faixa ? [
      "", `*Coleta:* faixa informada — ${coleta.faixa.nome}, logística a confirmar`,
      `*Janelas:* ${coleta.faixa.janelas} · retirada após confirmação`,
      `*Status informado na triagem:* ${coleta.status} (não confirma ordem de serviço)`,
      `*Pré-requisitos confirmados:* ${coleta.prerequisitos.length} itens aceitos na triagem`,
    ].join("\n") : "";
    return [presetMessage, base + logistics].filter(Boolean).join("\n\n---\n");
  }, [answers, coleta, requiresLocalCollection, presetMessage, commercialSummary, quote.modality]);
  const previewMessage = useMemo(() => composeMessage("—"), [composeMessage]);

  const resumeTermsReadyRef = useRef(false);
  resumeTermsReadyRef.current = (!categoriaPorEquipamento(answers.equipment) || criteriosOk) && (!requiresLocalCollection || coleta.ok);
  const canAdvance = useMemo(() => validateStep(step, answers).ok, [step, answers]);
  const steps = useMemo(() => getSteps(answers), [answers]);
  const totalSteps = steps.length;
  const business = isBusiness(answers);
  const recognizedSymptom = equipment?.symptomField.options?.find(
    (option) => option.value === answers.symptom,
  )?.label;
  const conversationOrientation = technicalOrientation(
    answers.equipment,
    answers.symptom,
    answers.fields.liga,
  );

  // Mantém o contexto de analytics/erros alinhado ao ramo (inclui estado restaurado).
  useEffect(() => {
    const ct = answers.customerType ?? "unknown";
    setFunnelBranchContext({ customer_type: ct });
    setErrorContext({ funnel_customer_type: ct });
  }, [answers.customerType]);


  // ---------- navigation ----------
  const goTo = useCallback((s: number) => {
    invalidateReview();
    setStep(Math.max(0, Math.min(s, totalSteps - 1)));
    setInvalidField(null);
  }, [totalSteps, invalidateReview]);

  const doPulse = useCallback(() => {
    setPulse(true);
    pulseTimer.current = setTimeout(() => setPulse(false), 500);
  }, []);

  const advance = useCallback(() => {
    if (isTransitioning.current) return;
    isTransitioning.current = true;
    doPulse();
    const delay = REDUCED_MOTION ? 0 : 420;
    advanceTimer.current = setTimeout(() => {
      advanceTimer.current = null;
      setStep((s) => {
        const current = answersRef.current;
        const currentSteps = getSteps(current);
        let target = Math.min(s + 1, currentSteps.length - 1);
        if (chatSessionRef.current) {
          while (target < currentSteps.length - 1 && currentSteps[target] !== "terms" && currentSteps[target] !== "modality" && currentSteps[target] !== "business-modality" && validateStep(target, current).ok) target++;
        }
        return target;
      });
      setInvalidField(null);
      setInvalidMessage(null);
      isTransitioning.current = false;
    }, delay);

  }, [doPulse]);

  const focusFirstIncomplete = useCallback((s: number, a: TriageAnswers) => {
    const v = validateStep(s, a);
    if (v.ok) {
      setInvalidField(null);
      setInvalidMessage(null);
      return;
    }
    setInvalidMessage(v.reason ?? "Complete os campos obrigatórios para continuar.");
    if (!v.firstIncomplete) return;
    setInvalidField(v.firstIncomplete);
    const el = fieldRefs.current.get(v.firstIncomplete);
    if (el) {
      el.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "center" });
      const focusable = el.querySelector<HTMLElement>("button,input,textarea,[tabindex]");
      focusable?.focus();
    }
  }, []);

  // Guardas da etapa de termos que o validateStep não enxerga (estado local):
  // ciência dos critérios da categoria e gate de coleta. Sem isso o botão
  // "Continuar" avançava mesmo com os aceites obrigatórios pendentes.
  const termsGuardMessage = useMemo(() => {
    if (getStepName(step, answers) !== "terms") return null;
    if (categoriaPorEquipamento(answers.equipment) && !criteriosOk) {
      return "Confirme a ciência dos critérios de aceite da categoria para continuar.";
    }
    if (requiresLocalCollection && !coleta.ok) {
      return "Complete as informações de coleta (faixa de distância, pré-requisitos e status).";
    }
    return null;
  }, [step, answers, criteriosOk, coleta.ok, requiresLocalCollection]);

  const handleNext = useCallback(() => {
    // Um toque durante o autoavanço não pode cancelar o timer que libera a etapa.
    if (isTransitioning.current) return;
    clearTimers();
    const v = validateStep(step, answers);
    if (!v.ok) {
      playErrorBeep();
      focusFirstIncomplete(step, answers);
      return;
    }
    if (termsGuardMessage) {
      playErrorBeep();
      setInvalidMessage(termsGuardMessage);
      return;
    }
    setInvalidMessage(null);
    const currentStep = getStepName(step, answers);
    if (currentStep === "modality" || currentStep === "business-modality") {
      modalityAcknowledgedRef.current = currentModalityKeyRef.current;
    }
    if (currentStep === "terms" && modalityAcknowledgedRef.current !== currentModalityKeyRef.current) {
      setStep(getSteps(answers).findIndex(name => name === "modality" || name === "business-modality"));
      setInvalidMessage("Confira a modalidade atual antes de aceitar as condições.");
      return;
    }
    const fields = currentStep === "identity" ? getIdentityFields(answers)
      : currentStep === "details" ? getDetailsFields(answers)
      : currentStep === "business-need" ? getBusinessNeedFields(answers)
      : currentStep === "business-context" ? getBusinessContextFields(answers)
      : currentStep === "business-modality" ? getBusinessModalityFields(answers) : [];
    for (const field of fields) {
      const key = field.id === "symptom" ? "symptom" : field.id.startsWith("biz-") ? "business." + field.id : "fields." + field.id;
      const value = field.id === "symptom" ? answers.symptom
        : field.id.startsWith("biz-") ? answers.business[field.id] : answers.fields[field.id];
      if (value && (field.options || ["bairro", "equip-nome"].includes(field.id))) {
        provenanceRef.current[key] = { source: "confirmed", confirmed: true };
        delete suggestedRef.current[key];
      }
    }
    if (fields.length && currentStep !== "business-modality") { commercialEntryRef.current = undefined; invalidateReview(); }
    advance();
  }, [step, answers, advance, focusFirstIncomplete, clearTimers, termsGuardMessage, invalidateReview]);

  const back = useCallback(() => {
    clearTimers();
    isTransitioning.current = false;
    goTo(step - 1);
  }, [step, goTo, clearTimers]);

  // Auto-advance depois de uma seleção que completa a etapa.
  const AUTO_ADVANCE_STEPS = ["equipment", "identity", "details", "business-need", "business-context"];
  const maybeAutoAdvance = useCallback(
    (nextAnswers: TriageAnswers) => {
      const name = getStepName(step, nextAnswers);
      if (!AUTO_ADVANCE_STEPS.includes(name)) return;
      if (!validateStep(step, nextAnswers).ok) return;
      // Seleções repetidas mantêm o avanço pendente. Cancelamentos deliberados
      // (Voltar, fechar, trocar ramo) continuam nos seus handlers próprios.
      if (isTransitioning.current) return;
      clearTimers();
      advance();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step, advance, clearTimers],
  );

  /** Aplica uma resposta ao estado, respeitando o roteamento por prefixo. */
  const applyField = useCallback((prev: TriageAnswers, id: string, value: string): TriageAnswers => {
    if (id === "symptom") return resetForSymptom(prev, value);
    if (id.startsWith("biz-")) {
      const next = { ...prev, business: { ...prev.business, [id]: value } };
      // Trocar necessidade/engajamento invalida modalidade incompatível.
      return id === "biz-intent" || id === "biz-engagement" ? resetBusinessDependents(next) : next;
    }
    return { ...prev, fields: { ...prev.fields, [id]: value } };
  }, []);

  /** Estado resultante de uma seleção — determinístico, sem depender do setState. */
  const computeNext = useCallback(
    (id: string, value: string): TriageAnswers => applyField(answers, id, value),
    [answers, applyField],
  );

  // ---------- field updates ----------
  const setField = useCallback(
    (id: string, value: string) => {
      setInvalidField(null);
      setInvalidMessage(null);
      const key = id === "symptom" ? id : id.startsWith("biz-") ? `business.${id}` : `fields.${id}`;
      delete suggestedRef.current[key];
      if (value) provenanceRef.current[key] = { source: "confirmed", confirmed: true };
      else delete provenanceRef.current[key];
      if (value && (id === "tipo" || id === "liga" ||
          (id === "symptom" && answersRef.current.equipment === "cabeamento" && value.trim().length >= 6)) && answersRef.current.equipment) {
        provenanceRef.current.equipment = { source: "confirmed", confirmed: true };
        delete suggestedRef.current.equipment;
      }
      if (value) trackTriageFieldFill(id);
      let next = applyField(answersRef.current, id, value);
      if (id === "bairro" && value !== answersRef.current.fields.bairro) {
        const fields = { ...next.fields };
        delete fields["private-address"];
        next = { ...next, fields };
        setColeta({ prerequisitos: [], status: "", ok: false });
      }
      commit(next);
    },
    [applyField, commit],
  );

  /** Applies an IP-derived locality as an editable suggestion, never as confirmation. */
  const suggestField = useCallback((id: string, value: string) => {
    if (!value.trim()) return;
    const key = id === "symptom" ? id : id.startsWith("biz-") ? `business.${id}` : `fields.${id}`;
    const current = answersRef.current;
    const existing = id === "symptom" ? current.symptom : id.startsWith("biz-")
      ? current.business[id]
      : current.fields[id];
    if (existing?.trim() || current.fields["private-address"]?.trim()) return;

    commit(applyField(current, id, value));
    suggestedRef.current[key] = value;
    provenanceRef.current[key] = { source: "derived", confirmed: false };
  }, [applyField, commit]);

  const setCustomerType = useCallback(
    (value: CustomerType) => {
      setInvalidField(null);
      // Idempotência: duplo clique/tap fantasma no mesmo ramo não pode reemitir
      // `wa_funnel_branch`, descartar respostas nem cancelar o avanço já agendado
      // (clearTimers durante a transição deixava a triagem presa na etapa 0).
      delete suggestedRef.current.customerType;
      provenanceRef.current.customerType = { source: "confirmed", confirmed: true };
      if (answers.customerType === value) {
        if (isTransitioning.current) return;
        clearTimers();
        advance();
        return;
      }
      // A primeira escolha PF também conserva o preset validado da rota.
      const prefilledFirstChoice = !answers.customerType && (chatSessionRef.current ||
        (!!answers.equipment && suggestedRef.current.equipment === answers.equipment));
      let next = prefilledFirstChoice && value === "residential"
        ? { ...answers, customerType: value }
        : { ...resetForCustomerType(answers, value),
            ...(chatSessionRef.current || prefilledFirstChoice ? { finalNotes: answers.finalNotes } : {}) };

      const contextualCabling = originLocation === "servico_redes_cabeamento";
      if (contextualCabling && value === "residential" && !next.equipment) {
        next = { ...next, equipment: "cabeamento" };
      }
      if (contextualCabling && value === "business" && !next.business["biz-intent"]) {
        next = { ...next, business: { ...next.business, "biz-intent": "rede" } };
      }

      const routePreset = resolveTriagePreset(entryPathRef.current || "/unknown");
      if (value === "business" && (routePreset?.businessIntent || routePreset?.businessImpact)) {
        const applied = applyChatExtraction(next, {}, { routePreset });
        next = applied.answers;
        commit(next);
        suggestedRef.current = applied.suggested;
        provenanceRef.current = applied.provenance;
        provenanceRef.current.customerType = { source: "confirmed", confirmed: true };
      } else commit(next);
      setFunnelBranchContext({ customer_type: value });
      setErrorContext({ funnel_customer_type: value });
      trackFunnelBranch({ customerType: value, ctaLocation: originLocation });
      // Troca real de ramo durante uma transição pendente: cancela e reagenda.
      clearTimers();
      isTransitioning.current = false;
      if (prefilledFirstChoice || contextualCabling) setStep(firstMissingStep(next));
      else advance();
    },
    [answers, commit, originLocation, advance, clearTimers],
  );




  const setEquipment = useCallback(
    (id: EquipmentId) => {
      setInvalidField(null);
      delete suggestedRef.current.equipment;
      provenanceRef.current.equipment = { source: "confirmed", confirmed: true };
      let next = resetForEquipment(answers, id);
      if (chatSessionRef.current && next !== answers) {
        const description = chatDescriptionRef.current;
        let notes = answers.finalNotes;
        if (id === "outro" && description.length >= 6) {
          next = resetForSymptom(next, description);
          notes = notes.replace(`Sintoma: ${description}\n`, "");
        } else if (description && !notes.includes(description)) {
          notes = [notes, `Sintoma: ${description}`].filter(Boolean).join("\n");
        }
        next = { ...next, finalNotes: notes };
      }
      commit(next);
      maybeAutoAdvance(next);
    },
    [answers, commit, maybeAutoAdvance, originLocation],
  );

  const setUrgency = useCallback(
    (value: string) => {
      setInvalidField(null);
      delete suggestedRef.current.urgency;
      provenanceRef.current.urgency = { source: "confirmed", confirmed: true };
      const next = { ...answers, urgency: value };
      commit(next);
      maybeAutoAdvance(next);
    },
    [answers, commit, maybeAutoAdvance],
  );

  const setTerm = useCallback(
    (id: string, checked: boolean) => {
      setInvalidField(null);
      const next = { ...answers, termsAccepted: { ...answers.termsAccepted, [id]: checked } };
      commit(next);
    },
    [answers, commit],
  );

  const reset = useCallback(() => {
    clearTimers();
    isTransitioning.current = false;
    chatDescriptionRef.current = "";
    commercialEntryRef.current = undefined;
    setConfirmedBudgetFacts({});
    modalityAcknowledgedRef.current = null;
    suggestedRef.current = {};
    provenanceRef.current = {};
    chatSessionRef.current = false;
    lastHandoff.current = undefined;
    entryOriginRef.current = null;
    entryUrlRef.current = undefined;
    entryPathRef.current = undefined;
    entryUtmsRef.current = {};
    reviewedAttempt.current = undefined;
    submissionEpoch.current++;
    clearChatResult();
    commit(EMPTY_ANSWERS);
    clearPersisted(STORAGE_KEY);
    clearDeepLinkContext();
    setFallback(null);
    setStep(0);
    setInvalidField(null);
  }, [commit, clearTimers]);

  // ---------- auditoria de produção do wa_funnel_open ----------
  // Buffer curto em memória (últimos 20 registros) exposto em
  // `window.__waFunnelOpenLog`, sem PII. Console só com `__funnelDebug = true`.
  const registrarAuditoriaFunnelOpen = (fase: "enfileirado" | "enviado", loc: string, preset: boolean) => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      __waFunnelOpenLog?: Array<{ fase: string; cta_location: string; has_preset: boolean; t: number }>;
      __funnelDebug?: boolean;
    };
    const registro = { fase, cta_location: loc, has_preset: preset, t: Date.now() };
    w.__waFunnelOpenLog = [...(w.__waFunnelOpenLog ?? []), registro].slice(-20);
    if (w.__funnelDebug) {
      // eslint-disable-next-line no-console
      console.debug("[wa_funnel_open]", registro);
    }
  };

  // ---------- open / close ----------
  const openFunnel = useCallback((loc: string, preset?: string) => {
    loc = /^[a-z0-9_-]{1,80}$/.test(loc) ? loc : "cta";
    if (openRef.current) return;
    invalidateReview();
    openerRef.current = (document.activeElement as HTMLElement) ?? null;
    const chat = consumeChatIntent(loc);
    const path = safeFunnelOrigin();
    const newEntryContext =
      !entryOriginRef.current ||
      entryPathRef.current !== path ||
      (!chatSessionRef.current && chat);
    if (newEntryContext) {
      modalityAcknowledgedRef.current = null;
      entryPathRef.current = path;
      entryUtmsRef.current = captureUtmsFromUrl();
      entryUrlRef.current = path ? `${window.location.origin}${path}` : undefined;
    }
    // CTA attribution belongs to this opening, not the first opening on this route.
    // Keep confirmed visitor answers, but refresh the page context and preset
    // supplied by the CTA that was actually selected.
    entryOriginRef.current = loc;
    setOriginLocation(loc);
    setPresetMessage(chat ? null : preset ?? null);
    setFallback(null);
    const signature = chat ? JSON.stringify(chat) : undefined;
    if (chat && signature !== lastHandoff.current) {
      lastHandoff.current = signature;
      commercialEntryRef.current = chat.entrada?.version === 1 ? chat.entrada : undefined;
      modalityAcknowledgedRef.current = null;
      chatSessionRef.current = true;
      const incomingDescription = typeof chat.description === "string" ? chat.description.trim().slice(0, 1200) : "";
      const allowExplicitCorrection = incomingDescription !== chatDescriptionRef.current;
      chatDescriptionRef.current = incomingDescription;
      clearTimers();
      isTransitioning.current = false;
      const applied = applyChatExtraction(answersRef.current, chat, {
        routePreset: resolveTriagePreset(entryPathRef.current || "/unknown"),
        suggested: suggestedRef.current,
        provenance: provenanceRef.current,
        allowExplicitCorrection,
      });
      suggestedRef.current = applied.suggested;
      provenanceRef.current = applied.provenance;
      const integrated = applyEntryLocation(applied.answers, chat, { suggested: applied.suggested, provenance: applied.provenance });
      if (integrated.fields.bairro && integrated.fields.bairro !== applied.answers.fields.bairro) {
        const locationOrigin = chat.entrada?.provenance["locality.city"];
        const origin = locationOrigin?.source === "confirmed" && locationOrigin.confirmed
          ? { source: "confirmed" as const, confirmed: true }
          : { source: locationOrigin?.source === "derived" ? "derived" as const : "explicit" as const, confirmed: false };
        provenanceRef.current["fields.bairro"] = origin;
        if (!origin.confirmed) suggestedRef.current["fields.bairro"] = integrated.fields.bairro;
        else delete suggestedRef.current["fields.bairro"];
      }
      if (integrated.fields["private-address"] && !applied.answers.fields["private-address"]) {
        provenanceRef.current["fields.private-address"] = { source: "explicit", confirmed: false };
      }
      const previous = answersRef.current;
      setConfirmedBudgetFacts(facts => retainBudgetFacts(facts, previous, integrated));
      answersRef.current = integrated;
      setAnswers(integrated);
      persist(STORAGE_KEY, integrated);
      setCriteriosOk(false);
      setColeta({ prerequisitos: [], status: "", ok: false });
      setInvalidField(null);
      setInvalidMessage(null);
      setStep(firstMissingStep(integrated));
      trackTriagePreset({
        equipamento: applied.triagePreset.equipment,
        sintoma: applied.triagePreset.symptom,
        presetSource: applied.triagePreset.source,
      });
    } else {
      const routePreset = resolveTriagePreset(entryPathRef.current || "/unknown");
      const current = answersRef.current;
      if (loc === "servico_redes_cabeamento" && current.customerType === "residential" && !current.equipment) {
        const next = { ...current, equipment: "cabeamento" as const };
        answersRef.current = next;
        setAnswers(next);
        persist(STORAGE_KEY, next);
        setStep(firstMissingStep(next));
      } else if (routePreset?.equipment && current.customerType !== "business" &&
          !current.equipment) {
        // Ordinary CTAs use the same catalog preset as deep links/chat.
        const applied = applyChatExtraction(current, {}, { routePreset });
        suggestedRef.current = applied.suggested;
        provenanceRef.current = applied.provenance;
        answersRef.current = applied.answers;
        setAnswers(applied.answers);
        persist(STORAGE_KEY, applied.answers);
        setStep(primeiraEtapaIncompleta(applied.answers));
        trackTriagePreset({ equipamento: applied.triagePreset.equipment,
          sintoma: applied.triagePreset.symptom, presetSource: applied.triagePreset.source });
      } else {
        const acknowledged = modalityAcknowledgedRef.current !== null && modalityAcknowledgedRef.current === currentModalityKeyRef.current;
        const nextStep = firstMissingStep(current, acknowledged);
        const currentSteps = getSteps(current);
        setStep(currentSteps[nextStep] === "review" && !resumeTermsReadyRef.current ? currentSteps.indexOf("terms") : nextStep);
      }
    }
    openRef.current = true;
    setOpen(true);
    // GeoIP fornece cidade/UF aproximadas, nunca endereço nem confirmação de cobertura.
    // A estimativa entra somente como sugestão derivada não confirmada; edição manual ou relato explícito prevalecem.
    // Acquisition is captured by the existing root; this bridge only consumes sanitized tags.
    // Auditoria de produção: registra ENFILEIRADO → ENVIADO do wa_funnel_open,
    // sem PII (apenas local do CTA, presença de preset e carimbos de tempo).
    registrarAuditoriaFunnelOpen("enfileirado", entryOriginRef.current, !!preset || !!chat);
    trackFunnelOpen(entryOriginRef.current, !!preset || !!chat);
    registrarAuditoriaFunnelOpen("enviado", entryOriginRef.current, !!preset || !!chat);

  }, [clearTimers, invalidateReview]);

  useEffect(() => {
    if (open && originLocation === CHAT_LOCATION) scrollToFunnelStep();
  }, [open, originLocation, step]);

  // Esconde botões flutuantes / rodapé WhatsApp enquanto o modal está aberto.
  useEffect(() => {
    if (open) document.body.setAttribute("data-triage-open", "1");
    else document.body.removeAttribute("data-triage-open");
    return () => document.body.removeAttribute("data-triage-open");
  }, [open]);

  // Global click interception for any WhatsApp anchor.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const a = target?.closest("a") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href");
      if (!isWhatsAppHref(href)) return;
      if (a.dataset.funnelSkip === "1") return;
      e.preventDefault();
      e.stopPropagation();
      let loc = "cta";
      const ctaLoc = a.closest<HTMLElement>("[data-cta-location]")?.dataset.ctaLocation;
      if (ctaLoc) loc = ctaLoc;
      else if (a.closest("header")) loc = "header";
      else if (a.closest("footer")) loc = "footer";
      else if (a.closest("[data-wa-medium]")) loc = (a.closest("[data-wa-medium]") as HTMLElement).dataset.waMedium || "cta";
      else if (a.getAttribute("aria-label")?.toLowerCase().includes("whatsapp")) loc = "float";
      let preset: string | undefined;
      try {
        const u = new URL(href!, window.location.origin);
        preset = a.dataset.waMessage || u.searchParams.get("text") || undefined;
      } catch { /* noop */ }
      trackCTAClick("whatsapp", loc, { engagementOnly: true });
      openFunnel(loc, preset);
    };
    document.addEventListener("click", handler, true);

    const evHandler = (e: Event) => {
      const detail = (e as CustomEvent<{ location?: string; message?: string }>).detail || {};
      const loc = detail.location || "programmatic";
      trackCTAClick("whatsapp", loc, { engagementOnly: true });
      openFunnel(loc, detail.message);
    };
    window.addEventListener("wa-funnel:open", evHandler as EventListener);
    (window as unknown as { __waFunnelBridgeReady?: boolean }).__waFunnelBridgeReady = true;

    // Drena cliques capturados antes da hidratação (buffer do __root).
    const fila = (window as unknown as { __waFunnelQueue?: Array<{ location?: string; message?: string }> }).__waFunnelQueue;
    if (fila && fila.length) {
      const primeiro = fila[0];
      (window as unknown as { __waFunnelQueue: unknown[] }).__waFunnelQueue = [];
      trackCTAClick("whatsapp", primeiro?.location || "float", { engagementOnly: true });
      openFunnel(primeiro?.location || "float", primeiro?.message);
    }


    const originalOpen = window.open.bind(window);
    window.open = ((url?: string | URL, targetName?: string, features?: string) => {
      try {
        if (openingReviewedRef.current) return originalOpen(url, targetName, features);
        const href = typeof url === "string" ? url : url?.toString();
        if (href && isWhatsAppHref(href)) {
          let preset: string | undefined;
          try {
            const u = new URL(href, window.location.origin);
            preset = u.searchParams.get("text") || undefined;
          } catch { /* noop */ }
          const trackedLocation = window.__lastCtaType === "whatsapp" ? window.__lastCtaLocation : undefined;
          openFunnel(trackedLocation || "programmatic", preset);
          return null;
        }
      } catch { /* fall through */ }
      return originalOpen(url, targetName, features);
    }) as typeof window.open;

    return () => {
      document.removeEventListener("click", handler, true);
      window.removeEventListener("wa-funnel:open", evHandler as EventListener);
      (window as unknown as { __waFunnelBridgeReady?: boolean }).__waFunnelBridgeReady = false;
      window.open = originalOpen;
    };
  }, [openFunnel]);

  // Deep link de agendamento (booking link do Google Business Profile):
  // qualquer URL do site com #agendamento (ou #agendar / #triagem) abre a
  // triagem direto, como popup, mesmo vindo de fora. Também funciona ao
  // clicar em âncoras internas com esse hash, sem recarregar a página.
  //
  // Rodada 4J: além de abrir, a triagem já vem pré-selecionada conforme a
  // rota (equipamento/sintoma validados na config — nunca cidade/bairro),
  // o contexto sobrevive a um reload e há fallback em nova aba se o popup
  // não montar (bloqueio de navegador/extension).
  const openScheduling = useCallback(
    (loc: string, opts: { href?: string; restore?: boolean } = {}) => {
      const path = window.location.pathname;
      const preset = resolveTriagePreset(path);
      if (opts.restore) trackTriageRestore({ presetSource: preset?.source, origem: loc });
      else trackAgendamentoDeepLinkClick({ href: opts.href, origem: loc, preset: preset?.source });

      openFunnel(loc);

      saveDeepLinkContext({ path, location: loc, preset });

      // Fallback: se o diálogo não montar (popup bloqueado por extensão,
      // erro de render), abre a triagem em nova aba mantendo o contexto.
      const openedEpoch = submissionEpoch.current;
      const openedPath = entryPathRef.current;
      window.setTimeout(() => {
        if (!openRef.current || openedEpoch !== submissionEpoch.current ||
            document.querySelector('[role="dialog"][data-triage="1"]')) return;
        const url = appendUtmsToUrl(new URL(openedPath || "/atendimento", window.location.origin));
        url.hash = "agendamento";
        let win: Window | null;
      openingReviewedRef.current = true;
      try { win = window.open(url.toString(), "_blank", "noopener,noreferrer"); }
      catch { win = null; }
      finally { openingReviewedRef.current = false; }
        trackTriageFallbackTab({ motivo: win ? "dialog_nao_montou" : "nova_aba_bloqueada", url: url.toString() });
      }, 1200);
    },
    [openFunnel],
  );

  useEffect(() => {
    const HASHES = new Set(["#agendamento", "#agendar", "#triagem"]);
    const openFromHash = () => {
      if (!HASHES.has(window.location.hash.toLowerCase())) return;
      openScheduling("deep_link_agendamento", { href: window.location.hash });
      // Limpa o hash para não reabrir ao voltar/atualizar.
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    };
    const openedFromHash = HASHES.has(window.location.hash.toLowerCase());
    openFromHash();

    // Restauração após reload: mesmo contexto (rota + preset), sem inventar
    // cidade/bairro e sem reabrir em rota diferente da original.
    if (!openedFromHash) {
      const ctx = readDeepLinkContext();
      if (ctx && ctx.path === window.location.pathname) {
        openScheduling(ctx.location || "deep_link_agendamento", { restore: true });
      }
    }

    const anchorHandler = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest("a") as HTMLAnchorElement | null;
      const href = a?.getAttribute("href");
      if (!href) return;
      const hash = href.startsWith("#") ? href.toLowerCase() : "";
      if (!HASHES.has(hash)) return;
      e.preventDefault();
      openScheduling("deep_link_agendamento", { href });
    };
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("click", anchorHandler, true);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("click", anchorHandler, true);
    };
  }, [openScheduling]);


  const stepName = getStepName(step, answers);
  const telemetrySymptom = catalogSymptom(answers);


  useEffect(() => {
    if (!open) return;
    trackFunnelStep(step, answers.equipment, telemetrySymptom, originLocation, stepName);
  }, [open, step, answers.equipment, telemetrySymptom, originLocation, stepName]);

  // Perfil empresarial: dispara ao concluir a etapa de contexto do ramo PJ.
  useEffect(() => {
    if (!open || !business) return;
    if (stepName !== "business-modality") return;
    trackFunnelBusinessProfile({
      intent: answers.business["biz-intent"],
      engagement: answers.business["biz-engagement"],
      deviceRange: answers.business["biz-device-range"],
      impact: answers.business["biz-impact"],
      modalidade: rules.route,
    });
  }, [open, business, stepName, answers.business, rules.route]);


  // Modal open/impression — dispara quando o Dialog transiciona para aberto.
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      trackFunnelModalOpen({ ctaLocation: originLocation, hasPreset: !!presetMessage || originLocation === CHAT_LOCATION });
      trackFunnelModalImpression({ ctaLocation: originLocation });
    }
    wasOpenRef.current = open;
  }, [open, originLocation, presetMessage]);

  // Impressão do botão "Agendar agora": IntersectionObserver com 400ms de dwell.
  const agendarBtnRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const el = agendarBtnRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let timer: number | null = null;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (timer !== null) continue;
          timer = window.setTimeout(() => {
            trackFunnelAgendarImpression({
              ctaLocation: originLocation,
              modalidade: rules.route,
              equipamento: answers.equipment,
            });
            io.disconnect();
          }, 400);
        } else if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      }
    }, { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => {
      if (timer !== null) clearTimeout(timer);
      io.disconnect();
    };
  }, [step, originLocation, rules.route, answers.equipment]);

  const hasAnswers =
    hasVisitorProvidedAnswers(answers, provenanceRef.current) ||
    Boolean(chatDescriptionRef.current.trim()) ||
    Object.keys(confirmedBudgetFacts).length > 0 ||
    criteriosOk ||
    coleta.ok ||
    coleta.prerequisitos.length > 0;
  const handleOpenChange = (v: boolean) => {
    if (!v) {
      if (hasAnswers && !fallback) {
        const ok = window.confirm("Fechar a triagem? Suas respostas ficam disponíveis nesta página.");
        if (!ok) return;
      }
      invalidateReview();
      trackFunnelClose(step, answers.equipment);
      clearTimers();
      isTransitioning.current = false;
      openerRef.current?.focus?.();
    }
    openRef.current = v;
    setOpen(v);
  };

  // ---------- submit ----------
  const submit = useCallback(async () => {
    if (submittingRef.current || !openRef.current) return;
    if (modalityAcknowledgedRef.current !== currentModalityKeyRef.current) {
      setStep(getSteps(answers).findIndex(name => name === "modality" || name === "business-modality"));
      setInvalidMessage("Confira a modalidade atual antes de enviar.");
      return;
    }
    if (!reviewCurrent || reviewedKeyRef.current !== reviewKey) {
      setInvalidMessage("Confira os dados e confirme a revisão antes de abrir o WhatsApp.");
      document.querySelector<HTMLInputElement>("[data-quote-review] input")?.focus();
      return;
    }
    if (!getTriageWhatsappNumber()) {
      setInvalidMessage("Canal de atendimento temporariamente indisponível.");
      return;
    }
    // Emitido antes da validação: reflete a *intenção* de agendar do usuário,
    // independentemente de a triagem estar completa. Assim conseguimos medir
    // desistência entre "clicou em Agendar agora" e "efetivamente abriu o WhatsApp".
    trackFunnelAgendarClick({
      equipamento: answers.equipment,
      sintoma: catalogSymptom(answers),
      modalidade: rules.route,
      ctaLocation: originLocation,
    });
    for (let s = 0; s < getSteps(answers).length; s++) {
      const v = validateStep(s, answers);
      if (!v.ok) {
        trackFunnelBlocked(`submit_invalid_step_${s}`, answers.equipment);
        setStep(s);
        setTimeout(() => focusFirstIncomplete(s, answers), 60);
        return;
      }
    }
    if ((categoriaPorEquipamento(answers.equipment) && !criteriosOk) || (requiresLocalCollection && !coleta.ok)) {
      setStep(getSteps(answers).indexOf("terms"));
      setInvalidMessage("Confirme as condições e informações de atendimento antes de continuar.");
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    const epoch = ++submissionEpoch.current;
    const submissionPath = window.location.pathname;
    try {
      const key = reviewKey;
      const newAttempt = reviewedAttempt.current?.key !== key;
      if (newAttempt) {
        const triageId = makeTriageId();
        reviewedAttempt.current = { key, id: makeSubmissionId(), triageId, message: composeMessage(triageId) };
      }
      const attempt = reviewedAttempt.current!;
      const { triageId, message: finalMessage } = attempt;
      if (newAttempt) trackFunnelQualification({
        nome: answers.fields.nome,
        bairro: undefined,
        urgencia: answers.urgency,
        sintoma: catalogSymptom(answers),
        categoria: answers.equipment,
        modalidade: rules.route,
        triageId,
        originUrl: entryPathRef.current,
      });

      let receipt: SubmissionReceipt = { status: "unconfirmed" };
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        const recording = recordSubmission({
          submissionId: attempt.id,
          sessionId,
          equipamento: equipment?.label,
          marca: answers.fields.marca || undefined,
          sintoma: business ? answers.business["biz-intent"] : answers.symptom || undefined,
          requiresColeta: requiresLocalCollection,
          minimumAccepted: true,
          ctaLocation: originLocation,
          waMessage: finalMessage,
          reviewedLocality: answers.fields.bairro,
          originPath: entryPathRef.current,
          utms: entryUtmsRef.current,
        });
        receipt = await Promise.race([recording, new Promise<SubmissionReceipt>(resolve => {
          timeout = setTimeout(() => resolve({ status: "unconfirmed" }), 1200);
        })]) ?? { status: "unconfirmed" };
      } catch {
        // The reviewed WhatsApp message remains available without a CRM receipt.
      } finally {
        clearTimeout(timeout);
      }

      // Closing/navigating/editing during the bounded CRM wait invalidates
      // this reviewed snapshot. Never open an older WhatsApp message.
      if (epoch !== submissionEpoch.current || reviewedKeyRef.current !== key || !openRef.current || window.location.pathname !== submissionPath) return;
      const url = buildWhatsAppLink({ message: finalMessage, reviewConfirmed: true }, getTriageWhatsappNumber());
      if (receipt.status !== "persisted") trackFunnelBlocked("insert_unconfirmed", answers.equipment);
      appendUtms(url, entryPathRef.current, entryUtmsRef.current);

      trackFunnelSubmit({
        ctaLocation: originLocation,
        equipamento: answers.equipment,
        sintoma: catalogSymptom(answers),
        requiresColeta: requiresLocalCollection,
        mediaCount: 0,
        minimumAccepted: true,
      });
      trackCTAClick("whatsapp", `funnel_${originLocation}`, { engagementOnly: true });
      // Contexto reduzido pós-triagem, lido pela página /obrigado.
      // Sem PII: apenas modalidade, rótulo do equipamento, triageId e origem.
      try {
        const ctx = {
          modality: rules.route,
          equipmentLabel: equipment?.label ?? "",
          equipmentId: answers.equipment ?? "",
          triageId,
          persistence: receipt.status,
          ctaLocation: originLocation,
          savedAt: Date.now(),
        };
        sessionStorage.setItem("wa-funnel:last-triage", JSON.stringify(ctx));
      } catch { /* storage indisponível: segue silenciosamente */ }

      let win: Window | null;
      openingReviewedRef.current = true;
      try { win = window.open(url.toString(), "_blank", "noopener,noreferrer"); }
      catch { win = null; }
      finally { openingReviewedRef.current = false; }
      // The visitor explicitly confirmed the reviewed handoff. Do not infer
      // whether the destination opened from WindowProxy: noopener/noreferrer
      // intentionally makes window.open() return null in supported browsers.
      if (!attempt.handoffTracked) {
        attempt.handoffTracked = true;
        try { trackWaClick(`funnel_${originLocation}`, { equipamento: answers.equipment || undefined, modalidade: rules.route }); } catch { /* optional telemetry */ }
      }
      if (!win) {
        // A abertura não pode ser confirmada (bloqueio ou noopener): preserve a triagem e ofereça recuperação manual.
        invalidateReview();
        lastManualHandoff.current = 0;
        setFallback({ message: finalMessage, url: url.toString(), receipt: receipt.status, path: submissionPath, key });
      } else {
        clearPersisted(STORAGE_KEY);
        clearChatResult();
        answersRef.current = EMPTY_ANSWERS;
        setAnswers(EMPTY_ANSWERS);
        chatDescriptionRef.current = "";
        commercialEntryRef.current = undefined;
        setConfirmedBudgetFacts({});
        modalityAcknowledgedRef.current = null;
        suggestedRef.current = {};
        provenanceRef.current = {};
        entryOriginRef.current = null;
        entryUrlRef.current = undefined;
        entryPathRef.current = undefined;
        entryUtmsRef.current = {};
        reviewedAttempt.current = undefined;
        invalidateReview();
        chatSessionRef.current = false;
        lastHandoff.current = undefined;
        setStep(0);
        clearDeepLinkContext();
        trackTriagePreview("confirm", { equipamento: answers.equipment || undefined });
        openRef.current = false;
        setOpen(false);
        // Navega para /obrigado usando o mesmo mecanismo do InstantNavigation.
        try {
          if (window.location.pathname !== "/obrigado") {
            window.history.pushState({}, "", "/obrigado");
            window.dispatchEvent(new PopStateEvent("popstate"));
            window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
          }
        } catch { /* fallback silencioso */ }
      }
    } finally {
      setTimeout(() => { submittingRef.current = false; setSubmitting(false); }, 300);
    }
  }, [answers, equipment, rules, originLocation, sessionId, focusFirstIncomplete, criteriosOk, coleta, composeMessage, business, reviewCurrent, reviewKey, requiresLocalCollection, invalidateReview]);

  const copyMessage = useCallback(async () => {
    if (!fallback) return;
    try {
      await navigator.clipboard.writeText(fallback.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* noop */ }
  }, [fallback]);

  // Cópia da mensagem pronta ANTES de abrir o WhatsApp (etapa de revisão).
  // Fail-closed: se o clipboard estiver bloqueado, o evento registra "blocked"
  // e a prévia é aberta para cópia manual — nenhum estado do funil é perdido.
  const copyPreviewMessage = useCallback(async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(previewMessage);
      ok = true;
      setPreviewCopied(true);
      setTimeout(() => setPreviewCopied(false), 2000);
    } catch {
      setShowPreview(true);
    }
    trackTriageMessageCopy({
      ctaLocation: originLocation,
      equipamento: answers.equipment || undefined,
      sintoma: telemetrySymptom,
      ok,
    });
  }, [previewMessage, originLocation, answers.equipment, telemetrySymptom]);


  // ---------- render helpers ----------
  const registerRef = (id: string) => (el: HTMLDivElement | null) => {
    fieldRefs.current.set(id, el);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        data-triage="1"
        onEscapeKeyDown={(event) => {
          if (event.target instanceof HTMLElement && event.target.closest("[data-localidade-search]")) {
            event.preventDefault();
          }
        }}
        className="z-[120] w-[calc(100vw-1.5rem)] max-w-[600px] max-h-[92dvh] gap-0 overflow-hidden p-0 sm:w-full"
      >
        {/* Cabeçalho fixo compacto */}
        <DialogHeader className="space-y-1 border-b border-border bg-card/60 px-4 py-3 sm:px-5">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
            Triagem antes do atendimento
          </DialogTitle>
          <DialogDescription className="text-xs">
            O WhatsApp humano abre <strong>somente após a triagem</strong>. Etapa {step + 1} de {totalSteps}.
          </DialogDescription>
          <div
            className={`mt-1.5 flex gap-1 transition-transform ${pulse && !REDUCED_MOTION ? "scale-y-150" : ""}`}
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={step + 1}
            aria-label={`Etapa ${step + 1} de ${totalSteps}`}
          >
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary origin-left"
                  style={{
                    transform: `scaleX(${i <= step ? 1 : 0})`,
                    transition: REDUCED_MOTION ? "none" : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              </div>
            ))}
          </div>

        </DialogHeader>

        {/* Conteúdo rolável */}
        <div data-chat-step-scroll className="max-h-[calc(92dvh-8.5rem)] overflow-y-auto px-4 py-4 sm:px-5">
          <TriageErrorBoundary onReset={reset}>
            {fallback ? (
              <FallbackView
                copied={copied}
                onCopy={copyMessage}
                url={fallback.url}
                receipt={fallback.receipt}
                onBack={() => { invalidateReview(); setFallback(null); }}
                onOpen={event => {
                  const attempt = reviewedAttempt.current;
                  if (!attempt || !openRef.current || attempt.key !== fallback.key || window.location.pathname !== fallback.path) {
                    event.preventDefault();
                    invalidateReview();
                    setFallback(null);
                    return;
                  }
                  if (Date.now() - lastManualHandoff.current < 1200) {
                    event.preventDefault();
                    return;
                  }
                  lastManualHandoff.current = Date.now();
                  if (attempt.handoffTracked) return;
                  attempt.handoffTracked = true;
                  try { trackWaClick(`funnel_${originLocation}`, { equipamento: answers.equipment || undefined, modalidade: rules.route }); } catch { /* optional telemetry */ }
                }}
              />
            ) : (
              <>
                {chatSessionRef.current && (
                  <aside
                    aria-label="Continuidade da conversa"
                    className="mb-3 space-y-1 rounded-lg border border-border bg-card/50 p-3 text-xs leading-relaxed"
                  >
                    <p className="font-semibold text-foreground">
                      Suas respostas foram reaproveitadas
                    </p>
                    {!business && equipment && (
                      <p className="text-foreground">
                        {[equipment.label, recognizedSymptom]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    <p className="text-muted-foreground">
                      Complete apenas o que falta. Você pode corrigir os dados
                      antes de confirmar.
                    </p>
                    {conversationOrientation && (
                      <p className="text-foreground">
                        {conversationOrientation}
                      </p>
                    )}
                  </aside>
                )}
                {/* ETAPA 0 — PF × PJ */}
                {stepName === "customer" && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Este atendimento é para quem?</p>
                    <p className="text-xs text-muted-foreground">
                      A triagem muda conforme o contexto: residencial ou empresarial.
                    </p>
                    <div className="grid gap-2">
                      {CUSTOMER_TYPE_OPTIONS.map((o) => {
                        const active = answers.customerType === o.value;
                        return (
                          <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setCustomerType(o.value as CustomerType)}
                            className={`min-h-12 rounded-xl border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              active ? "border-primary bg-primary/10 font-medium" : "border-border bg-card hover:border-primary/60"
                            }`}
                          >
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* PJ — ETAPA 1: necessidade */}
                {stepName === "business-need" && (
                  <div className="space-y-4">
                    <p className="text-sm font-medium">Atendimento para empresa</p>
                    {getBusinessNeedFields(answers).map((f) => (
                      <TriageField
                        key={f.id}
                        ref={registerRef(f.id)}
                        field={f}
                        value={f.id.startsWith("biz-") ? answers.business[f.id] ?? "" : answers.fields[f.id] ?? ""}
                        invalid={invalidField === f.id}
                        error={invalidField === f.id ? invalidMessage ?? undefined : undefined}
                        onChange={(v) => setField(f.id, v)}
                        onSuggestion={(v) => suggestField(f.id, v)}
                        onSelect={(v) => maybeAutoAdvance(computeNext(f.id, v))}
                      />
                    ))}
                    {isRecurring(answers) && (
                      <p className="rounded-lg border border-border bg-card/50 p-2.5 text-xs leading-snug text-foreground/80">
                        {RECURRING_NOTICE}
                      </p>
                    )}
                    <FunnelNav onBack={back} onNext={handleNext} canNext={canAdvance} blockedMessage={invalidMessage} />
                  </div>
                )}

                {/* PJ — ETAPA 2: ambiente e impacto */}
                {stepName === "business-context" && (
                  <div className="space-y-4">
                    {getBusinessContextFields(answers).map((f) => (
                      <TriageField
                        key={f.id}
                        ref={registerRef(f.id)}
                        field={f}
                        value={answers.business[f.id] ?? ""}
                        invalid={invalidField === f.id}
                        error={invalidField === f.id ? invalidMessage ?? undefined : undefined}
                        onChange={(v) => setField(f.id, v)}
                        onSuggestion={(v) => suggestField(f.id, v)}
                        onSelect={(v) => maybeAutoAdvance(computeNext(f.id, v))}
                      />
                    ))}
                    <FunnelNav onBack={back} onNext={handleNext} canNext={canAdvance} blockedMessage={invalidMessage} />
                  </div>
                )}

                {/* PJ — ETAPA 3: modalidade + localização + urgência */}
                {stepName === "business-modality" && (
                  <div className="space-y-4">
                    {getBusinessModalityFields(answers).map((f) => (
                      <TriageField
                        key={f.id}
                        ref={registerRef(f.id)}
                        field={f}
                        value={f.id.startsWith("biz-") ? answers.business[f.id] ?? "" : answers.fields[f.id] ?? ""}
                        invalid={invalidField === f.id}
                        error={invalidField === f.id ? invalidMessage ?? undefined : undefined}
                        onChange={(v) => setField(f.id, v)}
                        onSuggestion={(v) => suggestField(f.id, v)}
                      />
                    ))}
                    <div ref={registerRef("__urgency")} className={`space-y-1.5 scroll-mt-4 ${invalidField === "__urgency" ? "rounded-lg ring-2 ring-destructive/70" : ""}`}>
                      <p className="text-sm font-medium">Qual a urgência? <span className="text-destructive">*</span></p>
                      <div role="radiogroup" className="grid gap-1.5">
                        {URGENCY_OPTIONS.map((u) => {
                          const active = answers.urgency === u.value;
                          return (
                            <button
                              key={u.value}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setUrgency(u.value)}
                              className={`min-h-11 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                active ? "border-primary bg-primary/10 font-medium" : "border-border bg-card hover:border-primary/60"
                              }`}
                            >
                              {u.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <CommercialBudgetFacts facts={confirmedBudgetFacts} onChange={changeBudgetFacts} assembly={false} answers={answers} />
                    <TechnicalQuoteSummary quote={quote} reviewedRevision={null}
                      onReviewedRevisionChange={() => {}} onEdit={back} overviewOnly />
                    <FunnelNav onBack={back} onNext={handleNext} canNext={canAdvance} blockedMessage={invalidMessage} />
                  </div>
                )}

                {/* ETAPA 1 — equipamento */}

                {stepName === "equipment" && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Qual o equipamento?</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {EQUIPMENTS.filter(
                        (eq) => eq.id !== "cabeamento" || originLocation === "servico_redes_cabeamento" || answers.equipment === eq.id,
                      ).map((eq) => {
                        const Icon = EQUIPMENT_ICONS[eq.icon] || HelpCircle;
                        const active = answers.equipment === eq.id;
                        return (
                          <button
                            key={eq.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setEquipment(eq.id)}
                            className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              active ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60"
                            }`}
                          >
                            <Icon className="h-6 w-6 text-primary" />
                            <span className="text-xs font-semibold leading-tight">{eq.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <FunnelNav onBack={back} onNext={handleNext} canNext={canAdvance} blockedMessage={invalidMessage} />

                  </div>
                )}

                {/* ETAPA 1 — identificação + sintoma */}
                {stepName === "identity" && equipment && (
                  <div className="space-y-4">
                    {getIdentityFields(answers).map((f) => (
                      <TriageField
                        key={f.id}
                        ref={registerRef(f.id)}
                        field={f}
                        value={f.id === "symptom" ? answers.symptom ?? "" : answers.fields[f.id] ?? ""}
                        invalid={invalidField === f.id}
                        error={invalidField === f.id ? invalidMessage ?? undefined : undefined}
                        onChange={(v) => setField(f.id, v)}
                        onSuggestion={(v) => suggestField(f.id, v)}
                        onSelect={(v) => maybeAutoAdvance(computeNext(f.id, v))}
                      />
                    ))}
                    <FunnelNav onBack={back} onNext={handleNext} canNext={canAdvance} blockedMessage={invalidMessage} />
                  </div>
                )}

                {/* ETAPA 2 — contexto + urgência */}
                {stepName === "details" && equipment && (
                  <div className="space-y-4">
                    {getDetailsFields(answers).length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        Só falta a urgência para seguir.
                      </p>
                    )}
                    {getDetailsFields(answers).map((f) => (
                      <TriageField
                        key={f.id}
                        ref={registerRef(f.id)}
                        field={f}
                        value={f.id === "__event" ? answers.fields.__event ?? "" : answers.fields[f.id] ?? ""}
                        invalid={invalidField === f.id}
                        error={invalidField === f.id ? invalidMessage ?? undefined : undefined}
                        onChange={(v) => setField(f.id, v)}
                        onSuggestion={(v) => suggestField(f.id, v)}
                        onSelect={(v) => maybeAutoAdvance(computeNext(f.id, v))}
                      />
                    ))}
                    <div ref={registerRef("__urgency")} className={`space-y-1.5 scroll-mt-4 ${invalidField === "__urgency" ? "rounded-lg ring-2 ring-destructive/70" : ""}`}>
                      <p className="text-sm font-medium">Qual a urgência? <span className="text-destructive">*</span></p>
                      <div role="radiogroup" className="grid gap-1.5">
                        {URGENCY_OPTIONS.map((u) => {
                          const active = answers.urgency === u.value;
                          return (
                            <button
                              key={u.value}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setUrgency(u.value)}
                              className={`min-h-11 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                active ? "border-primary bg-primary/10 font-medium" : "border-border bg-card hover:border-primary/60"
                              }`}
                            >
                              {u.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <FunnelNav onBack={back} onNext={handleNext} canNext={canAdvance} blockedMessage={invalidMessage} />
                  </div>
                )}

                {/* ETAPA 3 — modalidade definida */}
                {stepName === "modality" && (
                  <div className="space-y-3">
                    {assemblyContext && answers.equipment === "pc" && (
                      <div className="space-y-2 rounded-lg border border-border p-3">
                        <label htmlFor="assembly-scope" className="text-sm font-medium">Qual é o escopo da montagem? (opcional)</label>
                        <select id="assembly-scope" className="min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm"
                          data-budget-fact="assemblyType" value={confirmedBudgetFacts.assemblyType ?? ""} onChange={event => selectAssemblyScope(event.target.value)}>
                          <option value="">A confirmar / troca de componente</option>
                          <option value="gamer">Montagem completa de PC gamer</option>
                          <option value="conventional">Montagem completa convencional</option>
                        </select>
                        <p className="text-xs text-muted-foreground">Se ainda não souber, continue para avaliação sem assumir um preço.</p>
                      </div>
                    )}
                    <CommercialBudgetFacts facts={confirmedBudgetFacts} onChange={changeBudgetFacts} assembly={assemblyContext} answers={answers} />
                    <TechnicalQuoteSummary quote={quote} reviewedRevision={null}
                      onReviewedRevisionChange={() => {}} onEdit={back} overviewOnly />
                    <FunnelNav onBack={back} onNext={handleNext} canNext nextLabel="Continuar" />
                  </div>
                )}

                {/* ETAPA 4 — ciência e aceite */}
                {stepName === "terms" && (
                  <div className="space-y-3">
                    <CriteriosAceiteCard
                      equipamento={answers.equipment}
                      accepted={criteriosOk}
                      onAcceptChange={changeCriterios}
                    />
                    {requiresLocalCollection && (
                      <ColetaGateCard bairro={answers.fields.bairro} value={coleta} onChange={changeColeta} reviewOnly />
                    )}
                    <p className="text-sm font-medium">Registro de ciência e aceite eletrônico</p>

                    <div className="space-y-2">
                      {terms.map((t) => {
                        const checked = !!answers.termsAccepted[t.id];
                        return (
                          <label
                            key={t.id}
                            ref={registerRef(t.id) as unknown as React.Ref<HTMLLabelElement>}
                            className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-snug transition-colors cursor-pointer ${
                              invalidField === t.id ? "border-destructive ring-2 ring-destructive/40" : "border-border bg-card/50"
                            }`}
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(v) => setTerm(t.id, !!v)}
                              className="mt-0.5"
                              aria-label="Confirmar item de ciência"
                            />
                            <span className="text-foreground/85">{t.text}</span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Leia também os{" "}
                      <a href="/termos-e-condicoes" data-funnel-skip="1" className="underline hover:text-foreground" onClick={() => { invalidateReview(); openRef.current = false; setOpen(false); }}>
                        Termos e Condições
                      </a>.
                    </p>
                    <FunnelNav
                      onBack={back}
                      onNext={handleNext}
                      blockedMessage={invalidMessage ?? termsGuardMessage}
                      canNext={
                        canAdvance &&
                        (criteriosOk || !categoriaPorEquipamento(answers.equipment)) &&
                        (!requiresLocalCollection || coleta.ok)
                      }

                      nextLabel="Continuar"
                    />
                  </div>
                )}

                {/* ETAPA 5 — revisão + WhatsApp */}
                {stepName === "review" && (
                  <div className="space-y-3">
                    <div className="flex gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" aria-hidden="true" />
                      <div className="text-xs leading-snug">
                        <p className="font-semibold text-foreground">Triagem completa</p>
                        <p className="mt-0.5 text-foreground/70">Confira o resumo e agende pelo WhatsApp.</p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-border bg-card/50 p-3">
                      <dl className="grid gap-1 text-xs">
                        {buildTriageSummary(answers, false).map((r) => (
                          <div key={r.label} className="flex gap-2">
                            <dt className="min-w-[92px] font-semibold text-foreground/70">{r.label}</dt>
                            <dd className="min-w-0 flex-1 break-words text-foreground">{r.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <Textarea
                      placeholder="Observação adicional (opcional)"
                      rows={2}
                      value={answers.finalNotes}
                      maxLength={originLocation === CHAT_LOCATION ? Math.max(2000, answers.finalNotes.length) : 500}
                      aria-label="Observação adicional"
                      onChange={(e) => commit({ ...answers, finalNotes: e.target.value })}
                    />

                    {/* Prévia da mensagem: o usuário confere exatamente o que
                        será enviado ao WhatsApp antes de confirmar. */}
                    <div className="rounded-lg border border-border bg-muted/40 p-3">
                      <button
                        type="button"
                        className="flex w-full items-center justify-between gap-2 text-xs font-semibold text-foreground"
                        aria-expanded={showPreview}
                        onClick={() => {
                          const next = !showPreview;
                          setShowPreview(next);
                          if (next) trackTriagePreview("open", { equipamento: answers.equipment || undefined });
                        }}
                      >
                        <span>Prévia da mensagem do WhatsApp</span>
                        <span className="text-muted-foreground">{showPreview ? "ocultar" : "ver"}</span>
                      </button>
                      {showPreview && (
                        <pre tabIndex={0} aria-label="Texto da mensagem do WhatsApp" className="mt-2 max-h-52 overflow-auto whitespace-pre-wrap break-words rounded-md bg-background/70 p-2 text-[11px] leading-snug text-foreground/85">
                          {previewMessage}
                        </pre>
                      )}
                    </div>

                    <TechnicalQuoteSummary quote={quote}
                      reviewedRevision={reviewCurrent ? reviewedRevision : null}
                      onReviewedRevisionChange={confirmReview} onEdit={back} />
                    {invalidMessage && <p role="alert" className="text-sm text-destructive">{invalidMessage}</p>}
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" onClick={back} className="gap-1">
                        <ArrowLeft className="h-4 w-4" /> Voltar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={reset}>Recomeçar</Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={copyPreviewMessage}
                        className="gap-1"
                        aria-label="Copiar a mensagem pronta do WhatsApp"
                      >
                        <Copy className="h-4 w-4" /> {previewCopied ? "Copiado!" : "Copiar mensagem"}
                      </Button>
                      <Button
                        ref={agendarBtnRef}
                        onClick={submit} disabled={submitting} aria-busy={submitting}
                        className="ml-auto gap-2 bg-[hsl(var(--whatsapp))] text-white hover:bg-[hsl(var(--whatsapp-hover))]"
                      >
                        <MessageCircle className="h-4 w-4" /> Agendar agora
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </TriageErrorBoundary>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---------- subcomponents ----------
const FunnelNav = ({
  onBack, onNext, canNext, nextLabel = "Continuar", blockedMessage,
}: {
  onBack: () => void;
  onNext: () => void;
  canNext: boolean;
  nextLabel?: string;
  blockedMessage?: string | null;
}) => (
  // O botão nunca fica desabilitado: clicar com a etapa incompleta leva o
  // usuário ao campo que falta e explica o motivo (em vez de travar sem pista).
  <div className="space-y-2 pt-1">
    <div aria-live="polite" className="min-h-0">
      {!canNext && blockedMessage && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          {blockedMessage}
        </p>
      )}
    </div>
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={onBack} className="gap-1">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Button>
      <Button
        onClick={onNext}
        aria-disabled={!canNext}
        data-blocked={!canNext ? "1" : undefined}
        className={`ml-auto gap-1 ${canNext ? "" : "opacity-60"}`}
      >
        {nextLabel} <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  </div>
);

const FallbackView = ({
  copied, onCopy, url, receipt, onBack, onOpen,
}: { copied: boolean; onCopy: () => void; url: string; receipt: SubmissionReceipt["status"]; onBack: () => void; onOpen: (event: React.MouseEvent<HTMLAnchorElement>) => void }) => (
  <div className="space-y-3">
    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-snug">
      <p className="font-semibold text-foreground">A abertura do WhatsApp não pôde ser confirmada</p>
      <p className="mt-1 text-foreground/80">
        Se o WhatsApp não abriu, copie a mensagem da triagem e cole no aplicativo, ou use o botão abaixo. Suas respostas continuam disponíveis nesta triagem.
      </p>
    </div>
    <p role="status" className="text-xs text-muted-foreground">
      {receipt === "persisted" ? "Registro da solicitação confirmado. Ainda é necessário enviar a mensagem pelo WhatsApp." : "Não foi possível confirmar o registro da solicitação. Você pode continuar com o resumo pelo WhatsApp."}
    </p>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" onClick={onCopy} className="gap-2">
        <Copy className="h-4 w-4" /> {copied ? "Copiado!" : "Copiar mensagem"}
      </Button>
      <Button size="sm" variant="outline" onClick={onBack}>Voltar à revisão</Button>
      <Button asChild size="sm" variant="outline" className="gap-2">
        <a href={url} target="_blank" rel="noopener noreferrer" data-funnel-skip="1" onClick={onOpen}>
          <ExternalLink className="h-4 w-4" /> Abrir WhatsApp
        </a>
      </Button>
    </div>
  </div>
);

// Backward-compat export (componentes legados podem importar isto).
export const TransparencyNote = ({ className = "" }: { className?: string }) => (
  <p className={`text-xs text-muted-foreground leading-relaxed ${className}`}>
    📌 <strong>Transparência:</strong> Valor do atendimento inicial por WhatsApp. Visita técnica para PC/Notebook a partir de
    {" "}R$ 99,99 (30 min) · coleta e entrega a partir de R$ 299,99.{" "}
    <a href="/termos-e-condicoes" className="underline hover:text-foreground">Ver termos</a>
  </p>
);

export default WhatsAppFunnel;
