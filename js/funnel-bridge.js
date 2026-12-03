import { GUIDANCE, SERVICOS_IA, URGENCIES } from "../src/lib/diagnosticoCatalogo.js";

// Configuração editável na fonte única do projeto (.env), somente dígitos E.164.
// Não adicionar número literal ou fallback de outra marca aqui.
export const WHATSAPP_NUMBER = import.meta.env?.VITE_WHATSAPP_NUMBER ?? "";
export const STORAGE_KEY = "triage_lead";
export const DIAGNOSIS_EVENT = "ai:diagnostico-concluido";
const TTL_MS = 30 * 60 * 1000;
const states = new WeakMap();

const SYMPTOMS = Object.freeze({
  "computador-lento": "virus-lentidao",
  "computador-nao-liga": "nao-liga-placa",
  "remocao-de-virus": "virus-lentidao",
  formatacao: "windows-sistema",
  "recuperacao-de-dados": "recuperar-arquivos",
  "upgrade-ssd-ram": "trocar-componente",
  "conserto-placa": "nao-liga-placa",
});

export function suggestedSymptomId(serviceId) {
  return Object.hasOwn(SYMPTOMS, serviceId) ? SYMPTOMS[serviceId] : undefined;
}

// Projeção fechada: ignorar nome, preço, resumo e sintoma livre recebidos no evento.
function project(value, path, now, restored = false) {
  if (!value || typeof value !== "object" ||
    typeof value.servicoId !== "string" || !Object.hasOwn(SERVICOS_IA, value.servicoId) ||
    !URGENCIES.includes(value.urgencia) ||
    !["ia", "local"].includes(value.source)) return null;
  const timestamp = restored ? value.timestamp : now;
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0 ||
    timestamp > now || now - timestamp > TTL_MS ||
    (restored && (value.version !== 1 || value.originPath !== path))) return null;
  return {
    version: 1, servicoId: value.servicoId, urgencia: value.urgencia,
    source: value.source, timestamp, originPath: path,
  };
}

export function validateTriageLead(value, path, now = Date.now()) {
  return project(value, path, now, true);
}

export function clearTriageLead(host) {
  const state = states.get(host);
  if (state) state.memory = null;
  try { host.sessionStorage.removeItem(STORAGE_KEY); } catch { /* storage blocked */ }
}

// Idempotente, apenas no navegador, sem consulta de rede nem DOM na importação.
export function installFunnelBridge(host) {
  if (states.has(host)) return;
  const state = { memory: null };
  states.set(host, state);
  host.addEventListener(DIAGNOSIS_EVENT, (event) => {
    const lead = project(event.detail, host.location.pathname, Date.now());
    if (!lead) { clearTriageLead(host); return; }
    state.memory = lead;
    try { host.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lead)); } catch { /* memory fallback */ }
  });
}

export function readTriageLead(host) {
  const path = host.location.pathname;
  const memory = validateTriageLead(states.get(host)?.memory, path);
  if (memory) return memory;
  try {
    const raw = host.sessionStorage.getItem(STORAGE_KEY);
    const lead = raw ? validateTriageLead(JSON.parse(raw), path) : null;
    if (raw && !lead) clearTriageLead(host);
    return lead;
  } catch { clearTriageLead(host); return null; }
}

export function leadSummary(lead) {
  if (!lead || !Object.hasOwn(SERVICOS_IA, lead.servicoId)) return "";
  return `Sugestão preliminar: ${SERVICOS_IA[lead.servicoId]}. ${GUIDANCE[lead.servicoId].cause} Confirmação após avaliação técnica.`;
}

// Para um formulário inline EXPLICITAMENTE associado à triagem. Não clicar
// radios nem enviar o formulário; preservar qualquer escolha/edição existente.
// O modal React usa seus próprios setters e a mesma correspondência de catálogo.
export function syncInlineForm(host, lead) {
  lead = validateTriageLead(lead, host.location.pathname);
  if (!lead) return false;
  const section = host.document.querySelector('[data-triage-form="inline"]');
  if (!section) return false;
  let compatible = true;
  const select = section.querySelector('select[data-triage-service], select[name="servico"], select[name="service"], select[name="servicoId"], select[name="servico_id"], select#servico, select#servicoId');
  if (select && !select.disabled && !select.value && Array.from(select.options).some((o) => !o.disabled && o.value === lead.servicoId)) {
    select.value = lead.servicoId;
    select.dispatchEvent(new host.Event("change", { bubbles: true }));
  }
  if (select) compatible = select.value === lead.servicoId;
  else {
    const radios = Array.from(section.querySelectorAll('input[type="radio"][data-triage-service], input[type="radio"][name="servico"], input[type="radio"][name="service"], input[type="radio"][name="servicoId"], input[type="radio"][name="servico_id"]'));
    const radio = radios.find((r) => !r.disabled && r.value === lead.servicoId);
    if (radio && !radios.some((r) => r.checked && r.name === radio.name)) {
      radio.checked = true;
      radio.dispatchEvent(new host.Event("change", { bubbles: true }));
    }
    if (radios.length) compatible = radios.some((r) => r.checked && r.value === lead.servicoId);
  }
  const observation = section.querySelector('textarea[data-triage-observation], textarea[name="observacao"], textarea[name="sintoma"], textarea[name="notes"], textarea[name="symptom"], textarea[name="observacoes"], textarea#observacao, textarea#sintoma');
  if (compatible && observation && !observation.disabled && !observation.readOnly && !observation.value.trim()) {
    observation.value = leadSummary(lead);
    observation.dispatchEvent(new host.Event("input", { bubbles: true }));
    observation.dispatchEvent(new host.Event("change", { bubbles: true }));
  }
  try {
    const reduced = host.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    section.scrollIntoView?.({ behavior: reduced ? "auto" : "smooth", block: "start" });
  } catch { /* optional scrolling */ }
  return true;
}

// Somente com sintoma de catálogo confirmado, modalidade/preço do motor
// canônico (nunca preço do evento). O contexto é composto no funil.
export function buildDiagnosisMessage(lead, context) {
  if (!lead || !Object.hasOwn(SERVICOS_IA, lead.servicoId) ||
    !URGENCIES.includes(lead.urgencia) || !Number.isSafeInteger(lead.timestamp) ||
    typeof context?.symptomLabel !== "string" || !context.symptomLabel ||
    typeof context.estimate !== "string" || !context.estimate ||
    !["visita", "remoto", "coleta", "orientacao"].includes(context.route)) return "";
  const opening = {
    visita: "Gostaria de agendar o diagnóstico presencial.",
    remoto: "Gostaria de agendar o atendimento remoto.",
    coleta: "Gostaria de agendar a avaliação com coleta e entrega.",
    orientacao: "Gostaria de confirmar a modalidade de atendimento.",
  }[context.route];
  if (!opening) return "";
  return [
    "🛠️ *Solicitação de Atendimento - O Técnico de Informática*",
    `• *Sintoma:* ${context.symptomLabel}`,
    `• *${lead.source === "ia" ? "Diagnóstico IA" : "Diagnóstico local"}:* ${SERVICOS_IA[lead.servicoId]} (preliminar)`,
    `• *Urgência:* ${lead.urgencia} (sugerida)`,
    `• *Estimativa:* ${context.estimate}`,
    `• *Protocolo:* #${lead.timestamp}`,
    opening,
  ].join("\n");
}

// Gerar link somente no botão final após ciência explícita da prévia.
// Nenhum href público é modificado, e nenhum clique/envio é efetuado aqui.
export function buildReviewedWhatsAppUrl(message, reviewed, number = WHATSAPP_NUMBER) {
  if (reviewed !== true || typeof message !== "string" || !message.trim() ||
    typeof number !== "string" || !/^\d{12,15}$/.test(number)) return null;
  const url = new URL(`https://wa.me/${number}`);
  url.searchParams.set("text", message);
  return url;
}
