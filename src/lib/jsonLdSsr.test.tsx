import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createJsonLdCollector, JsonLdCollectorContext, JsonLdSsrSink } from "./jsonLdSsr";

describe("JsonLdSsrSink", () => {
  it("não encerra um script JSON-LD com conteúdo editorial e preserva JSON válido", () => {
    const collector = createJsonLdCollector();
    const schema = { "@type": "Article", headline: "</script><script>alert(1)</script>" };
    collector.entries.push({ slot: "article", schema, priority: 20, serialized: JSON.stringify(schema) });
    const markup = renderToStaticMarkup(
      <JsonLdCollectorContext.Provider value={collector}><JsonLdSsrSink /></JsonLdCollectorContext.Provider>,
    );
    expect(markup.match(/<script(?:\s|>)/g)).toHaveLength(1);
    const body = markup.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1];
    expect(body).toBeTruthy();
    expect(JSON.parse(body!)).toEqual(schema);
  });
});
