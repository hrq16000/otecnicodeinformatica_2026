import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ErrorRecovery } from "@/components/ErrorRecovery";
import {
  createJsonLdCollector,
  JsonLdCollectorContext,
  JsonLdSsrSink,
} from "@/lib/jsonLdSsr";
import { SCHEMA_SLOTS, useJsonLdSlot } from "@/lib/jsonLdSlots";

function GlobalSchema() {
  useJsonLdSlot(SCHEMA_SLOTS.organization, {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "O Técnico de Informática",
  });
  return null;
}

describe("recuperação de erros SSR", () => {
  it("omite os slots institucionais em 404 e falhas de carregamento", () => {
    for (const kind of ["notFound", "unavailable"] as const) {
      const collector = createJsonLdCollector();
      const html = renderToStaticMarkup(
        <JsonLdCollectorContext.Provider value={collector}>
          <GlobalSchema />
          <ErrorRecovery kind={kind} />
          <JsonLdSsrSink />
        </JsonLdCollectorContext.Provider>,
      );
      expect(collector.entries).toHaveLength(1);
      expect(html).not.toContain("application/ld+json");
      expect(html).not.toContain('rel="canonical"');
      expect(html).toContain('name="robots" content="noindex, nofollow"');
      expect(html).toContain(
        kind === "notFound" ? 'href="/contato"' : "OTI-ERR-LOAD",
      );
    }
  });

  it("a próxima requisição válida preserva os dados estruturados", () => {
    const html = renderToStaticMarkup(
      <JsonLdCollectorContext.Provider value={createJsonLdCollector()}>
        <GlobalSchema />
        <main>Conteúdo válido</main>
        <JsonLdSsrSink />
      </JsonLdCollectorContext.Provider>,
    );
    expect(html).toContain('type="application/ld+json"');
    expect(html).toContain('data-schema-key="organization"');
  });
});
