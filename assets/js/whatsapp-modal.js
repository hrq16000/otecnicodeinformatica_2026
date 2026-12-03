/**
 * OTI — widget opcional, sem framework. No portal existente, preserva o
 * funil canônico e não injeta um segundo botão flutuante. O dialog local
 * é reservado a uma superfície isolada explicitamente autorizada.
 */
import {
  SERVICES,
  URGENCIES,
  MODALITIES,
  VISIT_OPTIONS,
  bindLeadForm,
  buildWhatsAppUrl,
  configuredWhatsAppNumber,
  createLeadContext,
  createLeadDraft,
  showLeadToast,
} from "./lead-engine.js";

const FLOAT_ID = "oti-lead-float";
const DIALOG_ID = "oti-lead-dialog";
const STYLE_ID = "oti-lead-styles";
const FLOAT_SELECTOR =
  '[data-testid="whatsapp-float"], [data-cta-location="float"]';

function hasCanonicalFunnel(doc, win) {
  const host = win.location.hostname.toLowerCase();
  return (
    host === "otecnicodeinformatica.com.br" ||
    host.endsWith(".otecnicodeinformatica.com.br") ||
    Boolean(
      doc.querySelector(
        '[data-wa-funnel="required"], [data-triage="1"], ' + FLOAT_SELECTOR,
      ),
    ) ||
    Boolean(
      win.__waFunnelBridgeReady ||
      win.__waFunnelBootstrapReady ||
      win.__waFunnelQueue,
    )
  );
}

function make(doc, tag, text, attributes = {}) {
  const element = doc.createElement(tag);
  if (text !== undefined) element.textContent = text;
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, String(value));
  return element;
}

function button(doc, label, primary = false, type = "button") {
  return make(doc, "button", label, {
    type,
    class: "oti-lead-button" + (primary ? " oti-lead-button--primary" : ""),
  });
}

function ensureStyles(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  doc.head.append(
    make(doc, "link", undefined, {
      id: STYLE_ID,
      rel: "stylesheet",
      href: new URL("../css/lead-toasts.css", import.meta.url).href,
    }),
  );
}

function formField(doc, name, label, input) {
  const wrapper = make(doc, "div", undefined, { class: "oti-lead-field" });
  const id = "oti-lead-" + name;
  input.id = id;
  input.name = name;
  input.setAttribute("aria-describedby", id + "-error");
  wrapper.append(
    make(doc, "label", label, { for: id }),
    input,
    make(doc, "span", "", {
      id: id + "-error",
      class: "oti-lead-inline-error",
      "data-lead-error": name,
    }),
  );
  return wrapper;
}

function select(doc, catalog, placeholder) {
  const element = make(doc, "select", undefined, { required: "" });
  element.append(make(doc, "option", placeholder, { value: "" }));
  for (const [key, label] of Object.entries(catalog))
    element.append(make(doc, "option", label, { value: key }));
  return element;
}

/** O integrador define uma rota pública estática e CTA exclusivo, nunca
 * captura slugs de usuários/OS. Não usa analytics, cookies ou rede.
 */
export function mountWhatsAppModal({
  path,
  ctaId = "lead_emergencia",
  mode = "canonical",
  defaultService = "",
  initialValues = {},
  allowedUtms = {},
  number,
  document: doc = globalThis.document,
  navigate,
} = {}) {
  if (!doc?.body || !doc.defaultView || doc.getElementById(FLOAT_ID))
    return null;
  const win = doc.defaultView;
  if (
    win.location.pathname !== path ||
    !["canonical", "standalone"].includes(mode)
  )
    return null;
  const context = createLeadContext({
    path,
    ctaId,
    allowedUtms,
    search: win.location.search,
  });
  const existingCanonical = hasCanonicalFunnel(doc, win);
  if (doc.querySelector(FLOAT_SELECTOR)) return null;
  // Nunca substituir a triagem instalada nem abrir um caminho alternativo no domínio OTI.
  if (
    (mode === "standalone" && existingCanonical) ||
    (mode === "canonical" && !existingCanonical)
  )
    return null;
  const target =
    mode === "standalone" ? configuredWhatsAppNumber(number) : null;
  if (mode === "standalone" && !target) return null;

  ensureStyles(doc);
  const serviceLabel = Object.hasOwn(SERVICES, defaultService)
    ? SERVICES[defaultService]
    : "";
  const contextualMessage =
    "Contexto: atendimento prioritário na página " +
    context.path +
    (serviceLabel ? ". Serviço de interesse: " + serviceLabel : "") +
    ". Compatibilidade, modalidade e disponibilidade precisam de confirmação.";
  const trigger = make(doc, "button", "Solicitar atendimento", {
    id: FLOAT_ID,
    class: "oti-lead-float",
    type: "button",
    "data-cta-location": context.ctaId,
    "data-wa-funnel": "required",
    "data-wa-message": contextualMessage,
    "aria-haspopup": "dialog",
  });
  doc.body.append(trigger);

  if (mode === "canonical") {
    const open = () => {
      if (win.location.pathname !== path) return;
      // O bootstrap SSR já captura o botão required enquanto não hidratado.
      // Não gerar uma segunda abertura lógica durante esse período.
      if (
        doc.documentElement.dataset.hydrated !== "1" &&
        Array.isArray(win.__waFunnelQueue) &&
        !win.__waFunnelBridgeReady &&
        !win.__waFunnelBootstrapReady
      )
        return;
      win.dispatchEvent(
        new win.CustomEvent("wa-funnel:open", {
          detail: {
            location: context.ctaId,
            message: contextualMessage,
            trigger,
          },
        }),
      );
    };
    trigger.addEventListener("click", open);
    return {
      destroy() {
        trigger.removeEventListener("click", open);
        trigger.remove();
      },
    };
  }

  const dialog = make(doc, "dialog", undefined, {
    id: DIALOG_ID,
    class: "oti-lead-dialog",
    "aria-labelledby": "oti-lead-title",
    "aria-describedby": "oti-lead-description",
  });
  if (typeof dialog.showModal !== "function") {
    trigger.remove();
    return null; // sem dialog acessível, não abrir um canal alternativo
  }
  trigger.setAttribute("aria-controls", DIALOG_ID);
  trigger.setAttribute("aria-expanded", "false");

  const header = make(doc, "header", undefined, { class: "oti-lead-header" });
  const title = make(doc, "h2", "Solicitar avaliação técnica", {
    id: "oti-lead-title",
  });
  const close = button(doc, "Fechar");
  header.append(title, close);
  const description = make(
    doc,
    "p",
    "Conte o necessário para avaliar seu atendimento. Prioridade não confirma horário, disponibilidade ou resolução.",
    { id: "oti-lead-description", class: "oti-lead-muted" },
  );
  const privacy = make(
    doc,
    "p",
    "Não informe senhas ou documentos. Somente escolhas e condições de serviço, prioridade e modalidade ficam no rascunho local por 30 minutos; nome e telefone ficam apenas nesta tela.",
    { class: "oti-lead-muted" },
  );
  const form = make(doc, "form");
  const name = make(doc, "input", undefined, {
    type: "text",
    autocomplete: "name",
    maxlength: 80,
    required: "",
  });
  const phone = make(doc, "input", undefined, {
    type: "tel",
    inputmode: "tel",
    autocomplete: "tel",
    placeholder: "(XX) XXXXX-XXXX",
  });
  const service = select(doc, SERVICES, "Selecione o serviço");
  const urgency = select(doc, URGENCIES, "Selecione a prioridade");
  const modality = select(
    doc,
    MODALITIES,
    "Selecione como prefere o atendimento",
  );
  const visit = select(doc, VISIT_OPTIONS, "Selecione o escopo de tempo");
  const visitField = formField(doc, "visitMinutes", "Escopo da visita", visit);
  const remote = make(doc, "input", undefined, {
    type: "checkbox",
    name: "remoteCompatible",
    id: "oti-lead-remoteCompatible",
    "aria-describedby": "oti-lead-remoteCompatible-error",
  });
  const remoteField = make(doc, "div", undefined, { class: "oti-lead-field" });
  const remoteLabel = make(doc, "label", undefined, {
    class: "oti-lead-checkbox",
    for: remote.id,
  });
  remoteLabel.append(
    remote,
    doc.createTextNode(
      "Confirmo que o equipamento liga, inicia e tem conexão estável à internet.",
    ),
  );
  remoteField.append(
    remoteLabel,
    make(doc, "span", "", {
      id: "oti-lead-remoteCompatible-error",
      class: "oti-lead-inline-error",
      "data-lead-error": "remoteCompatible",
    }),
  );
  const quote = make(doc, "div", undefined, {
    class: "oti-lead-quote",
    role: "status",
  });
  const formActions = make(doc, "div", undefined, {
    class: "oti-lead-actions",
  });
  const reviewButton = button(doc, "Revisar solicitação", true, "submit");
  const clear = button(doc, "Limpar rascunho");
  formActions.append(reviewButton, clear);
  form.append(
    formField(doc, "name", "Seu nome", name),
    formField(doc, "phone", "Telefone (opcional)", phone),
    formField(doc, "service", "Tipo de serviço", service),
    formField(doc, "urgency", "Prioridade", urgency),
    formField(doc, "modality", "Modalidade", modality),
    visitField,
    remoteField,
    quote,
    formActions,
  );
  // Valores já fornecidos explicitamente pelo integrador têm prioridade.
  name.value = typeof initialValues.name === "string" ? initialValues.name : "";
  phone.value =
    typeof initialValues.phone === "string" ? initialValues.phone : "";
  service.value = Object.hasOwn(SERVICES, initialValues.service)
    ? initialValues.service
    : Object.hasOwn(SERVICES, defaultService)
      ? defaultService
      : "";
  urgency.value = Object.hasOwn(URGENCIES, initialValues.urgency)
    ? initialValues.urgency
    : "";
  modality.value = Object.hasOwn(MODALITIES, initialValues.modality)
    ? initialValues.modality
    : "";
  visit.value =
    typeof initialValues.visitMinutes === "number"
      ? String(initialValues.visitMinutes)
      : "";
  remote.checked = initialValues.remoteCompatible === true;

  const reviewPanel = make(doc, "section", undefined, {
    class: "oti-lead-review",
    hidden: "",
  });
  const reviewTitle = make(doc, "h3", "Confira os dados antes de continuar", {
    tabindex: "-1",
  });
  const message = make(doc, "pre", undefined, { class: "oti-lead-message" });
  const terms = make(
    doc,
    "p",
    "A mensagem abaixo só será encaminhada ao WhatsApp na confirmação final.",
    { class: "oti-lead-muted" },
  );
  const confirmation = make(doc, "input", undefined, {
    type: "checkbox",
    id: "oti-lead-confirm",
  });
  const confirmationLabel = make(doc, "label", undefined, {
    class: "oti-lead-checkbox",
    for: confirmation.id,
  });
  confirmationLabel.append(
    confirmation,
    doc.createTextNode("Revisei os dados e quero abrir o WhatsApp."),
  );
  const reviewError = make(doc, "p", "", {
    role: "alert",
    class: "oti-lead-inline-error",
  });
  const reviewActions = make(doc, "div", undefined, {
    class: "oti-lead-actions",
  });
  const edit = button(doc, "Editar dados");
  const send = button(doc, "Abrir WhatsApp após revisão", true);
  send.disabled = true;
  reviewActions.append(edit, send);
  reviewPanel.append(
    reviewTitle,
    message,
    terms,
    confirmationLabel,
    reviewError,
    reviewActions,
  );
  dialog.append(header, description, privacy, form, reviewPanel);
  doc.body.append(dialog);

  let activeReview = null;
  // Usar o storage da janela deste documento, inclusive em embeds; os
  // acessos são tratados pelo motor quando o usuário bloqueia persistência.
  const draft = createLeadDraft(context, {
    getItem: (key) => win.localStorage.getItem(key),
    setItem: (key, value) => win.localStorage.setItem(key, value),
    removeItem: (key) => win.localStorage.removeItem(key),
  });
  const backToForm = () => {
    activeReview = null;
    confirmation.checked = false;
    send.disabled = true;
    message.textContent = "";
    reviewError.textContent = "";
    reviewPanel.hidden = true;
    form.hidden = false;
  };
  const binding = bindLeadForm(form, {
    context,
    draft,
    onChange(raw, estimate) {
      const isVisit = raw.modality === "visita";
      const isRemote = raw.modality === "remoto";
      visitField.hidden = !isVisit;
      visit.disabled = !isVisit;
      remoteField.hidden = !isRemote;
      remote.disabled = !isRemote;
      // Não reutilizar confirmação de uma modalidade que foi abandonada.
      if (!isVisit) visit.value = "";
      if (!isRemote) remote.checked = false;
      const text =
        "Referência de atendimento: " +
        estimate.label +
        "\n" +
        estimate.conditions +
        "\n" +
        estimate.disclaimer;
      if (quote.textContent !== text) quote.textContent = text;
    },
    onReview(review) {
      activeReview = review;
      confirmation.checked = false;
      send.disabled = true;
      message.textContent = review.message;
      reviewError.textContent = "";
      form.hidden = true;
      reviewPanel.hidden = false;
      reviewTitle.focus();
    },
  });

  const open = () => {
    if (win.location.pathname !== path) return;
    if (hasCanonicalFunnel(doc, win)) {
      // Não há passagem silenciosa de dados nem um segundo widget no portal.
      // O próprio botão local tem o atributo required; ignorá-lo nesta checagem.
      const canonicalOther =
        Boolean(
          doc.querySelector(
            '[data-wa-funnel="required"]:not(#' +
              FLOAT_ID +
              "), " +
              FLOAT_SELECTOR +
              ', [data-triage="1"]',
          ),
        ) ||
        Boolean(
          win.__waFunnelBridgeReady ||
          win.__waFunnelBootstrapReady ||
          win.__waFunnelQueue,
        );
      if (canonicalOther) {
        trigger.remove();
        return;
      }
    }
    if (!dialog.open) {
      backToForm();
      dialog.showModal();
      trigger.setAttribute("aria-expanded", "true");
      name.focus();
    }
  };
  trigger.addEventListener("click", open);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    backToForm();
    trigger.setAttribute("aria-expanded", "false");
    if (trigger.isConnected) trigger.focus();
  });
  edit.addEventListener("click", () => {
    backToForm();
    name.focus();
  });
  confirmation.addEventListener("change", () => {
    send.disabled = !confirmation.checked;
  });
  clear.addEventListener("click", () => {
    form.reset();
    name.value = "";
    phone.value = "";
    service.value = "";
    urgency.value = "";
    modality.value = "";
    visit.value = "";
    remote.checked = false;
    form.dispatchEvent(new win.Event("input", { bubbles: true }));
    binding.clearDraft();
    showLeadToast("Rascunho removido.", { type: "success", document: doc });
    name.focus();
  });
  send.addEventListener("click", () => {
    if (!activeReview || !confirmation.checked) return;
    if (
      win.location.pathname !== path ||
      doc.querySelector(
        '[data-wa-funnel="required"]:not(#' +
          FLOAT_ID +
          "), " +
          FLOAT_SELECTOR +
          ', [data-triage="1"]',
      ) ||
      win.__waFunnelBridgeReady ||
      win.__waFunnelBootstrapReady ||
      win.__waFunnelQueue
    ) {
      reviewError.textContent =
        "O contexto mudou. Retorne à triagem oficial da página.";
      return;
    }
    try {
      const url = buildWhatsAppUrl({
        number: target,
        raw: binding.read(),
        context,
        review: activeReview,
        reviewConfirmed: confirmation.checked,
      });
      send.disabled = true;
      // Só aqui há navegação externa. Em QA o integrador injeta um spy.
      (typeof navigate === "function"
        ? navigate
        : (href) => win.location.assign(href))(url);
      binding.clearDraft();
      activeReview = null;
      name.value = "";
      phone.value = "";
      dialog.close();
    } catch {
      send.disabled = false;
      reviewError.textContent =
        "Não foi possível abrir o canal. Revise os dados e tente novamente.";
    }
  });

  return {
    destroy() {
      binding.destroy();
      if (dialog.open) dialog.close();
      dialog.remove();
      trigger.remove();
    },
  };
}

/** Configurar no módulo cliente da rota; a montagem ocorre no DOMContentLoaded
 * (ou imediatamente se já ocorreu). Retorna cleanup para navegação SPA.
 * Não há autoexecução sem configuração de rota, nem alteração de index.html.
 */
export function configureWhatsAppModal(options) {
  const doc = options?.document ?? globalThis.document;
  if (!doc) return () => {};
  let controller = null;
  const start = () => {
    controller = mountWhatsAppModal({ ...options, document: doc });
  };
  if (doc.readyState === "loading")
    doc.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
  return () => {
    doc.removeEventListener("DOMContentLoaded", start);
    controller?.destroy();
  };
}
