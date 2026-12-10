import type { TechnicalBudgetInput } from "@/lib/technicalBudget";
import type { TriageAnswers } from "@/lib/funnel/triageConfig";
import { commercialModalityOptions, type FunnelQuoteView } from "./funnelModalityPresentation";

type Facts = Omit<TechnicalBudgetInput, "evidenceConflict">;
type FactKey = keyof Facts;

/** Only closed acknowledgements and cosmetic edits are non-material.
 * Unknown prose is deliberately material: never infer that an unfamiliar
 * technical term, negation, number or location is harmless. Full raw notes
 * remain in the independent final review identity and outgoing message. */
export function materialNotesKey(notes: string): string {
  return notes.normalize("NFC").toLocaleLowerCase("pt-BR").split("\n")
    .map(line => line.trim().replace(/\s+/g, " ").replace(/\.$/, ""))
    .filter(line => line && !/^(?:ok|obrigad[oa]|ciente|(?:qa )?revisad[oa]|tudo certo)$/.test(line))
    .join("\n");
}

export function materialAnswersKey(a: TriageAnswers): string {
  const fields = Object.fromEntries(Object.entries(a.fields).filter(([key]) => key !== "nome"));
  return JSON.stringify({ customerType: a.customerType, equipment: a.equipment, symptom: a.symptom, fields, business: a.business, urgency: a.urgency, finalNotes: materialNotesKey(a.finalNotes) });
}

/** Private scope observations only; never serialize this text into analytics or quote facts.
 * A later note must not disappear behind a prior conversational handoff. */
export function scopeReportForReview(answers: TriageAnswers, chatDescription: string): string {
  const notes = answers.finalNotes
    .split("\n")
    .filter(line => !/^\s*•\s*(?:Serviço sugerido \(preliminar\):|\*?Nível de urgência estimado \(IA\):)/.test(line))
    .join("\n");
  return [chatDescription, notes, answers.business["biz-descricao"],
    answers.equipment === "outro" ? answers.symptom : undefined]
    .filter(Boolean).join("\n");
}

/** Snapshot of what was presented at modality, excluding later collection logistics.
 * The final review still binds the complete quote, terms and collection state. */
export function modalityAcknowledgementKey(
  answers: TriageAnswers, facts: Facts,
  quote: Pick<FunnelQuoteView, "modality" | "modalityStatus" | "pricing" | "service" | "complexity" | "items" | "pendingInformation"> & { modalityConditions: readonly string[] },
): string {
  return JSON.stringify({ technical: materialAnswersKey(answers), facts, modality: quote.modality,
    modalityStatus: quote.modalityStatus, pricing: quote.pricing, service: quote.service,
    complexity: quote.complexity, items: quote.items, pending: quote.pendingInformation,
    conditions: quote.modalityConditions });
}

export function retainBudgetFacts(facts: Facts, previous: TriageAnswers, next: TriageAnswers): Facts {
  if (materialNotesKey(previous.finalNotes) !== materialNotesKey(next.finalNotes) || previous.customerType !== next.customerType || previous.equipment !== next.equipment ||
      previous.symptom !== next.symptom || previous.fields.tipo !== next.fields.tipo ||
      previous.fields.liga !== next.fields.liga) return {};
  const retained = { ...facts };
  if (previous.fields.bairro !== next.fields.bairro || previous.fields["private-address"] !== next.fields["private-address"]) {
    delete retained.coverage; delete retained.distanceKm; delete retained.standardTravelConfirmed;
    delete retained.collectionScopeConfirmed;
    delete retained.localMinute; delete retained.specialDay;
  }
  if (previous.urgency !== next.urgency) {
    delete retained.localMinute; delete retained.emergency; delete retained.specialDay;
  }
  if (JSON.stringify(previous.business) !== JSON.stringify(next.business)) {
    delete retained.compatibleScopeConfirmed; delete retained.complexity; delete retained.risk;
    delete retained.kind; delete retained.modality; delete retained.quantity;
  }
  const context = (a: TriageAnswers) => Object.fromEntries(Object.entries(a.fields).filter(([key]) => !["nome", "bairro", "private-address", "tipo", "liga"].includes(key)));
  if (JSON.stringify(context(previous)) !== JSON.stringify(context(next))) {
    delete retained.compatibleScopeConfirmed; delete retained.complexity; delete retained.risk;
    delete retained.plannedMinutes;
  }
  return retained;
}

const supplyOptions = [["not-needed", "Não necessário"], ["customer-supplied", "Já fornecido pelo cliente"], ["needed", "Necessário / a cotar"]] as const;
const yesNo = [["true", "Sim, já confirmado"], ["false", "Não"]] as const;
const controlClass = "min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm";

export function CommercialBudgetFacts({ facts, onChange, assembly, answers }: { facts: Facts; onChange: (facts: Facts) => void; assembly: boolean; answers: TriageAnswers }) {
  const modalityOptions = commercialModalityOptions(answers);
  function update<K extends FactKey>(key: K, value: Facts[K]) {
    const next = { ...facts, [key]: value };
    if (value === undefined) delete next[key];
    if (key === "modality") {
      delete next.distanceKm; delete next.standardTravelConfirmed;
      delete next.compatibleScopeConfirmed; delete next.collectionScopeConfirmed;
    }
    if (key === "kind" || key === "quantity") delete next.compatibleScopeConfirmed;
    onChange(next);
  }
  function select<K extends FactKey>(key: K, label: string, options: readonly (readonly [string,string])[], convert: (v:string)=>Facts[K]) {
    return <label className="grid gap-1 text-sm"><span>{label}</span><select data-budget-fact={key} className={controlClass}
      value={facts[key] === undefined ? "unknown" : String(facts[key])} onChange={e => update(key, e.target.value === "unknown" ? undefined : convert(e.target.value))}>
      <option value="unknown">A confirmar / não sei</option>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}
    </select></label>;
  }
  function numeric<K extends "quantity"|"plannedMinutes"|"distanceKm"|"localMinute">(key:K,label:string,min:number,max:number) {
    return <label className="grid gap-1 text-sm"><span>{label}</span><input data-budget-fact={key} className={controlClass} type="number" min={min} max={max} step={key==="distanceKm"?"any":1} placeholder="A confirmar"
      value={facts[key] ?? ""} onChange={e=>{ const raw=e.target.value;const n=Number(raw);update(key,raw!==""&&Number.isFinite(n)&&n>=min&&n<=max&&(key==="distanceKm"||Number.isInteger(n))?n:undefined);}} /></label>;
  }
  return <fieldset className="grid gap-3 rounded-lg border border-border p-3">
    <legend className="px-1 text-sm font-semibold">Dados para avaliação e orçamento</legend>
    <p className="text-xs text-muted-foreground">Informe apenas o que já sabe. Se não houver avaliação técnica, deixe escopo, risco e duração a confirmar. Nenhuma opção confirma agendamento ou autoriza execução.</p>
    {numeric("quantity","Quantos equipamentos precisam de atendimento?",1,10000)}
    {!assembly && select("kind","Finalidade do atendimento, se já definida",[["initial-visit","Avaliação inicial de serviço simples"],["diagnosis","Diagnóstico em bancada"],["maintenance","Manutenção"],["specialized","Serviço especializado"],["custom","Avaliação de escopo"]],v=>v as Facts["kind"])}
    {modalityOptions.length > 0 && select("modality","Modalidade pretendida para avaliação",modalityOptions.map(option => [option.value, option.label] as const),v=>v as Facts["modality"])}
    <p className="text-xs text-muted-foreground">A indicação técnica não é substituída pela preferência. Outras modalidades dependem de reavaliação do caso; opções incompatíveis com a indicação atual não estão disponíveis para seleção. Nenhuma alternativa confirma disponibilidade.</p>
    {select("compatibleScopeConfirmed","Escopo e responsabilidades técnicas já confirmados por profissional?",yesNo,v=>v==="true")}
    {select("complexity","Complexidade já avaliada",[["simple","Simples"],["complex","Complexa"]],v=>v as Facts["complexity"])}
    {select("risk","Risco técnico já avaliado",[["ordinary","Ordinário"],["delicate","Delicado / responsabilidade especial"]],v=>v as Facts["risk"])}
    {select("parts","Peças",supplyOptions,v=>v as Facts["parts"])}
    {select("materials","Materiais",supplyOptions,v=>v as Facts["materials"])}
    {select("consumables","Consumíveis",supplyOptions,v=>v as Facts["consumables"])}
    {numeric("plannedMinutes","Duração prevista já avaliada (minutos)",1,1440)}
    {facts.modality==="remoto" && select("stableInternet","Internet estável confirmada?",yesNo,v=>v==="true")}
    {facts.modality==="visita" && <>
      {numeric("distanceKm","Distância rodoviária já confirmada (km)",0,10000)}
      {select("standardTravelConfirmed","Condições de deslocamento padrão confirmadas?",yesNo,v=>v==="true")}
    </>}
    {(facts.modality==="bancada"||facts.modality==="coleta") && select("collectionScopeConfirmed","Escopo de diagnóstico / logística confirmado?",yesNo,v=>v==="true")}
    {select("emergency","Condição emergencial já confirmada?",yesNo,v=>v==="true")}
    <label className="grid gap-1 text-sm"><span>Horário local já confirmado</span><input type="time" data-budget-fact="localMinute" className={controlClass}
      value={facts.localMinute===undefined?"":String(Math.floor(facts.localMinute/60)).padStart(2,"0")+":"+String(facts.localMinute%60).padStart(2,"0")}
      onChange={e=>{ const [hour,minute]=e.target.value.split(":").map(Number);update("localMinute",e.target.value&&Number.isInteger(hour)&&Number.isInteger(minute)&&hour>=0&&hour<24&&minute>=0&&minute<60?hour*60+minute:undefined);}} /></label>
    {select("specialDay","Dia especial ou feriado já confirmado?",yesNo,v=>v==="true")}
    <p className="text-xs text-muted-foreground">Quando houver dados pendentes ou mais de um equipamento sem política de preço definida, a solicitação segue para avaliação, sem valor total automático.</p>
  </fieldset>;
}
