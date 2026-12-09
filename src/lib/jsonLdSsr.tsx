/**
 * ─────────────────────────────────────────────────────────────
 * JSON-LD NO SSR (coletor por requisição)
 * ─────────────────────────────────────────────────────────────
 * Os slots de JSON-LD são mantidos no cliente por efeito (`useJsonLdSlot`),
 * o que deixava o HTML do servidor sem nenhum dado estruturado depois da
 * migração para SSR. Aqui os mesmos registros são coletados durante a
 * renderização do servidor e emitidos por `<JsonLdSsrSink />`, que o
 * `__root` renderiza DEPOIS do `<Outlet />` — assim os schemas das rotas
 * já estão coletados.
 *
 * O coletor vive no contexto React (uma instância por árvore/renderização),
 * portanto não há vazamento entre requisições concorrentes.
 */
import { createContext, useContext, useSyncExternalStore } from "react";

export interface JsonLdCollectorEntry {
  slot: string;
  schema: Record<string, unknown>;
  priority: number;
  serialized: string;
}

export interface JsonLdCollector {
  entries: JsonLdCollectorEntry[];
  suppressed?: boolean;
}

export const JsonLdCollectorContext = createContext<JsonLdCollector | null>(null);

export function createJsonLdCollector(): JsonLdCollector {
  return { entries: [] };
}

export function useJsonLdCollector() {
  return useContext(JsonLdCollectorContext);
}

// SSR and the initial hydration render must match. After hydration, the
// client-side slot registry is the sole owner of the live JSON-LD nodes.
const subscribe = () => () => {};
const clientSnapshot = () => false;
const serverSnapshot = () => true;

/** Emite um <script> por slot, mantendo o de maior prioridade. */
export function JsonLdSsrSink() {
  const collector = useContext(JsonLdCollectorContext);
  const needsSsrMarkup = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  if (!needsSsrMarkup || !collector || collector.suppressed || collector.entries.length === 0) return null;

  const vencedores = new Map<string, JsonLdCollectorEntry>();
  for (const entry of collector.entries) {
    const atual = vencedores.get(entry.slot);
    if (!atual || entry.priority >= atual.priority) vencedores.set(entry.slot, entry);
  }

  // The registry adopts and removes individual script nodes after hydration.
  // Keep them in an opaque HTML subtree: React owns the container, not the
  // script children. Otherwise SPA cleanup can detach a React-owned script
  // before the route's deletion commit, causing removeChild/NotFoundError.
  const html = [...vencedores.values()]
    .map((entry) => {
      const slot = entry.slot
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return `<script type="application/ld+json" data-schema-key="${slot}">${entry.serialized.replace(/</g, "\\u003c")}</script>`;
    })
    .join("");

  return <div hidden data-jsonld-ssr="" dangerouslySetInnerHTML={{ __html: html }} />;
}
