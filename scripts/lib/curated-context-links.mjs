/**
 * Links contextuais do HTML SSR ou do shell histórico.
 * Não executa scripts, não carrega recursos e não conta navegação global.
 */
import { JSDOM } from "jsdom";

const NON_CONTENTUAL =
  'footer, nav, [role="banner"], [role="contentinfo"], [role="navigation"], [inert], [aria-hidden="true"], template, script, style';
const NON_CONTEXTUAL = `header, ${NON_CONTENTUAL}`;

// React SSR entrega segmentos num div hidden até que a instrução de
// transporte os mova para um template. Só reconhecer a instrução literal
// completa, com origem/destino únicos e tipos/IDs esperados; nunca executar JS.
function streamTargets(document) {
  const targets = new Map();
  const ambiguous = new Set();
  const byId = new Map();
  for (const node of document.querySelectorAll("[id]")) {
    if (byId.has(node.id)) byId.set(node.id, null);
    else byId.set(node.id, node);
  }
  for (const script of document.querySelectorAll(
    'script:not([type]), script[type="text/javascript"]',
  )) {
    if (script.hasAttribute("src")) continue;
    for (const match of script.textContent.matchAll(
      /(?:^|[;\n])\s*\$(RS|RC)\("([SPB]:[a-z0-9]+)","([SPB]:[a-z0-9]+)"\)\s*(?=;|$)/g,
    )) {
      const [, kind, a, b] = match;
      const [sourceId, targetId] = kind === "RS" ? [a, b] : [b, a];
      if (
        !sourceId.startsWith("S:") ||
        !targetId.startsWith(kind === "RS" ? "P:" : "B:")
      )
        continue;
      const source = byId.get(sourceId);
      const target = byId.get(targetId);
      if (
        !source?.matches("div[hidden]") ||
        !target?.matches("template") ||
        source.contains(target)
      )
        continue;
      if (targets.has(source)) ambiguous.add(source);
      targets.set(source, target);
    }
  }
  // Uma origem e um destino devem corresponder univocamente.
  const counts = new Map();
  for (const target of targets.values()) {
    counts.set(target, (counts.get(target) ?? 0) + 1);
  }
  for (const [source, target] of targets) {
    if (ambiguous.has(source) || counts.get(target) !== 1)
      targets.delete(source);
  }
  return targets;
}

function excluded(node, content, targets, selector = NON_CONTEXTUAL) {
  let inside = false;
  const visited = new Set();
  for (let current = node; current;) {
    if (visited.has(current) || current.matches(selector)) return true;
    if (
      current.style.display === "none" ||
      current.style.visibility === "hidden"
    )
      return true;
    visited.add(current);
    if (current === content) inside = true;
    if (current.hasAttribute("hidden")) {
      const target = targets.get(current);
      if (!target) return true;
      current = target.parentElement;
    } else {
      current = current.parentElement;
    }
  }
  return !inside;
}

/** Extração estrutural compartilhada pelo gate SSR; não hidrata ou executa JS. */
export function inspectCuratedContent(html, { pagePath } = {}) {
  const { window } = new JSDOM(html);
  try {
    const { document } = window;
    const headValues = (selector, attr) =>
      [...document.head.querySelectorAll(selector)].map((node) =>
        (attr
          ? (node.getAttribute(attr) ?? "")
          : (node.textContent ?? "")
        ).trim(),
      );
    const meta = {
      titles: headValues("title"),
      descriptions: headValues('meta[name="description" i]', "content"),
      canonicals: headValues('link[rel~="canonical" i]', "href"),
      robots: headValues('meta[name="robots" i]', "content"),
      ogUrls: headValues('meta[property="og:url" i]', "content"),
    };
    const mains = [...document.querySelectorAll("main")].filter(
      (node) => !node.closest("noscript"),
    );
    // Não usar um shell como fallback quando o SSR tem landmarks ambíguos.
    const empty = {
      meta,
      links: [],
      h1s: [],
      intro: "",
      visibleH1Count: 0,
      mainCount: mains.length,
      hasContent: false,
      duplicateIds: [],
    };
    if (mains.length > 1) return empty;
    let content = mains[0];
    if (!content) {
      const shells = [
        ...document.querySelectorAll('[data-static-shell="1"]'),
      ].filter((node) => !node.closest("noscript"));
      if (shells.length > 1) return empty;
      if (shells.length === 1) {
        content = shells[0];
      } else {
        const legacy = document.querySelectorAll(
          'noscript > div[style^="min-height:100vh"]',
        );
        if (legacy.length !== 1) return empty;
        content = legacy[0];
      }
    }
    const targets = streamTargets(document);
    const links = new Set();
    // Segmentos podem estar fora de main antes do transporte SSR. A relação
    // lógica com o template, e não a posição bruta da div, decide o contexto.
    for (const anchor of document.querySelectorAll("a[href]")) {
      if (
        excluded(
          anchor,
          content,
          targets,
          `${NON_CONTEXTUAL}, .sr-only, .hidden:not([class*=":block"]):not([class*=":flex"]):not([class*=":grid"]):not([class*=":inline"]):not([class*=":table"])`,
        )
      )
        continue;
      // Links dentro de detalhes recolhidos não são destinos contextuais de leitura inicial.
      const details = anchor.closest("details:not([open])");
      if (details && !anchor.closest("summary")) continue;
      // Um noscript dentro do main não pode inflar o resultado moderno.
      if (anchor.closest("noscript") !== content.closest("noscript")) continue;
      const href = anchor.getAttribute("href") ?? "";
      if (!/^\/(?![\\/])[^"'#]*$/.test(href) || href === "/logo.webp") continue;
      const destination = href.split("?")[0];
      if (destination && destination !== pagePath) links.add(destination);
    }
    const inContent = (node) =>
      node.closest("noscript") === content.closest("noscript") &&
      !excluded(node, content, targets, NON_CONTENTUAL);
    const normalize = (value) => value.replace(/\s+/g, " ").trim();
    const h1s = [...document.querySelectorAll("h1")]
      .filter(inContent)
      .map((node) => normalize(node.textContent ?? ""));
    const intro =
      [...document.querySelectorAll("p")]
        .filter(inContent)
        .map((node) => normalize(node.textContent ?? ""))
        .find(Boolean) ?? "";
    const ids = new Map();
    for (const node of document.querySelectorAll("[id]")) {
      if (node.closest("noscript")) continue;
      ids.set(node.id, (ids.get(node.id) ?? 0) + 1);
    }
    const visibleH1Count = [...document.querySelectorAll("h1")].filter(
      (node) =>
        !node.closest("noscript") &&
        !excluded(node, document.body, targets, NON_CONTENTUAL),
    ).length;
    return {
      meta,
      links: [...links],
      h1s,
      intro,
      visibleH1Count,
      mainCount: mains.length,
      hasContent: inContent(content),
      duplicateIds: [...ids].filter(([, n]) => n > 1).map(([id]) => id),
    };
  } finally {
    window.close();
  }
}

/** Compatibilidade com consumidores e fixtures da #523. */
export function curatedContextLinks(html) {
  return inspectCuratedContent(html).links;
}
