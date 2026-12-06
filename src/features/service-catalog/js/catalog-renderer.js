/**
 * Opt-in, isomorphic catalogue. In TanStack SSR, render the initial HTML from
 * renderCatalogMarkup(); then call mountCatalog(host) after hydration.
 * No network, tracking, global event handlers or direct WhatsApp links.
 * The CSS is loaded by the page's normal asset pipeline.
 */
import catalogSource from "../data/services-catalog.json" with { type: "json" };
import { commercialConfig } from "../../../../config/commercial-policy.mjs";
import { injectCatalogSchema } from "./schema-ldjson.js";

const ID = /^[a-z][a-z0-9-]*$/;
const ROUTE = /^\/servicos\/[a-z0-9-]+$/;
const POLICY_KEYS = new Set([
  "preAprovacao", "remoto", "visita", "coleta", "cancelamento",
  "garantia", "prazos", "faturamento", "pagamentos",
]);
const instances = new WeakMap();
const clean = (value) => typeof value === "string" && value.trim().length > 0;
const isoId = (value) => typeof value === "string" && ID.test(value);
const requireData = (condition, message) => {
  if (!condition) throw new TypeError(message);
};
function uniqueIds(items, label) {
  requireData(Array.isArray(items) && items.length > 0, `Lista ausente: ${label}`);
  const ids = new Set();
  for (const item of items) {
    requireData(isoId(item?.id) && !ids.has(item.id), `ID inválido ou repetido: ${label}`);
    ids.add(item.id);
  }
  return ids;
}
const textList = (value) => Array.isArray(value) && value.every(clean);

/** Single commercial source, including the exact prices/terms in the FAQ. */
export function createCatalogModel(source = catalogSource, policy = commercialConfig) {
  requireData(source?.version === 1 && source.locale === "pt-BR", "Versão do catálogo inválida");
  const categories = uniqueIds(source.categories, "categorias");
  uniqueIds(source.services, "serviços");
  uniqueIds(source.faq, "FAQ");
  const resolvePolicy = (key) => {
    requireData(POLICY_KEYS.has(key) && clean(policy?.policies?.[key]), "Política comercial ausente");
    return policy.policies[key];
  };
  const categoryList = source.categories.map(({ id, label }) => {
    requireData(clean(label), "Categoria sem rótulo");
    return { id, label };
  });
  const services = source.services.map((item) => {
    requireData(categories.has(item.category) && clean(item.name) &&
      clean(item.description) && typeof item.path === "string" && ROUTE.test(item.path) &&
      textList(item.tags) && clean(item.durationFactors) &&
      item.status === "sob-avaliacao" &&
      item.averageDurationMinutes === null, "Serviço inválido ou sem evidência de prazo");
    requireData(item.durationPolicy === "prazos" && item.warrantyPolicy === "garantia", "Política do serviço inválida");
    return {
      id: item.id, category: item.category, name: item.name, description: item.description,
      path: item.path, tags: [...item.tags], statusLabel: "Sob avaliação",
      // Null means unmeasured. Never turn a booking limit into average duration.
      averageDurationMinutes: null,
      duration: `${resolvePolicy(item.durationPolicy)} ${item.durationFactors}`,
      warranty: resolvePolicy(item.warrantyPolicy),
    };
  });
  const faq = source.faq.map((item) => {
    requireData(clean(item.question) && clean(item.answer) && textList(item.keywords) &&
      Array.isArray(item.policyRefs) && new Set(item.policyRefs).size === item.policyRefs.length,
    "Pergunta inválida");
    return {
      id: item.id, question: item.question,
      answer: [item.answer, ...item.policyRefs.map(resolvePolicy)].join(" "),
      keywords: [...item.keywords],
    };
  });
  return { version: source.version, categories: categoryList, services, faq };
}

const v = (tag, attributes = {}, children = []) => ({ tag, attributes, children });
const escape = (value) => String(value).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const VOID = new Set(["input"]);

// One tree for SSR and browser creation: text, attributes, tags and FAQ parity.
function html(node) {
  if (typeof node === "string") return escape(node);
  const attrs = Object.entries(node.attributes).map(([key, value]) =>
    value === true ? ` ${key}` : value === false || value == null ? "" : ` ${key}="${escape(value)}"`).join("");
  return VOID.has(node.tag)
    ? `<${node.tag}${attrs}>`
    : `<${node.tag}${attrs}>${node.children.map(html).join("")}</${node.tag}>`;
}
function element(document, node) {
  if (typeof node === "string") return document.createTextNode(node);
  const el = document.createElement(node.tag);
  for (const [key, value] of Object.entries(node.attributes)) {
    if (value === true) el.setAttribute(key, "");
    else if (value !== false && value != null) el.setAttribute(key, String(value));
  }
  for (const child of node.children) el.append(element(document, child));
  return el;
}
function tree(model, { instanceId = "oti-catalog", accordion = "multiple" } = {}) {
  requireData(isoId(instanceId), "ID da instância inválido");
  requireData(Array.isArray(model?.services) && model.services.every((service) =>
    typeof service.path === "string" && ROUTE.test(service.path)), "Rota de serviço inválida");
  requireData(["single", "multiple"].includes(accordion), "Modo de acordeão inválido");
  const id = (suffix) => `${instanceId}-${suffix}`;
  return v("section", {
    "data-oti-catalog": "", "data-accordion": accordion,
    "aria-labelledby": id("title"), class: "oti-catalog",
  }, [
    v("h2", { id: id("title") }, ["Serviços de informática e dúvidas frequentes"]),
    v("section", { "aria-labelledby": id("services-title") }, [
      v("h3", { id: id("services-title") }, ["Serviços técnicos"]),
      v("div", { class: "oti-catalog__controls", "data-catalog-controls": "", hidden: true }, [
        v("label", { for: id("category") }, ["Filtrar por categoria"]),
        v("select", { id: id("category"), "data-catalog-category": "" }, [
          v("option", { value: "" }, ["Todas as categorias"]),
          ...model.categories.map(({ id: category, label }) => v("option", { value: category }, [label])),
        ]),
        v("p", { role: "status", class: "oti-catalog__results", "data-service-count": "" },
          [`${model.services.length} serviços disponíveis para consulta.`]),
      ]),
      v("div", { class: "oti-catalog__grid", "data-service-list": "" }, model.services.map((service) =>
        v("article", { class: "oti-catalog__card", "data-service-id": service.id, "data-category": service.category }, [
          v("span", { class: "oti-catalog__badge" }, [service.statusLabel]),
          v("h4", {}, [service.name]),
          v("p", {}, [service.description]),
          v("dl", { class: "oti-catalog__facts" }, [
            v("dt", {}, ["Prazo"]), v("dd", {}, [service.duration]),
            v("dt", {}, ["Garantia"]), v("dd", {}, [service.warranty]),
          ]),
          v("ul", { class: "oti-catalog__tags", "aria-label": "Assuntos relacionados" },
            service.tags.map((tag) => v("li", {}, [tag]))),
          v("a", { class: "oti-catalog__link", href: service.path }, [`Conhecer: ${service.name}`]),
        ]))),
    ]),
    v("section", { class: "oti-catalog__faq", "aria-labelledby": id("faq-title") }, [
      v("h3", { id: id("faq-title") }, ["Perguntas frequentes"]),
      v("div", { class: "oti-catalog__controls", "data-catalog-controls": "", hidden: true }, [
        v("label", { for: id("search") }, ["Buscar nas perguntas frequentes"]),
        v("input", {
          id: id("search"), type: "search", autocomplete: "off", "data-faq-search": "",
          placeholder: "Ex.: backup, garantia ou Wi-Fi", maxlength: "160",
          "aria-controls": id("questions"),
        }),
        v("p", { role: "status", class: "oti-catalog__results", "data-faq-count": "" },
          [`${model.faq.length} perguntas encontradas.`]),
      ]),
      v("div", { id: id("questions"), class: "oti-catalog__questions", "data-faq-list": "" },
        model.faq.map((item) => v("details", { class: "oti-catalog__question", "data-faq-id": item.id, name: accordion === "single" ? id("accordion") : undefined }, [
          v("summary", {}, [v("span", { "data-faq-question": "" }, [item.question])]),
          v("p", { "data-faq-answer": "" }, [item.answer]),
        ]))),
    ]),
  ]);
}

/** Emit this HTML in the server response, not after client-side hydration. */
export function renderCatalogMarkup(model = createCatalogModel(), options = {}) {
  return html(tree(model, options));
}

const normalize = (value) => String(value).normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\bwi[\s-]?fi\b/g, "wifi")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const tokens = (query) => normalize(query).split(/\s+/).filter(Boolean);

/** Shared with the React route: read-only filtering, no storage or tracking. */
export function matchesCatalogFaq(item, query) {
  const corpus = normalize([item.question, item.answer, ...item.keywords].join(" "));
  return tokens(query).every((token) => corpus.includes(token));
}

/**
 * Mount an empty, dedicated host or enhance existing SSR markup. Refuse to
 * replace unrelated/partial markup (especially React-owned content).
 * `data-accordion="single"` on the host/SSR section selects exclusive mode;
 * otherwise multiple items may stay open. Native details works without JS.
 */
export function mountCatalog(host, options = {}) {
  if (!host || host.nodeType !== 1) throw new TypeError("Host do catálogo inválido");
  const existing = host.matches("[data-oti-catalog]") ? host : host.querySelector(":scope > [data-oti-catalog]");
  if (existing && instances.has(existing)) return instances.get(existing);
  const model = options.model ?? createCatalogModel();
  const accordion = options.accordion ?? host.dataset.accordion ?? existing?.dataset.accordion ?? "multiple";
  requireData(["single", "multiple"].includes(accordion), "Modo de acordeão inválido");
  const document = host.ownerDocument;
  let root = existing;
  if (!root) {
    requireData(!host.firstElementChild && !host.textContent.trim(), "Host dedicado deve estar vazio");
    root = element(document, tree(model, { instanceId: options.instanceId, accordion }));
    host.append(root);
  }
  const cards = [...root.querySelectorAll("[data-service-id]")];
  const questions = [...root.querySelectorAll("[data-faq-id]")];
  const category = root.querySelector("[data-catalog-category]");
  const search = root.querySelector("[data-faq-search]");
  const serviceCount = root.querySelector("[data-service-count]");
  const faqCount = root.querySelector("[data-faq-count]");
  const serviceMap = new Map(model.services.map((s) => [s.id, s]));
  const faqMap = new Map(model.faq.map((q) => [q.id, q]));
  requireData(cards.length === serviceMap.size && questions.length === faqMap.size &&
    new Set(cards.map((c) => c.dataset.serviceId)).size === serviceMap.size &&
    new Set(questions.map((q) => q.dataset.faqId)).size === faqMap.size &&
    cards.every((c) => serviceMap.get(c.dataset.serviceId)?.category === c.dataset.category) &&
    questions.every((q) => {
      const item = faqMap.get(q.dataset.faqId);
      return item && q.querySelector("[data-faq-question]")?.textContent === item.question &&
        q.querySelector("[data-faq-answer]")?.textContent === item.answer;
    }) && category && search && serviceCount && faqCount, "Markup SSR não corresponde ao catálogo");

  root.dataset.accordion = accordion;
  const groupName = `${root.getAttribute("aria-labelledby") ?? "oti-catalog"}-accordion`;
  for (const question of questions) {
    if (accordion === "single") question.setAttribute("name", groupName);
    else question.removeAttribute("name");
  }
  const lifecycle = new AbortController();
  // Use the document's own realm for DOM EventTarget signals.
  const domLifecycle = document.defaultView?.AbortController
    ? new document.defaultView.AbortController() : lifecycle;
  const signal = domLifecycle.signal;
  let timer;
  const delay = Number.isFinite(options.debounceMs) ? Math.max(100, Math.min(500, options.debounceMs)) : 180;
  const reduceToSingle = (selected) => {
    if (root.dataset.accordion === "single" && selected?.open) {
      for (const item of questions) if (item !== selected && item.open) item.open = false;
    }
  };
  const filterServices = () => {
    let count = 0;
    for (const card of cards) {
      card.hidden = Boolean(category.value && card.dataset.category !== category.value);
      if (!card.hidden) count++;
    }
    serviceCount.textContent = count ? `${count} ${count === 1 ? "serviço" : "serviços"}.` : "Nenhum serviço nesta categoria.";
  };
  const filterFaq = () => {
    let count = 0;
    for (const question of questions) {
      const data = faqMap.get(question.dataset.faqId);
      question.hidden = !matchesCatalogFaq(data, search.value);
      if (!question.hidden) count++;
    }
    faqCount.textContent = count ? `${count} ${count === 1 ? "pergunta encontrada" : "perguntas encontradas"}.` : "Nenhuma pergunta encontrada. Tente outro termo.";
  };
  category.addEventListener("change", filterServices, { signal });
  search.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(filterFaq, delay);
  }, { signal });
  if (accordion === "single") {
    reduceToSingle(questions.find((item) => item.open));
    for (const question of questions) question.addEventListener("toggle", () => reduceToSingle(question), { signal });
  }
  const schemaResult = options.schema
    ? injectCatalogSchema(root, model, options.schema) : { status: "not-requested" };
  for (const group of root.querySelectorAll("[data-catalog-controls]")) group.hidden = false;
  filterServices();
  filterFaq();
  const controller = {
    root, schema: schemaResult,
    destroy() {
      domLifecycle.abort();
      clearTimeout(timer);
      for (const card of cards) card.hidden = false;
      for (const question of questions) question.hidden = false;
      for (const group of root.querySelectorAll("[data-catalog-controls]")) group.hidden = true;
      schemaResult.remove?.();
      instances.delete(root);
    },
  };
  instances.set(root, controller);
  return controller;
}
