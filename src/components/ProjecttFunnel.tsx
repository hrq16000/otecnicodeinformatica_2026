import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { WHATSAPP_CONFIGURED, CONTACT_FALLBACK_URL, whatsappLink } from "@/lib/config/contact";
import { appendUtmsToUrl, captureUtmsFromUrl, type UtmPayload } from "@/lib/utmCapture";
import {
  resetFunnelBranchContext, setFunnelBranchContext, trackFunnelAgendarClick,
  trackFunnelBlocked, trackFunnelBranch, trackFunnelClose, trackFunnelOpen,
  trackFunnelStep, trackFunnelSubmit, trackWaClick,
} from "@/lib/funnelAnalytics";
import { getSessionId, makeSubmissionId, recordSubmission } from "@/lib/funnelSubmission";

type FunnelIntent = { location?: string; message?: string };
type ProjecttType = "Condomínio residencial" | "Condomínio comercial" | "Administradora" | "Empresa" | "Outro";
type Attempt = { key: string; submissionId: string | undefined; message: string };
const DEFAULT_MESSAGE = "Olá! Gostaria de solicitar uma avaliação da campanha OTI × PROJECTT — segurança eletrônica.";
const TYPES: ProjecttType[] = ["Condomínio residencial", "Condomínio comercial", "Administradora", "Empresa", "Outro"];
const STEP_NAMES = ["projectt_type", "projectt_details", "projectt_review"];
const ALLOWED_LOCATIONS = new Set(["header", "hero", "service_card", "mid_page", "final_cta", "footer", "sticky", "other"]);
function normalizeLocation(raw?: string) { return raw && ALLOWED_LOCATIONS.has(raw) ? raw : "other"; }

export function ProjecttFunnel({ intent, onClose, onRestoreFocus }: { intent: FunnelIntent; onClose: () => void; onRestoreFocus: () => void }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [location, setLocation] = useState("hero");
  const [presetMessage, setPresetMessage] = useState(DEFAULT_MESSAGE);
  const [type, setType] = useState<ProjecttType | "">("");
  const [city, setCity] = useState("");
  const [units, setUnits] = useState("");
  const [need, setNeed] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const openRef = useRef(false);
  const stepRef = useRef(step);
  stepRef.current = step;
  const attemptRef = useRef<Attempt | null>(null);
  const originPathRef = useRef("/seguranca-eletronica");
  const utmsRef = useRef<UtmPayload>({});
  const sessionId = useMemo(() => getSessionId(), []);

  const openFunnel = useCallback((incoming: FunnelIntent) => {
    if (openRef.current) return;
    const safeLocation = normalizeLocation(incoming.location);
    const message = typeof incoming.message === "string" && incoming.message.trim() ? incoming.message.trim().slice(0, 500) : DEFAULT_MESSAGE;
    openRef.current = true;
    setLocation(safeLocation);
    setPresetMessage(message);
    setStep(0);
    setType("");
    setCity("");
    setUnits("");
    setNeed("");
    setError("");
    setSubmitting(false);
    setRegistered(false);
    setWhatsappUrl("");
    attemptRef.current = null;
    originPathRef.current = window.location.pathname || "/seguranca-eletronica";
    utmsRef.current = captureUtmsFromUrl();
    document.body.setAttribute("data-triage-open", "1");
    setFunnelBranchContext({ customer_type: "business" });
    trackFunnelBranch({ customerType: "business", ctaLocation: safeLocation });
    trackFunnelOpen(safeLocation, false);
    setOpen(true);
  }, []);

  const closeFunnel = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    document.body.removeAttribute("data-triage-open");
    trackFunnelClose(stepRef.current, "seguranca_eletronica");
    resetFunnelBranchContext();
    // Keep this component mounted until Radix completes close autofocus.
    // The parent is unmounted from onCloseAutoFocus after focus is scheduled.
    setOpen(false);
  }, []);

  useEffect(() => { openFunnel(intent); }, [intent, openFunnel]);
  useEffect(() => () => {
    document.body.removeAttribute("data-triage-open");
    resetFunnelBranchContext();
    if (openRef.current) {
      trackFunnelClose(stepRef.current, "seguranca_eletronica");
      openRef.current = false;
    }
  }, []);
  useEffect(() => {
    if (open && step < 3) trackFunnelStep(step, "seguranca_eletronica", "projectt_avaliacao", location, STEP_NAMES[step]);
  }, [open, step, location]);

  const markChanged = () => { attemptRef.current = null; setError(""); setRegistered(false); setWhatsappUrl(""); };
  const goForward = () => {
    if (step === 0) {
      if (!type) { setError("Selecione o tipo de empreendimento para continuar."); return; }
      setError(""); setStep(1); return;
    }
    if (step === 1) {
      if (city.trim().length < 2) { setError("Informe a cidade e a UF do empreendimento."); return; }
      if (units.trim()) {
        const count = Number(units);
        if (!Number.isInteger(count) || count < 1 || count > 100000) { setError("Informe uma quantidade válida de unidades ou deixe o campo em branco."); return; }
      }
      if (need.trim().length < 8) { setError("Conte um pouco mais sobre o que deseja avaliar."); return; }
      setError(""); setStep(2);
    }
  };
  const buildMessage = () => [
    presetMessage, "", "Empreendimento: " + type, "Cidade/UF: " + city.trim(),
    units.trim() ? "Unidades / acessos: " + units.trim() : "", "Necessidade: " + need.trim(),
  ].filter(Boolean).join("\n");

  const submitReviewedRequest = async () => {
    if (submitting || step !== 2) return;
    const message = buildMessage();
    const key = JSON.stringify([type, city.trim(), units.trim(), need.trim(), presetMessage, location, originPathRef.current]);
    let attempt = attemptRef.current;
    if (!attempt || attempt.key !== key) {
      attempt = { key, submissionId: makeSubmissionId(), message };
      attemptRef.current = attempt;
    }
    setSubmitting(true); setError("");
    try {
      const receipt = await recordSubmission({
        submissionId: attempt.submissionId, sessionId,
        equipamento: "Segurança eletrônica", marca: "PROJECTT",
        sintoma: "Avaliação de segurança eletrônica", requiresColeta: false,
        minimumAccepted: true, ctaLocation: location, waMessage: attempt.message,
        reviewedLocality: city.trim(), originPath: originPathRef.current, utms: utmsRef.current,
      });
      if (receipt.status !== "persisted") {
        trackFunnelBlocked("projectt_lead_unconfirmed", "seguranca_eletronica");
        setError("Não foi possível confirmar o registro da solicitação. Suas respostas continuam aqui; tente novamente.");
        return;
      }
      trackFunnelSubmit({
        equipamento: "seguranca_eletronica", sintoma: "projectt_avaliacao",
        requiresColeta: false, mediaCount: 0, ctaLocation: location, minimumAccepted: true,
      });
      setRegistered(true);
      if (WHATSAPP_CONFIGURED) {
        const url = new URL(whatsappLink(attempt.message), window.location.origin);
        appendUtmsToUrl(url); setWhatsappUrl(url.toString());
      } else setWhatsappUrl(CONTACT_FALLBACK_URL);
      setStep(3);
    } catch {
      trackFunnelBlocked("projectt_lead_error", "seguranca_eletronica");
      setError("O registro não pôde ser confirmado. Suas respostas foram preservadas para uma nova tentativa.");
    } finally { setSubmitting(false); }
  };

  const handleWhatsAppClick = () => {
    if (!WHATSAPP_CONFIGURED) return;
    trackFunnelAgendarClick({
      equipamento: "seguranca_eletronica", sintoma: "projectt_avaliacao",
      modalidade: "avaliacao", ctaLocation: "funnel_" + location,
    });
    trackWaClick("funnel_" + location, { equipamento: "seguranca_eletronica", modalidade: "avaliacao" });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) closeFunnel(); }}>
      <DialogContent id="projectt-evaluation" data-triage="1" data-projectt-funnel="1"
        onCloseAutoFocus={(event) => { event.preventDefault(); onRestoreFocus(); onClose(); }}
        className="z-[130] w-[calc(100vw-1.25rem)] max-w-[680px] max-h-[92dvh] overflow-y-auto border border-cyan-300/20 bg-[#081426] p-0 text-slate-50 shadow-2xl sm:rounded-2xl">
        <div className="border-b border-white/10 bg-gradient-to-r from-cyan-400/10 via-indigo-400/10 to-violet-400/10 px-5 py-5 sm:px-7">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200">OTI × PROJECTT · AVALIAÇÃO TÉCNICA</p>
            <button type="button" onClick={closeFunnel} aria-label="Fechar solicitação"
              className="rounded-full border border-white/15 px-3 py-1 text-sm text-slate-300 hover:bg-white/10">Fechar</button>
          </div>
          <DialogHeader className="mt-4 space-y-2 text-left">
            <DialogTitle className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {step === 0 ? "Qual é o seu empreendimento?" : step === 1 ? "Onde e como podemos ajudar?" : step === 2 ? "Revise sua solicitação" : "Solicitação registrada"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-slate-300">
              {step === 3 ? "O registro foi confirmado. A mensagem ainda não foi enviada; você decide se deseja continuar pelo WhatsApp." : "Responda três etapas rápidas. Você revisa as informações antes do registro e do encaminhamento."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex items-center gap-2" aria-label={step === 3 ? "Solicitação registrada" : "Etapa " + (step + 1) + " de 3"}>
            {[0,1,2].map(item => <span key={item} className={"h-1.5 flex-1 rounded-full " + (step >= item ? "bg-cyan-300" : "bg-white/15")} />)}
          </div>
        </div>
        <div className="space-y-5 px-5 py-6 sm:px-7">
          {step === 0 && <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-slate-200">Selecione uma opção</legend>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Tipo de empreendimento">
              {TYPES.map(option => <button key={option} type="button" role="radio" aria-checked={type === option}
                onClick={() => { setType(option); markChanged(); }}
                className={"rounded-xl border px-4 py-4 text-left text-sm font-semibold transition-colors " +
                  (type === option ? "border-cyan-300 bg-cyan-300/10 text-white" : "border-white/15 bg-white/[0.03] text-slate-300 hover:border-cyan-200/50 hover:bg-white/[0.06]")}>{option}</button>)}
            </div>
          </fieldset>}
          {step === 1 && <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="projectt-city" className="text-sm font-medium text-slate-200">Cidade / UF</label>
              <Input id="projectt-city" value={city} onChange={event => { setCity(event.target.value); markChanged(); }}
                placeholder="Ex.: Curitiba / PR" maxLength={120} autoComplete="address-level2"
                className="border-white/15 bg-white/[0.04] text-white placeholder:text-slate-500"/>
              <p className="text-xs text-slate-400">Informe a localidade manualmente; não utilizamos GPS automático.</p>
            </div>
            <div className="space-y-2">
              <label htmlFor="projectt-units" className="text-sm font-medium text-slate-200">Quantidade de unidades / acessos (opcional)</label>
              <Input id="projectt-units" type="number" min={1} max={100000} step={1} inputMode="numeric"
                value={units} onChange={event => { setUnits(event.target.value); markChanged(); }}
                placeholder="Ex.: 80" className="border-white/15 bg-white/[0.04] text-white placeholder:text-slate-500"/>
            </div>
            <div className="space-y-2">
              <label htmlFor="projectt-need" className="text-sm font-medium text-slate-200">O que deseja avaliar ou modernizar?</label>
              <Textarea id="projectt-need" value={need} onChange={event => { setNeed(event.target.value); markChanged(); }}
                placeholder="Ex.: controle de visitantes, acesso por QR Code, gestão de entregas, aplicativo para moradores..."
                maxLength={700} rows={4} className="border-white/15 bg-white/[0.04] text-white placeholder:text-slate-500"/>
              <p className="text-xs text-slate-400">Não informe senhas, códigos de acesso ou dados pessoais de moradores.</p>
            </div>
          </div>}
          {step === 2 && <div className="space-y-4">
            <dl className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-2">
              <div><dt className="text-xs uppercase tracking-wide text-slate-400">Empreendimento</dt><dd className="mt-1 font-semibold text-white">{type}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-slate-400">Cidade / UF</dt><dd className="mt-1 font-semibold text-white">{city}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-slate-400">Unidades / acessos</dt><dd className="mt-1 font-semibold text-white">{units.trim() || "Não informado"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs uppercase tracking-wide text-slate-400">Necessidade</dt><dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{need}</dd></div>
            </dl>
            <div className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-cyan-200">Mensagem que será preparada</p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{buildMessage()}</p>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              A solicitação será registrada para acompanhamento. O WhatsApp só será aberto após a confirmação do registro e por sua ação. Consulte a <a href="/politica-de-privacidade" className="underline underline-offset-2 hover:text-cyan-200">Política de Privacidade</a>.
            </p>
          </div>}
          {step === 3 && registered && <div className="space-y-4">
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
          </div>}
          {error && <p role="alert" aria-live="polite" className="rounded-lg border border-rose-300/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p>}
          <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 && step < 3 ? <Button type="button" variant="ghost" disabled={submitting} onClick={() => { setError(""); setStep(step - 1); }} className="text-slate-300 hover:bg-white/10 hover:text-white">Voltar</Button> : <span/>}
            {step === 0 && <Button type="button" disabled={!type} onClick={goForward} className="bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">Continuar</Button>}
            {step === 1 && <Button type="button" onClick={goForward} className="bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">Revisar solicitação</Button>}
            {step === 2 && <Button type="button" disabled={submitting} onClick={submitReviewedRequest} className="bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">{submitting ? "Registrando..." : "Registrar solicitação"}</Button>}
            {step === 3 && <Button type="button" variant="ghost" onClick={closeFunnel} className="text-slate-300 hover:bg-white/10 hover:text-white">Concluir</Button>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
