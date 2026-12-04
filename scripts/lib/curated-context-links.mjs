/**
 * Links contextuais do HTML SSR ou do shell histórico.
 * Não executa scripts, não carrega recursos e não conta navegação global.
 */
import { JSDOM } from "jsdom";

const NON_CONTEXTUAL =
  'header, footer, nav, [role="banner"], [role="contentinfo"], [role="navigation"], [inert], [aria-hidden="true"], template, script, style';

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
  for (const source of ambiguous) targets.delete(source);
  return targets;
}

function excluded(node, content, targets) {
  let inside = false;
  const visited = new Set();
  for (let current = node; current;) {
    if (visited.has(current) || current.matches(NON_CONTEXTUAL)) return true;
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

/** Retorna destinos internos distintos; ausência/ambiguidade de conteúdo falha fechada. */
export function curatedContextLinks(html) {
  const { window } = new JSDOM(html);
  try {
    const { document } = window;
    const mains = [...document.querySelectorAll("main")].filter(
      (node) => !node.closest("noscript"),
    );
    // Não usar um shell como fallback quando o SSR tem landmarks ambíguos.
    if (mains.length > 1) return [];
    let content = mains[0];
    if (!content) {
      const shells = [
        ...document.querySelectorAll('[data-static-shell="1"]'),
      ].filter((node) => !node.closest("noscript"));
      if (shells.length > 1) return [];
      if (shells.length === 1) {
        content = shells[0];
      } else {
        const legacy = document.querySelectorAll(
          'noscript > div[style^="min-height:100vh"]',
        );
        if (legacy.length !== 1) return [];
        content = legacy[0];
      }
    }
    const targets = streamTargets(document);
    const links = new Set();
    for (const anchor of content.querySelectorAll("a[href]")) {
      if (excluded(anchor, content, targets)) continue;
      // Um noscript dentro do main não pode inflar o resultado moderno.
      if (anchor.closest("noscript") !== content.closest("noscript")) continue;
      const href = anchor.getAttribute("href") ?? "";
      if (!/^\/(?![\\/])[^"'#]*$/.test(href) || href === "/logo.webp") continue;
      links.add(href);
    }
    return [...links];
  } finally {
    window.close();
  }
}
