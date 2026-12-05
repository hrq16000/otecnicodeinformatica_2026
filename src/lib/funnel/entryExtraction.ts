import { triage } from "../triage-engine.js";
import { parseExplicitLocality } from "../geoContext";
import { normalizeEntryText, technicalPrompt, sanitizeChatTranscript } from "./entryPrivacy";
import { ENTRY_VERSION, type ConversationalEntry, type EntryProvenance, type EntrySource, type EntryStatus, type EntryTechnical } from "./entryContract";
import { EQUIPMENTS, EMPTY_ANSWERS, getEquipment, BUSINESS_INTENT_OPTIONS, BUSINESS_ENGAGEMENT_OPTIONS,
  getBusinessModalityValues, URGENCY_OPTIONS, type EquipmentId, type TriageAnswers } from "./triageConfig";
import { determineServiceRoute, getEventField } from "./triageMachine";
import type { TriagePreset } from "../triagePreset";

export type FlatExtraction = {
  equipment?: string; symptom?: string; liga?: string; tipo?: string;
  urgencia?: string; modalidade?: string; localidade?: string; servicoSlug?: string;
  customerType?: string; urgency?: string; businessIntent?: string; businessEngagement?: string;
};

type Candidate = { value: FlatExtraction; source: EntrySource };
const one = <T>(values: T[]): T | undefined => {
  const unique = [...new Set(values)];
  return unique.length === 1 ? unique[0] : undefined;
};
const match = <T extends string>(text: string, rules: readonly [T, RegExp][]) =>
  one(rules.filter(([, expression]) => {
    const matches = text.matchAll(new RegExp(expression.source, expression.flags + "g"));
    return [...matches].some(m => {
      const prefix = text.slice(Math.max(0, m.index! - 40), m.index);
      // Preserve "não liga" / "sem imagem", but reject negated positive symptoms.
      return !/\b(?:nao|nem|nunca)\s+(?:esta\s+|tem\s+|quero\s+|preciso\s+|e\s+)?$/.test(prefix);
    });
  }).map(([value]) => value));

const deviceRules: [EquipmentId, RegExp][] = [
  ["surface", /\bsurface\b/], ["pc", /\b(notebook|laptop|desktop|pc|computador|all-in-one)\b/],
  ["tv", /\b(tv|televisao)\b/], ["celular", /\b(celular|smartphone|tablet|iphone|ipad)\b/],
  ["som", /\b(receiver|amplificador|soundbar|aparelho de som|home theater)\b/],
  ["videogame", /\b(videogame|playstation|xbox|nintendo switch|console)\b/],
];
const pcSymptoms: [string, RegExp][] = [
  ["nao-liga-placa", /\b(nao liga|nao inicia|nao inicializa|sem boot|tela preta|sem video|sem imagem|cheiro de queimado)\b/],
  ["virus-lentidao", /\b(lentidao|lent[oa]s?|virus|malware)\b/],
  ["windows-sistema", /\b(tela azul|formatar|formatacao|erro no sistema|windows com erro)\b/],
  ["instalar-configurar", /\b(instalar|configurar) (?:um |o |a )?(programa|software|aplicativo)\b/],
  ["impressora-periferico", /\b(impressora|periferico)\b/],
  ["recuperar-arquivos", /\b(recuperar|recuperacao de) (arquivos|dados)\b/],
  ["trocar-componente", /\b(upgrade|trocar hd|trocar ssd|instalar ssd|mais ram|aumentar memoria|montar (?:um |o )?(?:pc|computador)|montagem (?:de |do )?(?:pc|computador))\b/],
  ["tela-teclado-bateria", /\b(tela (?:quebrada|trincada|rachada)|teclado|bateria)\b/],
];
const deviceSymptoms: Partial<Record<EquipmentId, [string, RegExp][]>> = {
  tv: [["nao-liga", /\bnao liga\b/], ["tela-escura-som", /\b(?:tela (?:escura|preta)|sem imagem).{0,25}\b(?:com som|tem som)\b/],
    ["sem-imagem", /\b(?:sem imagem|tela preta)\b/], ["tela-quebrada", /\btela (?:quebrada|trincada)\b/],
    ["linhas", /\b(?:linhas|listras)\b/], ["manchas", /\bmanchas\b/], ["sem-som", /\bsem som\b/]],
  celular: [["nao-liga", /\bnao liga\b/], ["molhou", /\b(?:molhou|liquido)\b/], ["caiu", /\b(?:caiu|queda)\b/],
    ["tela-quebrou", /\btela (?:quebrou|quebrada|trincada)\b/], ["tela-sem-imagem", /\b(?:sem imagem|tela preta)\b/],
    ["nao-carrega", /\bnao carrega\b/], ["bateria", /\bbateria descarrega\b/], ["reinicia-trava", /\b(?:reinicia|trava)\b/]],
  surface: [["nao-liga", /\bnao liga\b/], ["nao-carrega", /\bnao carrega\b/], ["tela-quebrada", /\btela (?:quebrada|trincada)\b/], ["teclado", /\bteclado\b/], ["superaquecimento", /\b(?:superaquece|esquenta)\b/]],
  som: [["nao-liga", /\bnao liga\b/], ["liga-sem-som", /\b(?:sem som|sem audio)\b/], ["ruido", /\b(?:ruido|chiado)\b/], ["desliga-sozinho", /\bdesliga sozinho\b/]],
  videogame: [["nao-liga", /\bnao liga\b/], ["sem-imagem", /\b(?:sem imagem|tela preta)\b/], ["superaquece", /\b(?:superaquece|esquenta)\b/], ["nao-le-disco", /\bnao le disco\b/], ["hdmi", /\bhdmi\b/]],
};
const serviceBySymptom: Record<string, string> = {
  "nao-liga-placa": "computador-nao-liga", "virus-lentidao": "computador-lento",
  "windows-sistema": "formatacao", "recuperar-arquivos": "recuperacao-de-dados",
  "trocar-componente": "upgrade-ssd-ram",
};

/** Map explicit statements and the already-existing local heuristic's evidence
 * into canonical catalog IDs. No separate scoring, routing or pricing engine. */
// A closed device vocabulary is shared by the Home and every other entry.
export const NAMED_OTHER_DEVICES = ["roteador", "modem", "impressora", "monitor", "scanner", "projetor", "nobreak"] as const;
export function extractNamedDevice(description: string) {
  const text = normalizeEntryText(sanitizeChatTranscript(description, 7200));
  return one(NAMED_OTHER_DEVICES.filter(name => new RegExp(`\\b${name}\\b`).test(text)));
}

export function extractExplicitTechnical(description: string, knownEquipment?: string, knownCustomerType?: string): FlatExtraction {
  // Redaction/projection also protects recognizers from names, streets and IDs.
  const text = technicalPrompt(description);
  const local = triage(text);
  const detected = deviceRules.filter(([, rule]) => rule.test(text)).map(([id]) => id);
  const equipment = one(detected) ?? (EQUIPMENTS.some(eq => eq.id === knownEquipment) ? knownEquipment as EquipmentId : detected.length === 0 && extractNamedDevice(description) ? "outro" : undefined);
  const data: FlatExtraction = { equipment };
  data.customerType = match(text, [
    ["business", /\b(?:para (?:a |uma |minha )?empresa|empresa precisa|na empresa|suporte empresarial|nosso escritorio)\b/],
    ["residential", /\b(?:para mim|uso pessoal|em casa|minha casa|residencial)\b/],
  ]);
  data.urgency = match(text, [
    ["72h", /\b(?:proximas 72 horas|tres dias uteis|ate tres dias uteis)\b/],
    ["semana", /\b(?:esta semana|nesta semana)\b/],
    ["sem-pressa", /\bsem pressa\b/],
  ]);
  // Numeric 72h cannot be confused with a phone/CEP: match a complete phrase.
  const raw = normalizeEntryText(sanitizeChatTranscript(description, 7200));
  if (/\b(?:em|nas proximas|ate)\s+72\s*(?:h|horas)\b/.test(raw) && !data.urgency) data.urgency = "72h";
  if (data.customerType === "business" || knownCustomerType === "business") {
    data.businessIntent = match(text, [
      ["recorrente", /\b(?:suporte|atendimento|manutencao) recorrente\b/],
      ["rede", /\b(?:rede|wifi|wi fi|roteador)\b/], ["dados", /\b(?:backup|recuperar arquivos|recuperacao de dados)\b/],
      ["remoto", /\bsuporte remoto\b/], ["pontual", /\b(?:problema pontual|atendimento avulso)\b/],
    ]);
    data.businessEngagement = match(text, [
      ["recurring_evaluation", /\brecorrente\b/], ["one_time", /\b(?:pontual|avulso)\b/],
    ]);
  }
  const eq = getEquipment(equipment ?? null);
  if (!eq) return data;
  const rules = equipment === "pc" ? pcSymptoms : deviceSymptoms[equipment!];
  data.symptom = rules ? match(text, rules) : undefined;
  if (equipment === "tv" && /\b(?:tela escura|tela preta|sem imagem).{0,25}\b(?:com som|tem som)\b/.test(text)) data.symptom = "tela-escura-som";
  // The existing rule detects electrical risk even when a precise symptom is unclear.
  if (local.urgency === "Crítica") {
    data.urgencia = "alta";
    if (equipment === "pc" && !data.symptom) data.symptom = "nao-liga-placa";
  } else if (data.symptom) {
    // Severity remains technical; never translate it into a booking window.
    if (/\b(nao liga|tela preta|sem imagem|nao inicia|nao consigo trabalhar)\b/.test(text)) data.urgencia = "alta";
    else if (/\b(?:melhorar|preventiv[ao]|upgrade)\b/.test(text)) data.urgencia = "baixa";
    else if (local.confidence > 0 || data.symptom !== "outro") data.urgencia = "media";
  }
  if (equipment === "pc") {
    data.tipo = match(text, [["notebook", /\b(?:notebook|laptop)\b/], ["desktop", /\bdesktop\b/], ["all-in-one", /\ball in one\b/]]);
    const intermittent = /\b(?:as vezes|volta a ligar|liga e desliga|liga mas desliga)\b/.test(text);
    const noPower = /\bnao liga\b/.test(text) && !/\bnao liga (?:a )?(?:tela|monitor)\b/.test(text);
    const noBoot = /\b(?:liga mas|liga e nao)\b.*\b(?:tela preta|nao inicia|sem imagem|sem video|nao inicializa|sistema)\b/.test(text);
    const normal = /\b(?:liga normalmente|liga e inicia|inicia normalmente|funciona normalmente)\b/.test(text);
    if (/\b(?:liga e desliga|liga mas desliga)\b/.test(text)) data.liga = "liga-desliga";
    else if (!intermittent && !normal && noBoot && !noPower) data.liga = "liga-nao-inicia";
    else if (!intermittent && noPower && !normal && !noBoot) data.liga = "nao-liga";
    else if (!intermittent && normal && !noPower && !noBoot) data.liga = "liga-normal";
    if (data.symptom) data.servicoSlug = serviceBySymptom[data.symptom];
    // Assembly is a known service, not an upgrade diagnosis. New builds do
    // not imply that a PC already powers on or that a quote was accepted.
    if (data.symptom === "trocar-componente" &&
        /\b(?:montar (?:um |o )?(?:pc|computador)|montagem (?:de |do )?(?:pc|computador))\b/.test(text)) {
      data.servicoSlug = "montagem-de-pc";
      if (!data.tipo && /\b(?:pc|computador) gamer\b/.test(text)) data.tipo = "desktop";
    }
  } else if (equipment === "celular") {
    data.tipo = match(text, [["celular", /\b(?:celular|smartphone|iphone)\b/], ["tablet", /\b(?:tablet|ipad)\b/]]);
  } else if (equipment === "tv") {
    data.tipo = match(text, [["qled", /\bqled\b/], ["oled", /\boled\b/], ["led", /\bled\b/], ["lcd", /\blcd\b/]]);
  } else if (equipment === "surface") {
    data.liga = match(text, [["nao", /\bnao liga\b/], ["sim", /\bliga normalmente\b/], ["as-vezes", /\bas vezes\b/]]);
  }
  return data;
}

export function resolveEntry(
  description: string, known: FlatExtraction, model: FlatExtraction = {},
  status: EntryStatus = "local", questionsAsked = 0, preset?: TriagePreset | null,
): ConversationalEntry {
  const explicit = extractExplicitTechnical(description, known.equipment, known.customerType);
  const candidates: Candidate[] = [
    { value: known, source: "confirmed" }, { value: explicit, source: "explicit" },
    { value: model, source: "ai" }, { value: preset ?? {}, source: "route" },
  ];
  const provenance: EntryProvenance = {};
  const pick = (key: keyof FlatExtraction, valid: (v: string) => boolean, path: string = key, compatible = (_: Candidate) => true) => {
    const candidate = candidates.find(c => {
      const v = c.value[key];
      return typeof v === "string" && valid(v) && compatible(c);
    });
    if (!candidate) return;
    provenance[path] = { source: candidate.source, confirmed: candidate.source === "confirmed" };
    return candidate.value[key];
  };
  const fields: Record<string, string> = {}, business: Record<string, string> = {};
  const technical: EntryTechnical = { fields, business };
  technical.customerType = pick("customerType", v => v === "residential" || v === "business", "customerType", c => c.source === "confirmed" || c.source === "explicit") as EntryTechnical["customerType"];
  technical.urgency = pick("urgency", v => URGENCY_OPTIONS.some(o => o.value === v), "urgency", c => c.source === "confirmed" || c.source === "explicit") as EntryTechnical["urgency"];
  technical.estimatedUrgency = pick("urgencia", v => ["baixa","media","alta"].includes(v), "estimatedUrgency") as EntryTechnical["estimatedUrgency"];
  if (triage(technicalPrompt(description)).urgency === "Crítica") {
    technical.estimatedUrgency = "alta";
    provenance.estimatedUrgency = { source: "derived", confirmed: false };
  }
  if (technical.customerType === "business") {
    const intent = pick("businessIntent", v => BUSINESS_INTENT_OPTIONS.some(o => o.value === v), "business.biz-intent");
    const engagement = pick("businessEngagement", v => BUSINESS_ENGAGEMENT_OPTIONS.some(o => o.value === v), "business.biz-engagement");
    if (intent) business["biz-intent"] = intent;
    if (engagement) business["biz-engagement"] = engagement;
    if (intent && engagement) {
      // Only the intent that explicitly requests remote can set a modality;
      // otherwise the canon requires a selection from eligible modes.
      const recommended = intent === "remoto" && getBusinessModalityValues(intent, engagement).some(o => o.value === "remoto") ? "remoto" : "orientacao";
      technical.modality = recommended;
      provenance.modality = { source: "derived", confirmed: false };
    }
  } else {
    const deviceCount = new Set(deviceRules.filter(([, r]) => r.test(technicalPrompt(description))).map(([id]) => id)).size;
    const equipment = pick("equipment", v => EQUIPMENTS.some(eq => eq.id === v), "equipment",
      c => deviceCount <= 1 || c.source === "confirmed") as EquipmentId | undefined;
    technical.equipment = equipment;
    const eq = getEquipment(equipment ?? null);
    const compatible = (c: Candidate) => !c.value.equipment || c.value.equipment === equipment;
    if (eq) {
      const named = equipment === "outro" ? extractNamedDevice(description) : undefined;
      if (named) {
        fields["equip-nome"] = named;
        provenance["fields.equip-nome"] = { source: "explicit", confirmed: false };
      }
      technical.symptom = pick("symptom", v => Boolean(eq.symptomField.options?.some(o => o.value === v)), "symptom", compatible);
      for (const field of ["liga","tipo"] as const) {
        const selected = pick(field, v => Boolean(eq.identityFields.find(f => f.id === field)?.options?.some(o => o.value === v)), `fields.${field}`, compatible);
        if (selected) fields[field] = selected;
      }
      const a: TriageAnswers = { ...EMPTY_ANSWERS, equipment: equipment ?? null, symptom: technical.symptom ?? null, fields };
      const event = getEventField(a);
      const text = technicalPrompt(description);
      const eventValue = match(text, [
        ["hoje", /\bhoje\b/], ["poucos-dias", /\bha poucos dias\b/], ["semanas", /\bha (?:algumas )?semanas\b/],
        ["meses", /\bha meses\b/], ["sempre", /\bsempre\b/], ["as-vezes", /\bas vezes\b/],
      ]);
      if (eventValue && event?.options?.some(o => o.value === eventValue) && !/\b(?:preciso|quero|atendimento|visita|coleta) (?:para |ate )?hoje\b/.test(text)) {
        fields.__event = eventValue;
        provenance["fields.__event"] = { source: "explicit", confirmed: false };
      }
      // No speculative route for missing PC power state when remote eligibility depends on it.
      if (eq.forcedRoute || (technical.symptom && (fields.liga || eq.symptomMeta[technical.symptom]?.route === "coleta"))) {
        technical.modality = determineServiceRoute(a);
        provenance.modality = { source: "derived", confirmed: false };
      }
      const category = pick("servicoSlug", v => /^[a-z0-9-]+$/.test(v), "category", c =>
        compatible(c) && (!c.value.symptom || c.value.symptom === technical.symptom));
      if (category) technical.category = category;
    }
  }
  if (technical.customerType === "business") {
    technical.purpose = business["biz-intent"];
    if (technical.purpose) provenance.purpose = provenance["business.biz-intent"];
  } else {
    technical.problem = getEquipment(technical.equipment ?? null)?.symptomField.options?.find(o => o.value === technical.symptom)?.label;
    technical.purpose = technical.symptom;
    technical.functioning = fields.liga;
    if (technical.problem) provenance.problem = { source: "derived", confirmed: false };
    if (technical.purpose) provenance.purpose = provenance.symptom;
    if (technical.functioning) provenance.functioning = provenance["fields.liga"];
  }
  const location = parseExplicitLocality(description);
  if (location.locality) for (const key of ["city","uf","ibge","neighborhood"] as const) {
    if (location.locality[key]) provenance[`locality.${key}`] = { source: key === "uf" || key === "ibge" ? "derived" : "explicit", confirmed: false };
  }
  return { version: ENTRY_VERSION, status, technical, ...location, provenance, questionsAsked };
}
