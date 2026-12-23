import { triage } from "../triage-engine.js";
import { parseExplicitLocality } from "../geoContext";
import { normalizeEntryText, technicalPrompt, sanitizeChatTranscript } from "./entryPrivacy";
import { ENTRY_VERSION, type ConversationalEntry, type EntryProvenance, type EntrySource, type EntryStatus, type EntryTechnical } from "./entryContract";
import { EQUIPMENTS, EMPTY_ANSWERS, getEquipment, BUSINESS_INTENT_OPTIONS, BUSINESS_ENGAGEMENT_OPTIONS,
  getBusinessModalityValues, BUSINESS_FIELDS, URGENCY_OPTIONS, type EquipmentId, type TriageAnswers } from "./triageConfig";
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
const matchesFor = <T extends string>(text: string, rules: readonly [T, RegExp][]) =>
  rules.filter(([, expression]) => {
    const matches = text.matchAll(new RegExp(expression.source, expression.flags + "g"));
    return [...matches].some(m => {
      const prefix = text.slice(Math.max(0, m.index! - 40), m.index);
      // Preserve "não liga" / "sem imagem", but reject negated positive symptoms.
      return !/\b(?:nao|nem|nunca)\s+(?:esta\s+|tem\s+|quero\s+|preciso\s+|e\s+)?$/.test(prefix);
    });
  }).map(([value]) => value);
const match = <T extends string>(text: string, rules: readonly [T, RegExp][]) => one(matchesFor(text, rules));

const deviceRules: [EquipmentId, RegExp][] = [
  ["surface", /\bsurface\b/], ["pc", /\b(notebooks?|note|laptop|desktop|pcs?|computadores|computador|microcomputador|all-in-one)\b/],
  ["tv", /\b(tv|televisao)\b/], ["celular", /\b(celular|smartphone|tablet|iphone|ipad)\b/],
  ["som", /\b(receiver|amplificador|soundbar|aparelho de som|home theater)\b/],
  ["videogame", /\b(videogame|playstation|xbox|nintendo switch|console)\b/],
];
// An explicit cleaning request is a service objective, not a thermal diagnosis.
const CLEANING_REQUEST = /(?:^|\b(?:quero|preciso|gostaria|agendar|solicitar|contratar|orcamento|fazer)\s+(?:(?:de|para|agendar|solicitar|contratar|fazer|uma?|a|o)\s+){0,4})(?:limpeza interna|troca (?:de|da) pasta termica|trocar (?:a )?pasta termica)\b/;
const DESKTOP_TYPE = /\b(?:desktop|pc convencional|computador convencional)\b/;
const pcSymptoms: [string, RegExp][] = [
  ["limpeza-interna", CLEANING_REQUEST],
  ["nao-liga-placa", /\b(nao liga|nao inicia|nao inicializa|nao da sinal de energia|sem sinal de energia|sem boot|tela preta|sem video|sem imagem|sem sinal de video|nao (?:da|apresenta|mostra|exibe|aparece) (?:imagem|video)|cheiro de queimado)\b/],
  ["virus-lentidao", /\b(lentidao|lent[oa]s?|virus|malware|engasga|engasgando|congelando|travando|travou|travam|congelou|demora muito)\b/],
  ["windows-sistema", /\b(tela azul|formatar|formatacao|erro no sistema|windows com erro|linux com erro|erro no windows|erro no linux|windows (?:fica )?(?:reinicia|reiniciando|reiniciou)|instalar (?:o )?(?:windows|linux|ubuntu|macos|sistema operacional))\b/],
  ["instalar-configurar", /\b(instalar|configurar) (?:um |o |a )?(programa|software|aplicativo)|\b(?:instalacao|configuracao) de (?:programa|software|aplicativo)\b/],
  ["impressora-periferico", /\b(impressora|periferico|mouse|webcam|nao imprime|impressao)\b/],
  ["recuperar-arquivos", /\b(recuperar|recuperacao de) (arquivos|dados)\b|\b(?:perdi|perda de|sumiram|desapareceu|perdeu) (?:os |meus )?(?:arquivos|dados)\b|\b(?:arquivos|dados) (?:apagados|perdidos|deletados|excluidos|corrompidos)\b/],
  ["montagem-de-pc", /\b(?:montar (?:um |o )?(?:pc|computador)|montagem (?:de |do )?(?:pc|computador))\b/],
  ["upgrade-componente", /\b(?:upgrade|mais (?:ram|memoria)|(?:aumentar|expandir|adicionar) (?:a )?(?:ram|memoria))\b/],
  ["trocar-componente", /\b(?:trocar|substituir) (?:o |a )?(?:hd|ssd|ram|memoria(?: ram)?|fonte|componente)\b|\binstalar (?:o |a )?(?:hd|ssd|memoria|fonte|componente)\b/],
  ["rede-wifi", /\b(?:wifi|wi fi|conexao|rede)\b/],
  ["tela-teclado-bateria", /\b(tela (?:quebrada|trincada|rachada)|teclado|bateria|nao carrega|nao esta carregando|sem carga)\b/],
  ["outro", /\b(?:superaquece|superaquecimento|superaquecendo|esquenta|esquentando|muito quente|manutencao preventiva|(?:hd|ssd|disco|armazenamento) (?:nao reconhece|nao reconhecido|nao detectado|com falha|falhando|sumiu|corrompido))\b/],
];
const deviceSymptoms: Partial<Record<EquipmentId, [string, RegExp][]>> = {
  rede: [["wifi-instavel", /\b(?:cai|caindo|falha|falhando|instavel|instabilidade|desconecta|nao conecta|sem conexao|sem acesso)\b/]],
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
// Preserve the distinction between a catalog symptom and a confirmed repair.
const NO_VIDEO = /\b(?:tela preta|sem (?:imagem|video|sinal de video)|nao (?:da|apresenta|mostra|exibe|aparece) (?:imagem|video))\b/;
function pcSymptomMatches(text: string) {
  const symptoms = matchesFor(text, pcSymptoms);
  // A stated expansion is not a replacement just because its action is installation.
  // Conflicting explicit replacement + upgrade remains ambiguous for clarification.
  if (symptoms.includes("upgrade-componente") && symptoms.includes("trocar-componente") &&
      !matchesFor(text, [["replacement", /\b(?:trocar|substituir) (?:o |a )?(?:hd|ssd|ram|memoria|fonte|componente)\b/]]).length) {
    symptoms.splice(symptoms.indexOf("trocar-componente"), 1);
  }
  // A restart is a symptom, not proof of a Windows or component fault.
  if (!symptoms.includes("windows-sistema") &&
      matchesFor(text, [["outro", /\b(?:reinicia|reiniciando|reiniciou|reinicios|reiniciacoes|desliga sozinho)\b/]]).length)
    symptoms.push("outro");
  return symptoms;
}
/** The single-device DTO cannot safely price every compound or delicate report.
 * This only blocks automatic pricing; it never determines a repair or a route. */
export function requiresManualScopeAssessment(report: string): boolean {
  const text = normalizeEntryText(sanitizeChatTranscript(report, 7200));
  if (!text) return false;
  const technical = technicalPrompt(text);
  if (pcSymptomMatches(technical).length > 1) return true;
  if (matchesFor(technical, deviceRules).length > 1) return true;
  const plural = /\b(?:dois|duas|tres|quatro|cinco|[2-9]\d*)\s+(?:computadores|notebooks|pcs|equipamentos|estacoes)\b/;
  if (plural.test(text)) return true;
  const printing = /\b(?:impressora|imprimir|impressao)\b/;
  const network = /\b(?:wi[ -]?fi|rede|internet)\b/;
  if (printing.test(text) && network.test(text)) return true;
  const liquid = /\b(?:molhou|molhad[oa]|liquido|derramei|derramou)\b/;
  const data = /\b(?:arquivos|dados|backup)\b/;
  const physical = /\b(?:falha fisica|nao liga|artefatos|queda|queimado)\b/;
  if (liquid.test(text) || (physical.test(text) && data.test(text))) return true;
  if (/\b(?:gamer|jogando|jogos)\b/.test(text) &&
      /\b(?:desliga|desligando|desligou|superaquece|superaquecimento|superaquecendo|temperatura elevada)\b/.test(text)) return true;
  return false;
}

const serviceBySymptom: Record<string, string> = {
  "nao-liga-placa": "computador-nao-liga", "virus-lentidao": "computador-lento",
  "recuperar-arquivos": "recuperacao-de-dados",
  "trocar-componente": "upgrade-ssd-ram",
  "upgrade-componente": "upgrade-ssd-ram",
  "montagem-de-pc": "montagem-de-pc",
  "rede-wifi": "redes-e-wifi",
};

/** Map explicit statements and the already-existing local heuristic's evidence
 * into canonical catalog IDs. No separate scoring, routing or pricing engine. */
// A closed device vocabulary is shared by the Home and every other entry.
export const NAMED_OTHER_DEVICES = ["roteador", "modem", "impressora", "monitor", "scanner", "projetor", "nobreak", "servidor"] as const;
export function extractNamedDevice(description: string) {
  const text = technicalPrompt(description);
  return one(NAMED_OTHER_DEVICES.filter(name => new RegExp(`\\b${name}\\b`).test(text)));
}

export function extractExplicitTechnical(description: string, knownEquipment?: string, knownCustomerType?: string): FlatExtraction {
  // Redaction/projection also protects recognizers from names, streets and IDs.
  const text = technicalPrompt(description);
  const local = triage(text);
  const detected = matchesFor(text, deviceRules);
  const sharedNetwork = detected.length === 0 && /\b(?:wifi|wi fi|rede)\b/.test(text) && /\b(?:todos|varios|varias)\s+(?:os |as )?(?:aparelhos|dispositivos)\b/.test(text);
  const equipment = one(detected) ?? (sharedNetwork ? "rede" : EQUIPMENTS.some(eq => eq.id === knownEquipment) ? knownEquipment as EquipmentId : detected.length === 0 && extractNamedDevice(description) ? "outro" : undefined);
  const data: FlatExtraction = { equipment };
  data.customerType = match(text, [
    ["business", /\b(?:para (?:a |uma |minha |nossa )?empresa|empresa precisa|na empresa|da (?:minha |nossa )?empresa|(?:backup|rede|manutencao preventiva|suporte|atendimento) empresarial|nosso servidor|nosso escritorio|para (?:minha |nossa |a )?(?:loja|comercio|consultorio|negocio)|pj)\b/],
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
      ["recorrente", /\b(?:suporte|atendimento|manutencao) (?:recorrente|mensal|periodic[ao])\b/],
      ["rede", /\b(?:rede|wifi|wi fi|roteador|cabeamento|ethernet|lan|switch)\b/], ["dados", /\b(?:backup|recuperar arquivos|recuperacao de dados)\b/],
      ["remoto", /\bsuporte remoto\b/], ["pontual", /\b(?:problema pontual|atendimento avulso)\b/],
    ]);
    // Explicit technical need outranks modality wording. Multiple technical
    // needs remain open for clarification rather than choosing arbitrarily.
    const specificIntents = matchesFor(text, [
      ["rede", /\b(?:rede|wifi|wi fi|roteador|cabeamento|ethernet|lan|switch)\b/],
      ["dados", /\b(?:backup|recuperar arquivos|recuperacao de dados)\b/],
    ]);
    if (specificIntents.length) data.businessIntent = one(specificIntents);
    else if (!data.businessIntent && /\b(?:servidor|servidores)\b/.test(text) &&
      /\b(?:problema|parou|caiu|falha|indisponivel|offline|nao funciona|sem acesso)\b/.test(text)) data.businessIntent = "pontual";
    data.businessEngagement = match(text, [
      ["recurring_evaluation", /\b(?:recorrente|mensal|periodic[ao])\b/], ["one_time", /\b(?:pontual|avulso)\b/],
    ]);
  }
  const eq = getEquipment(equipment ?? null);
  if (/\b(?:urgente|urgencia|emergencia|emergencial|imediatamente)\b/.test(text)) data.urgencia = "alta";
  if (!eq) return data;
  const rules = equipment === "pc" ? pcSymptoms : deviceSymptoms[equipment!];
  data.symptom = equipment === "pc" ? one(pcSymptomMatches(text)) : rules ? match(text, rules) : undefined;
  if (equipment === "tv" && /\b(?:tela escura|tela preta|sem imagem).{0,25}\b(?:com som|tem som)\b/.test(text)) data.symptom = "tela-escura-som";
  // The existing rule detects electrical risk even when a precise symptom is unclear.
  if (local.urgency === "Crítica") {
    data.urgencia = "alta";
    if (equipment === "pc" && !data.symptom) data.symptom = "nao-liga-placa";
  } else if (data.symptom && data.urgencia !== "alta") {
    // Severity remains technical; never translate it into a booking window.
    if (/\b(nao liga|tela preta|sem imagem|nao inicia|nao consigo trabalhar)\b/.test(text)) data.urgencia = "alta";
    else if (/\b(?:melhorar|preventiv[ao]|upgrade)\b/.test(text)) data.urgencia = "baixa";
    else if (local.confidence > 0 || data.symptom !== "outro") data.urgencia = "media";
  }
  if (equipment === "pc") {
    data.tipo = match(text, [["notebook", /\b(?:notebooks?|note|laptop)\b/], ["desktop", DESKTOP_TYPE], ["all-in-one", /\ball in one\b/]]);
    const intermittent = /\b(?:as vezes|volta a ligar|liga e desliga|liga mas desliga)\b/.test(text);
    const noPower = /\b(?:nao liga|nao da sinal de energia|sem sinal de energia)\b/.test(text) && !/\bnao liga (?:a )?(?:tela|monitor)\b/.test(text);
    const powered = /\b(?:liga|ligado|acende)\b/.test(text) && !noPower;
    const noBoot = powered && (NO_VIDEO.test(text) ||
      /\b(?:liga mas|liga e nao)\b.*\b(?:nao inicia|nao inicializa)\b/.test(text));
    const normal = /\b(?:ligam? normalmente|ligam? e iniciam?|iniciam? normalmente|funcionam? normalmente)\b/.test(text);
    if (/\b(?:liga e desliga|liga mas desliga)\b/.test(text)) data.liga = "liga-desliga";
    else if (!intermittent && !normal && noBoot && !noPower) data.liga = "liga-nao-inicia";
    else if (!intermittent && noPower && !normal && !noBoot) data.liga = "nao-liga";
    else if (!intermittent && normal && !noPower && !noBoot) data.liga = "liga-normal";
    if (data.symptom) data.servicoSlug = serviceBySymptom[data.symptom];
    if (data.symptom === "nao-liga-placa" && !noPower && (NO_VIDEO.test(text) || /\bnao liga (?:a )?(?:tela|monitor)\b/.test(text)))
      data.servicoSlug = data.tipo === "notebook" ? "manutencao-de-notebook" : "manutencao-de-computador";
    if (data.symptom === "windows-sistema" &&
      /\b(?:formatar|formatacao|instalar (?:o )?(?:windows|linux|ubuntu|macos|sistema operacional))\b/.test(text))
      data.servicoSlug = "formatacao";
    if (data.symptom === "limpeza-interna")
      data.servicoSlug = data.tipo === "notebook" ? "manutencao-de-notebook" : "manutencao-de-computador";
    if (data.symptom === "outro") {
      if (/\b(?:superaquece|superaquecimento|superaquecendo|esquenta|esquentando|muito quente|manutencao preventiva)\b/.test(text))
        data.servicoSlug = data.tipo === "notebook" ? "manutencao-de-notebook" : "manutencao-de-computador";
      // A storage failure describes a symptom, not proof of failure or a recovery request.
    }
    // Assembly is a known service, not an upgrade diagnosis. New builds do
    // not imply that a PC already powers on or that a quote was accepted.
    if (data.symptom === "montagem-de-pc" &&
        /\b(?:montar (?:um |o )?(?:pc|computador)|montagem (?:de |do )?(?:pc|computador))\b/.test(text)) {
      data.servicoSlug = /\bgamer\b/.test(text) ? "pc-gamer" : "montagem-de-pc";
      data.tipo ??= "desktop";
      delete data.liga;
    }
  } else if (equipment === "rede" && data.symptom) {
    data.servicoSlug = "redes-e-wifi";
  } else if (equipment === "celular") {
    data.tipo = match(text, [["celular", /\b(?:celular|smartphone|iphone)\b/], ["tablet", /\b(?:tablet|ipad)\b/]]);
  } else if (equipment === "tv") {
    data.tipo = match(text, [["qled", /\bqled\b/], ["oled", /\boled\b/], ["led", /\bled\b/], ["lcd", /\blcd\b/]]);
  } else if (equipment === "surface") {
    data.liga = match(text, [["nao", /\bnao liga\b/], ["sim", /\bliga normalmente\b/], ["as-vezes", /\bas vezes\b/]]);
  }
  return data;
}

// Corrections are applied only when the visitor explicitly marks a new version.
 // Keep the complete original transcript for the handoff; this projection is only
 // used for current classification. Unmarked multiple symptoms stay ambiguous.
const CORRECTION = /(?:^|[\n.!?;]\s*|,\s*)(?:na verdade|corrigindo|correcao|desculpa|errei|quis dizer|agora (?:outro|outra) problema|outro assunto)\b/gi;

function activeEvidence(description: string, known: FlatExtraction) {
  const normalized = normalizeEntryText(description);
  const markers = [...normalized.matchAll(CORRECTION)];
  // Normalization removes accents but may change offsets; use normalized text
  // only for analysis. The original text is retained by the caller.
  const marker = markers.at(-1);
  const earlier = marker ? normalized.slice(0, marker.index) : "";
  const active = marker ? normalized.slice(marker.index! + marker[0].length) : description;
  const prior = earlier ? extractExplicitTechnical(earlier, known.equipment, known.customerType) : {};
  const rawDevices = matchesFor(technicalPrompt(active), deviceRules);
  const current = extractExplicitTechnical(active, marker && extractNamedDevice(active) && !rawDevices.length ? undefined : known.equipment ?? prior.equipment, known.customerType ?? prior.customerType);
  const explicit = { ...current };
  const confirmed = { ...known };
  const equipmentChanged = Boolean(marker && current.equipment && current.equipment !== (known.equipment ?? prior.equipment));
  const profileChanged = Boolean(marker && current.customerType && current.customerType !== (known.customerType ?? prior.customerType));
  if (marker) {
    // New explicit correction supersedes an earlier confirmation, but an old
    // correction cannot supersede a newer selection made in a subsequent turn.
    const latestTurn = !active.includes("\n");
    if (latestTurn) {
      if (profileChanged) for (const key of ["equipment","symptom","liga","tipo","businessIntent","businessEngagement","servicoSlug"] as const) delete confirmed[key];
      if (equipmentChanged) for (const key of ["symptom","liga","tipo","servicoSlug"] as const) delete confirmed[key];
      for (const key of ["equipment","symptom","liga","tipo","customerType","urgency","businessIntent","businessEngagement"] as const) {
        if (current[key] && (key !== "equipment" || rawDevices.length || extractNamedDevice(active))) delete confirmed[key];
      }
    }
    explicit.customerType ??= prior.customerType;
    explicit.urgency ??= prior.urgency;
    if (!equipmentChanged && !profileChanged) {
      explicit.equipment ??= prior.equipment;
      explicit.tipo ??= prior.tipo;
      explicit.liga ??= prior.liga;
      // A correction of a nontechnical field is not a change of the problem.
      if (!current.symptom && !rawDevices.length && !extractNamedDevice(active)) {
        explicit.symptom = prior.symptom;
        explicit.servicoSlug = prior.servicoSlug;
      }
      explicit.businessIntent ??= prior.businessIntent;
      explicit.businessEngagement ??= prior.businessEngagement;
    }
  }
  return { active, earlier, explicit, confirmed, corrected: Boolean(marker), rawDevices, equipmentChanged, profileChanged };
}

/** Keep validated selections from the conversation after an explicit correction. */
export function reconcileConfirmedCorrection<T extends FlatExtraction>(description: string, known: T): T {
  return activeEvidence(description, known).confirmed as T;
}

export function resolveEntry(
  description: string, known: FlatExtraction, model: FlatExtraction = {},
  status: EntryStatus = "local", questionsAsked = 0, preset?: TriagePreset | null,
): ConversationalEntry {
  const evidence = activeEvidence(description, known);
  const { explicit, confirmed, active, earlier } = evidence;
  const activeText = technicalPrompt(active);
  const candidates: Candidate[] = [
    { value: confirmed, source: "confirmed" }, { value: explicit, source: "explicit" },
    { value: evidence.corrected ? {} : model, source: "ai" }, { value: evidence.corrected ? {} : preset ?? {}, source: "route" },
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
    // Reuse only evidence that fits existing business fields and options.
    const setBusiness = (id: string, value?: string) => {
      const field = Object.values(BUSINESS_FIELDS).find(f => f.id === id);
      if (!value || !field?.options || !value.split(",").every(v => field.options!.some(o => o.value === v))) return;
      business[id] = value;
      provenance[`business.${id}`] = { source: "explicit", confirmed: false };
    };
    const environmentRules: [string, RegExp][] = [
      ["servidor", /\bservidor(?:es)?\b/],
      ["nas", /\bnas\b(?= (?:central|backup|compartilhamento|indisponivel|offline|parou|da empresa))|\b(?:um|o|nosso) nas\b/],
      ["pc-central", /\b(?:pc|computador) central\b/],
      ["rede", /\b(?:rede|wifi|wi fi|roteador|cabeamento)\b/],
    ];
    const previousContext = !evidence.equipmentChanged && !evidence.profileChanged &&
      !/\b(?:outro|outra) (?:problema|assunto)\b/.test(activeText) ? technicalPrompt(earlier) : "";
    const environment = matchesFor(activeText, environmentRules);
    const oldEnvironment = matchesFor(previousContext, environmentRules);
    if (environment.length) setBusiness("biz-environment", environment.join(","));
    else if (oldEnvironment.length && !/\b(?:servidor|servidores|nas|rede|roteador|central)\b/.test(activeText))
      setBusiness("biz-environment", oldEnvironment.join(","));
    const impactRules: [string, RegExp][] = [
      ["empresa-toda", /\b(?:empresa (?:toda|inteira)|toda (?:a )?empresa|todos (?:os )?funcionarios|equipe inteira)\b/],
      ["algumas", /\b(?:algumas|varias) pessoas\b/],
      ["uma-pessoa", /\buma pessoa\b/],
      ["preventiva", /\b(?:manutencao|avaliacao) preventiva\b/],
    ];
    setBusiness("biz-impact", match(activeText, impactRules) ??
      (!/\b(?:pessoa|pessoas|empresa|equipe|preventiva|avaliacao)\b/.test(activeText) ? match(previousContext, impactRules) : undefined));
    if (intent && engagement) {
      const preferred = match(activeText, [
        ["remoto", /\b(?:atendimento remoto|suporte remoto|remotamente|a distancia)\b/],
        ["visita", /\b(?:atendimento presencial|visita presencial|visita tecnica)\b/],
        ["coleta", /\b(?:coleta e entrega|atendimento por coleta|coleta)\b/],
        ["orientacao", /\b(?:preciso|quero) de orientacao\b/],
      ]);
      if (preferred && getBusinessModalityValues(intent, engagement).some(o => o.value === preferred))
        setBusiness("biz-modality", preferred);
      // Preserve the legacy remote inference; every other modality must be explicitly selected or reported.
      const recommended = intent === "remoto" && getBusinessModalityValues(intent, engagement).some(o => o.value === "remoto") ? "remoto" : "orientacao";
      technical.modality = (business["biz-modality"] as EntryTechnical["modality"]) ?? recommended;
      provenance.modality = provenance["business.biz-modality"] ?? { source: "derived", confirmed: false };
    }
  } else {
    // A separate named device or multiple computer types can be a second
    // request. Do not associate its symptom arbitrarily with the first one.
    const named = extractNamedDevice(active);
    const namedCount = NAMED_OTHER_DEVICES.filter(name => new RegExp(`\\b${name}\\b`).test(activeText)).length;
    const distinctNamed = Boolean(named && evidence.rawDevices.length &&
      /\b(?:e (?:meu|minha|outro|outra)|tambem|alem de)\b/.test(activeText));
    const computerTypes = matchesFor(activeText, [["notebook", /\b(?:notebooks?|note|laptop)\b/], ["desktop", DESKTOP_TYPE]]);
    const deviceCount = new Set(evidence.rawDevices).size + Number(distinctNamed || computerTypes.length > 1) + (namedCount > 1 && !evidence.rawDevices.length ? namedCount : 0);
    const equipment = pick("equipment", v => EQUIPMENTS.some(eq => eq.id === v), "equipment",
      c => deviceCount <= 1 || c.source === "confirmed") as EquipmentId | undefined;
    technical.equipment = equipment;
    const eq = getEquipment(equipment ?? null);
    const compatible = (c: Candidate) => !c.value.equipment || c.value.equipment === equipment;
    if (eq) {
      const named = equipment === "outro" ? extractNamedDevice(active) : undefined;
      if (named) {
        fields["equip-nome"] = named;
        provenance["fields.equip-nome"] = { source: "explicit", confirmed: false };
      }
      const rules = equipment === "pc" ? pcSymptoms : deviceSymptoms[equipment!];
      const symptomConflict = equipment === "pc" && rules && new Set(pcSymptomMatches(activeText)).size > 1;
      technical.symptom = pick("symptom", v => Boolean(eq.symptomField.options?.some(o => o.value === v)), "symptom",
        c => compatible(c) && ((!symptomConflict && deviceCount <= 1) || c.source === "confirmed"));
      for (const field of ["liga","tipo"] as const) {
        const selected = pick(field, v => Boolean(eq.identityFields.find(f => f.id === field)?.options?.some(o => o.value === v)), `fields.${field}`, c => compatible(c) && (deviceCount <= 1 || c.source === "confirmed"));
        if (selected && !(field === "liga" && technical.symptom === "montagem-de-pc")) fields[field] = selected;
      }
      const a: TriageAnswers = { ...EMPTY_ANSWERS, equipment: equipment ?? null, symptom: technical.symptom ?? null, fields };
      const event = getEventField(a);
      const text = activeText;
      const eventValue = match(text, [
        ["hoje", /\bhoje\b/], ["poucos-dias", /\bha poucos dias\b/], ["semanas", /\bha (?:algumas )?semanas\b/],
        ["meses", /\bha meses\b/], ["sempre", /\bsempre\b/], ["as-vezes", /\bas vezes\b/],
      ]);
      if (eventValue && event?.options?.some(o => o.value === eventValue) && !/\b(?:preciso|quero|atendimento|visita|coleta|urgente|emergencial) (?:para |ate |pra )?hoje\b/.test(text)) {
        fields.__event = eventValue;
        provenance["fields.__event"] = { source: "explicit", confirmed: false };
      }
      // No speculative route for missing PC power state when remote eligibility depends on it.
      if (eq.forcedRoute || (technical.symptom && (fields.liga || eq.symptomMeta[technical.symptom]?.route === "coleta" || technical.symptom === "montagem-de-pc"))) {
        technical.modality = determineServiceRoute(a);
        provenance.modality = { source: "derived", confirmed: false };
      }
      const category = pick("servicoSlug", v => /^[a-z0-9-]+$/.test(v), "category", c =>
        compatible(c) && (!c.value.symptom || c.value.symptom === technical.symptom) &&
        !(c.value.servicoSlug === "formatacao" && explicit.symptom === "windows-sistema" && explicit.servicoSlug !== "formatacao"));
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
  const latestLocation = parseExplicitLocality(active);
  const location = latestLocation.locality || latestLocation.localityPending || !earlier
    ? latestLocation : parseExplicitLocality(earlier);
  if (location.locality) for (const key of ["city","uf","ibge","neighborhood"] as const) {
    if (location.locality[key]) provenance[`locality.${key}`] = { source: key === "uf" || key === "ibge" ? "derived" : "explicit", confirmed: false };
  }
  return { version: ENTRY_VERSION, status, technical, ...location, provenance, questionsAsked };
}
