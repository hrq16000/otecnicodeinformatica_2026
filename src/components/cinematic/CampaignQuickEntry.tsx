import { useEffect, useRef, useState } from "react";
import { ArrowRight, CircuitBoard, ShieldCheck } from "lucide-react";
import { CAMPAIGNS, DEVICES, SYMPTOMS, campaignSelection, type CampaignId, type DeviceId, type SymptomId } from "./campaignModel";
import "./cinematic.css";

export function CampaignQuickEntry({ campaign }: { campaign: CampaignId }) {
  const [hydrated, setHydrated] = useState(false);
  const [device, setDevice] = useState<DeviceId | "">("");
  const [symptom, setSymptom] = useState<SymptomId | "">("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const pending = useRef(false);
  const alive = useRef(false);
  useEffect(() => { alive.current = true; setHydrated(true); return () => { alive.current = false; }; }, []);
  const selection = campaignSelection(device, symptom);
  async function open() {
    if (!selection || !hydrated || pending.current || document.body.hasAttribute("data-f4-funnel-pending") || document.querySelector('[data-triage="1"]')) return;
    pending.current = true; setBusy(true); setNotice("");
    const source = `oferta_suporte_curitiba_rapida_${campaign}`;
    try {
      const [{ resolveEntry }, { openFunilComChat }] = await Promise.all([
        import("@/lib/funnel/entryExtraction"), import("@/lib/funnel/chatBridge"),
      ]);
      if (!alive.current) return;
      // Same canonical dossier and in-memory bridge as the conversational entry.
      // No lead, network call, URL message, city, urgency or customer type inferred.
      const entrada = resolveEntry(selection.description, selection.known, {}, "local", 0);
      openFunilComChat({ entrada }, selection.description, source);
      setNotice("Confira as informações na triagem antes de encaminhar o chamado.");
    } catch {
      if (alive.current) setNotice("Não foi possível abrir a triagem. Use a conversa ou o canal de atendimento abaixo.");
    } finally { pending.current = false; if (alive.current) setBusy(false); }
  }
  return <section className="oti-quick" data-campaign={campaign} aria-labelledby="oti-quick-title">
    <p className="oti-tech-kicker flex items-center gap-2"><CircuitBoard size={16} aria-hidden="true" /> Atalho de triagem / seleções opcionais</p>
    <h2 id="oti-quick-title" className="mt-2 text-xl font-bold">Prepare seu chamado</h2>
    <p className="mt-2 text-sm">Escolha o equipamento e o que aconteceu. Você poderá revisar e completar tudo antes de enviar.</p>
    <fieldset disabled={!hydrated || busy} className="mt-4 min-w-0">
      <legend className="text-sm font-semibold">01 / Qual seu dispositivo?</legend>
      <div className="oti-quick__options">{DEVICES.map(item => <label key={item.id}><input type="radio" name="oti-campaign-device" value={item.id} checked={device === item.id} onChange={() => setDevice(item.id)} /><span>{item.label}</span></label>)}</div>
    </fieldset>
    <fieldset disabled={!hydrated || busy} className="mt-4 min-w-0">
      <legend className="text-sm font-semibold">02 / Sintoma ou objetivo</legend>
      <div className="oti-quick__options">{SYMPTOMS.map(item => <label key={item.id}><input type="radio" name="oti-campaign-symptom" value={item.id} checked={symptom === item.id} onChange={() => setSymptom(item.id)} /><span>{item.label}</span></label>)}</div>
    </fieldset>
    <div className="oti-quick__report mt-5" data-testid="campaign-quick-report" aria-live="polite">
      <p className="oti-tech-kicker">RELATÓRIO INICIAL · A REVISAR</p>
      <dl className="mt-2 text-sm"><div><dt>Equipamento</dt><dd>{DEVICES.find(item => item.id === device)?.label ?? "A informar"}</dd></div><div><dt>Sintoma</dt><dd>{SYMPTOMS.find(item => item.id === symptom)?.label ?? "A informar"}</dd></div><div><dt>Origem</dt><dd>Campanha Curitiba/RMC</dd></div></dl>
      {campaign !== "geral" && <p className="mt-2 text-xs">Sugestão do anúncio: {CAMPAIGNS[campaign].suggestion} (não confirmada)</p>}
    </div>
    <button type="button" onClick={open} disabled={!hydrated || !selection || busy} className="oti-quick__button mt-4" data-testid="campaign-quick-continue" data-wa-funnel="required" data-wa-message="Triagem rápida da campanha de suporte Curitiba/RMC; revisar as escolhas no atendimento." data-cta-location={`oferta_suporte_curitiba_rapida_${campaign}`}>
      <ShieldCheck size={19} aria-hidden="true" />{busy ? "Preparando triagem…" : "Revisar e continuar para atendimento"}<ArrowRight size={17} aria-hidden="true" />
    </button>
    {notice && <p role="status" className="mt-3 text-sm">{notice}</p>}
    <a href="/contato" className="mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4">Prefiro outras opções de atendimento</a>
  </section>;
}
