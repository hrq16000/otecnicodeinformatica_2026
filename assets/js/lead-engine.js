/**
 * OTI — motor de contato opcional, sem framework ou requisições de rede.
 * Importar via ES module; o número comercial vem exclusivamente da configuração.
 * Não usar HTML de entrada como markup. Renderizar sempre com textContent.
 */
import { commercialConfig } from "../../config/commercial-policy.mjs";

export const SERVICES = Object.freeze({
  formatacao: "Formatação do computador",
  "suporte-tecnico-empresarial": "Manutenção de servidor / suporte empresarial",
  "redes-e-wifi": "Redes e Wi-Fi",
  "manutencao-de-computador": "Limpeza e manutenção de computador",
  "manutencao-de-notebook": "Manutenção de notebook",
  outro: "Outro problema de informática",
});
export const URGENCIES = Object.freeze({
  "72h": "Prioridade — avaliar disponibilidade",
  semana: "Esta semana",
  "sem-pressa": "Sem pressa",
});
export const MODALITIES = Object.freeze({
  orientacao: "A definir na triagem",
  remoto: "Suporte remoto",
  visita: "Visita técnica",
  coleta: "Coleta e entrega",
});

export const VISIT_OPTIONS = Object.freeze({
  [commercialConfig.presentialVisit.startingMinutes]:
    "Até " + commercialConfig.presentialVisit.startingTimeLabel,
  [commercialConfig.presentialVisit.maxMinutes]:
    commercialConfig.presentialVisit.timeLabel,
});

const DDD = new Set(
  "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(
    " ",
  ),
);
const TTL = 30 * 60 * 1000;
const DRAFT_PREFIX = "oti:lead-draft:v1:";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];
const contexts = new WeakSet();
const owns = (object, key) =>
  typeof key === "string" && Object.hasOwn(object, key);
const optional = (value, catalog) => (owns(catalog, value) ? value : "");

/** Sanitização de texto plano, não um sanitizador de HTML. */
export function sanitizeText(value, limit = 160) {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFC")
    .replace(
      /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,
      " ",
    )
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, Math.max(0, Math.min(1000, limit)));
}

function nationalDigits(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  const digits = raw.replace(/\D/g, "");
  if (
    raw.startsWith("+55") ||
    (digits.startsWith("55") && [12, 13].includes(digits.length))
  ) {
    return digits.slice(2);
  }
  return digits;
}

/** Mantém telefones fixos e móveis; não diminui números excessivos para um válido. */
export function maskBRPhone(value) {
  const digits = nationalDigits(value);
  if (!digits || digits.length > 11) return digits;
  if (digits.length <= 2)
    return "(" + digits + (digits.length === 2 ? ")" : "");
  const middle = digits.slice(2);
  const split = digits.length === 11 || middle[0] === "9" ? 5 : 4;
  return (
    "(" +
    digits.slice(0, 2) +
    ") " +
    middle.slice(0, split) +
    (middle.length > split ? "-" + middle.slice(split) : "")
  );
}

export function normalizeBRPhone(value) {
  if (typeof value !== "string" || !/^[\d\s()+.-]+$/.test(value)) return null;
  const digits = nationalDigits(value);
  const subscriber = digits.slice(2);
  if (!DDD.has(digits.slice(0, 2))) return null;
  if (!(/^9\d{8}$/.test(subscriber) || /^[2-5]\d{7}$/.test(subscriber)))
    return null;
  return "55" + digits;
}

/** Vinculação removível ao input, sem reformatar durante IME. */
export function bindPhoneMask(input) {
  const onInput = (event) => {
    if (event.isComposing) return;
    const original = input.value;
    const at = input.selectionStart;
    const next = maskBRPhone(original);
    if (next === original) return;
    const total = original.replace(/\D/g, "").length;
    const prefix = Math.max(0, total - nationalDigits(original).length);
    const before =
      at === null
        ? Infinity
        : Math.max(0, original.slice(0, at).replace(/\D/g, "").length - prefix);
    input.value = next;
    if (at !== null) {
      let position = next.length;
      if (before === 0) position = next.startsWith("(") ? 1 : 0;
      else {
        let count = 0;
        for (let i = 0; i < next.length; i += 1) {
          if (/\d/.test(next[i]) && ++count === before) {
            position = i + 1;
            break;
          }
        }
      }
      try {
        input.setSelectionRange(position, position);
      } catch {
        /* input sem seleção */
      }
    }
  };
  input.addEventListener("input", onInput);
  input.addEventListener("compositionend", onInput);
  onInput({});
  return () => {
    input.removeEventListener("input", onInput);
    input.removeEventListener("compositionend", onInput);
  };
}

/** Atribuição somente por valores previamente aprovados pelo integrador.
 * Slugs sintaticamente válidos ainda podem ser pessoais: não aceitar texto livre.
 */
export function createLeadContext({
  path,
  ctaId,
  search = "",
  allowedUtms = {},
}) {
  if (
    typeof path !== "string" ||
    !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(path) ||
    path.length > 160 ||
    typeof ctaId !== "string" ||
    !/^[a-z0-9_-]{1,64}$/.test(ctaId)
  ) {
    throw new Error("Contexto de página/CTA inválido.");
  }
  const utms = {};
  const params = new URLSearchParams(search);
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (
      value &&
      /^[a-zA-Z0-9_-]{1,64}$/.test(value) &&
      Array.isArray(allowedUtms[key]) &&
      allowedUtms[key].includes(value)
    ) {
      utms[key] = value;
    }
  }
  const context = Object.freeze({ path, ctaId, utms: Object.freeze(utms) });
  contexts.add(context);
  return context;
}

export function validateLead(raw = {}) {
  if (!raw || typeof raw !== "object") raw = {};
  const name = sanitizeText(raw.name, 80);
  const phoneText = typeof raw.phone === "string" ? raw.phone.trim() : "";
  const errors = {};
  if (
    typeof raw.name !== "string" ||
    raw.name.length > 80 ||
    name.length < 2 ||
    !/[\p{L}]/u.test(name) ||
    !/^[\p{L}\p{M} .’'-]+$/u.test(name) ||
    /[<>]/.test(raw.name)
  ) {
    errors.name = "Informe seu nome, sem símbolos ou dados adicionais.";
  }
  const phone = phoneText ? normalizeBRPhone(phoneText) : null;
  if (phoneText && !phone)
    errors.phone = "Informe DDD e telefone brasileiro válido.";
  const service = optional(raw.service, SERVICES);
  const urgency = optional(raw.urgency, URGENCIES);
  const modality = optional(raw.modality, MODALITIES);
  if (!service) errors.service = "Selecione o tipo de serviço.";
  if (!urgency) errors.urgency = "Selecione a prioridade.";
  if (!modality)
    errors.modality = "Selecione a modalidade ou a opção a definir.";
  const visitMinutes = modality === "visita" ? Number(raw.visitMinutes) : null;
  if (
    modality === "visita" &&
    ![
      commercialConfig.presentialVisit.startingMinutes,
      commercialConfig.presentialVisit.maxMinutes,
    ].includes(visitMinutes)
  ) {
    errors.visitMinutes = "Selecione o escopo de tempo da visita.";
  }
  const remoteCompatible =
    modality === "remoto" && raw.remoteCompatible === true;
  if (modality === "remoto" && !remoteCompatible) {
    errors.remoteCompatible =
      "Confirme que o equipamento liga, inicia e tem conexão estável; se não, escolha modalidade a definir.";
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: Object.freeze({
      name,
      phone,
      service,
      urgency,
      modality,
      visitMinutes,
      remoteCompatible,
    }),
  };
}

/** Referência da política vigente, nunca orçamento fechado ou promessa de solução. */
export function calculateQuickQuote(input = {}) {
  if (!input || typeof input !== "object") input = {};
  const c = commercialConfig;
  let value = null;
  let conditions =
    "Modalidade, compatibilidade e escopo serão avaliados antes de qualquer execução.";
  if (input.modality === "remoto" && input.remoteCompatible === true) {
    value = c.remoteSupport.priceValue;
    conditions = c.remoteSupport.billingRule;
  } else if (
    input.modality === "visita" &&
    input.visitMinutes === c.presentialVisit.startingMinutes
  ) {
    value = c.presentialVisit.startingPriceValue;
    conditions =
      c.presentialVisit.billingRule + " " + c.presentialVisit.travelPolicy;
  } else if (
    input.modality === "visita" &&
    input.visitMinutes === c.presentialVisit.maxMinutes
  ) {
    value = c.presentialVisit.priceValue;
    conditions =
      c.presentialVisit.billingRule + " " + c.presentialVisit.travelPolicy;
  } else if (input.modality === "coleta") {
    value = c.collection.minimumValue;
    conditions = c.policies.coleta + " " + c.collection.cancellationRule;
  }
  return Object.freeze({
    value,
    label:
      value === null
        ? "A definir após avaliação"
        : new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: c.currency,
          }).format(value),
    conditions,
    disclaimer: c.pricingDisclaimer + " " + c.policies.preAprovacao,
  });
}

function safeContext(context) {
  if (!context || !contexts.has(context))
    throw new Error("Contexto não autorizado.");
  return context;
}

export function prepareLeadReview(raw, context) {
  const validation = validateLead(raw);
  if (!validation.valid) return { ...validation, review: null };
  const lead = validation.value;
  const origin = safeContext(context);
  const quote = calculateQuickQuote(lead);
  const message = [
    "Olá! Gostaria de solicitar avaliação técnica.",
    "Nome: " + lead.name,
    lead.phone ? "Telefone para contato: +" + lead.phone : "",
    "Serviço: " + SERVICES[lead.service],
    "Prioridade: " + URGENCIES[lead.urgency],
    "Modalidade: " + MODALITIES[lead.modality],
    lead.visitMinutes
      ? "Escopo solicitado: " + lead.visitMinutes + " minutos"
      : "",
    lead.modality === "remoto"
      ? "Equipamento informado como ligado, com sistema iniciado e conexão estável."
      : "",
    "Referência: " + quote.label + " (sujeita à avaliação e aprovação prévia).",
    "Origem: " + origin.path + " · " + origin.ctaId,
    ...Object.entries(origin.utms).map(([key, value]) => key + ": " + value),
  ]
    .filter(Boolean)
    .join("\n");
  return {
    ...validation,
    review: Object.freeze({ lead, origin, quote, message }),
  };
}

/** Nenhum telefone padrão. Em OTI, usar somente VITE_WHATSAPP_NUMBER. */
export function configuredWhatsAppNumber(
  value = import.meta.env?.VITE_WHATSAPP_NUMBER,
) {
  return typeof value === "string" &&
    /^55\d{10,11}$/.test(value) &&
    normalizeBRPhone("+" + value) === value
    ? value
    : null;
}

/** Gerar somente na ação FINAL; não colocar URL com dados pessoais em HTML,
 * analytics, console, storage ou evento. Verifica se a revisão ainda corresponde.
 */
export function buildWhatsAppUrl({
  number,
  raw,
  context,
  review,
  reviewConfirmed,
}) {
  if (reviewConfirmed !== true || !review)
    throw new Error("Revisão explícita obrigatória.");
  const target = configuredWhatsAppNumber(number);
  if (!target) throw new Error("Canal de atendimento indisponível.");
  const current = prepareLeadReview(raw, context);
  if (!current.valid || current.review.message !== review.message)
    throw new Error("Revise novamente os dados alterados.");
  return (
    "https://wa.me/" +
    target +
    "/?text=" +
    encodeURIComponent(current.review.message)
  );
}

/** Rascunho minimizado. Nome/telefone nunca são gravados; retenção de escolhas
 * por rota/CTA, 30 min, sem cookies, telemetria ou acesso remoto.
 */
export function createLeadDraft(context, storage, now = Date.now) {
  const origin = safeContext(context);
  const key =
    DRAFT_PREFIX + encodeURIComponent(origin.path) + ":" + origin.ctaId;
  const getStorage = () => storage ?? globalThis.localStorage;
  const clear = () => {
    try {
      getStorage()?.removeItem(key);
    } catch {
      /* armazenamento indisponível */
    }
  };
  const categories = (raw) => {
    if (!raw || typeof raw !== "object") raw = {};
    const modality = optional(raw.modality, MODALITIES);
    return {
      service: optional(raw.service, SERVICES),
      urgency: optional(raw.urgency, URGENCIES),
      modality,
      visitMinutes:
        modality === "visita" &&
        [
          commercialConfig.presentialVisit.startingMinutes,
          commercialConfig.presentialVisit.maxMinutes,
        ].includes(Number(raw.visitMinutes))
          ? Number(raw.visitMinutes)
          : null,
      remoteCompatible: modality === "remoto" && raw.remoteCompatible === true,
    };
  };
  return Object.freeze({
    save(raw) {
      try {
        getStorage()?.setItem(
          key,
          JSON.stringify({ version: 1, savedAt: now(), ...categories(raw) }),
        );
      } catch {
        /* sem persistência */
      }
    },
    load() {
      try {
        const raw = JSON.parse(getStorage()?.getItem(key) ?? "null");
        if (!raw) return {};
        if (
          raw.version !== 1 ||
          !Number.isFinite(raw.savedAt) ||
          raw.savedAt > now() ||
          now() - raw.savedAt >= TTL
        ) {
          clear();
          return {};
        }
        return categories(raw);
      } catch {
        clear();
        return {};
      }
    },
    clear,
  });
}

/** Sem innerHTML; duração limitada, erros persistentes por padrão. */
export function showLeadToast(
  message,
  { type = "info", duration, document: doc = globalThis.document } = {},
) {
  if (!doc?.body) return () => {};
  if (!["success", "error", "info"].includes(type)) type = "info";
  let region = doc.getElementById("oti-lead-toasts");
  if (!region) {
    region = doc.createElement("div");
    region.id = "oti-lead-toasts";
    region.className = "oti-lead-toasts";
    region.setAttribute("aria-label", "Notificações de atendimento");
  }
  const surface = doc.querySelector("dialog.oti-lead-dialog[open]") || doc.body;
  if (region.parentElement !== surface) surface.append(region);
  const toast = doc.createElement("div");
  toast.className = "oti-lead-toast oti-lead-toast--" + type;
  const content = doc.createElement("div");
  content.setAttribute("role", type === "error" ? "alert" : "status");
  content.textContent = sanitizeText(message, 500);
  const close = doc.createElement("button");
  close.type = "button";
  close.className = "oti-lead-toast__close";
  close.setAttribute("aria-label", "Fechar notificação");
  close.textContent = "×";
  toast.append(content, close);
  let timer;
  const dismiss = () => {
    clearTimeout(timer);
    toast.remove();
    if (!region.children.length) region.remove();
  };
  close.addEventListener("click", dismiss);
  const ms =
    duration === 0 || (duration === undefined && type === "error")
      ? 0
      : Math.max(
          3000,
          Math.min(15000, Number.isFinite(duration) ? duration : 5000),
        );
  if (ms) {
    const bar = doc.createElement("span");
    bar.className = "oti-lead-toast__timer";
    bar.setAttribute("aria-hidden", "true");
    toast.style.setProperty("--oti-toast-duration", ms + "ms");
    toast.append(bar);
    timer = setTimeout(dismiss, ms);
    const pause = () => {
      clearTimeout(timer);
      toast.classList.add("oti-lead-toast--paused");
    };
    // Se o visitante interagir, manter a mensagem até fechar explicitamente.
    toast.addEventListener("pointerenter", pause, { once: true });
    toast.addEventListener("focusin", pause, { once: true });
  }
  region.append(toast);
  while (region.children.length > 3) {
    const oldest = region.firstElementChild;
    const button = oldest?.querySelector("button");
    if (button) button.click();
    else oldest?.remove();
  }
  return dismiss;
}

const FORM_FIELDS = [
  "name",
  "phone",
  "service",
  "urgency",
  "modality",
  "visitMinutes",
  "remoteCompatible",
];
const fieldOf = (form, field) => form.querySelector('[name="' + field + '"]');

export function readLeadForm(form) {
  return Object.fromEntries(
    FORM_FIELDS.map((field) => {
      const element = fieldOf(form, field);
      return [
        field,
        field === "remoteCompatible"
          ? element?.checked === true
          : (element?.value ?? ""),
      ];
    }),
  );
}

/** Reutilizável por um formulário HTML existente. Não envia nem navega. */
export function bindLeadForm(
  form,
  {
    context,
    draft = createLeadDraft(context),
    onReview,
    onChange,
    restoreDraft = true,
    defaultService = "",
  } = {},
) {
  safeContext(context);
  if (!form?.matches?.("form") || typeof onReview !== "function")
    throw new Error("Formulário ou callback de revisão inválido.");
  const formerNoValidate = form.noValidate;
  form.noValidate = true;
  if (restoreDraft) {
    const restored = draft.load();
    const initial = readLeadForm(form);
    for (const field of ["service", "urgency", "modality"]) {
      if (!initial[field] && restored[field] && fieldOf(form, field))
        fieldOf(form, field).value = restored[field];
    }
    if (
      restored.modality === readLeadForm(form).modality &&
      !initial.modality
    ) {
      if (restored.visitMinutes && fieldOf(form, "visitMinutes"))
        fieldOf(form, "visitMinutes").value = String(restored.visitMinutes);
      if (restored.remoteCompatible && fieldOf(form, "remoteCompatible"))
        fieldOf(form, "remoteCompatible").checked = true;
    }
  }
  // Explicit visitor data > valid saved choice > editorial default.
  // Do not prefill the service before loading the draft.
  const service = fieldOf(form, "service");
  if (service && !service.value && owns(SERVICES, defaultService))
    service.value = defaultService;
  const phone = fieldOf(form, "phone");
  const unmask = phone ? bindPhoneMask(phone) : () => {};
  let submitted = false;
  const renderErrors = (errors) => {
    for (const field of FORM_FIELDS) {
      const input = fieldOf(form, field);
      const message = errors[field] || "";
      if (input) {
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
      const error = form.querySelector('[data-lead-error="' + field + '"]');
      if (error) error.textContent = message;
    }
  };
  const notify = () => {
    const raw = readLeadForm(form);
    draft.save(raw);
    const validation = validateLead(raw);
    if (submitted) renderErrors(validation.errors);
    onChange?.(raw, calculateQuickQuote(validation.value));
  };
  const submit = (event) => {
    event.preventDefault();
    submitted = true;
    const result = prepareLeadReview(readLeadForm(form), context);
    renderErrors(result.errors);
    if (!result.valid) {
      const first = FORM_FIELDS.find((field) => result.errors[field]);
      fieldOf(form, first)?.focus();
      showLeadToast("Revise os campos indicados antes de continuar.", {
        type: "error",
        document: form.ownerDocument,
      });
      return;
    }
    onReview(result.review);
  };
  form.addEventListener("input", notify);
  form.addEventListener("change", notify);
  form.addEventListener("submit", submit);
  onChange?.(
    readLeadForm(form),
    calculateQuickQuote(validateLead(readLeadForm(form)).value),
  );
  return Object.freeze({
    read: () => readLeadForm(form),
    clearDraft: draft.clear,
    destroy() {
      unmask();
      form.noValidate = formerNoValidate;
      form.removeEventListener("input", notify);
      form.removeEventListener("change", notify);
      form.removeEventListener("submit", submit);
    },
  });
}
