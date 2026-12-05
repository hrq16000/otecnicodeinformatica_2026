import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { FrozenHomeArchiveSchema } from "./FrozenHomeArchiveSchema";
import { createJsonLdCollector, JsonLdCollectorContext, JsonLdSsrSink } from "@/lib/jsonLdSsr";
import { SCHEMA_SLOTS, SLOT_PRIORITY } from "@/lib/jsonLdSlots";
import { buildLocalBusinessSchema } from "@/lib/localBusinessJsonLd";

describe("entidade institucional dos arquivos históricos LP6/LP7", () => {
  it("substitui o provedor legado pela entidade canônica, sem fabricar breadcrumb", () => {
    const collector = createJsonLdCollector();
    const schema = { "@type": ["LocalBusiness", "ProfessionalService", "ComputerRepairService"] };
    collector.entries.push({
      slot: SCHEMA_SLOTS.localBusiness,
      priority: SLOT_PRIORITY.global,
      schema,
      serialized: JSON.stringify(schema),
    });
    const html = renderToStaticMarkup(
      <JsonLdCollectorContext.Provider value={collector}>
        <FrozenHomeArchiveSchema />
        <JsonLdSsrSink />
      </JsonLdCollectorContext.Provider>,
    );
    expect(html).not.toContain("ProfessionalService");
    expect(html).not.toContain("ComputerRepairService");
    expect(html).not.toContain("BreadcrumbList");
    expect(html.match(/data-schema-key="local-business"/g)).toHaveLength(1);
    const canonical = html.match(/<script[^>]+data-schema-key="local-business"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    expect(JSON.parse(canonical!)).toEqual(buildLocalBusinessSchema());
  });
});
