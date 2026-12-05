import { describe, expect, it } from "vitest";
import { siteConfig, absoluteUrl } from "@/lib/siteConfig";
import { buildLocalBusinessSchema } from "@/lib/localBusinessJsonLd";

describe("vocabulário LocalBusiness (issue #516)", () => {
  it.each(["/", "/oferta-suporte-curitiba", "/servicos", "/contato"])(
    "usa o tipo canônico e preserva IDs e NAP em %s",
    (path) => {
      const schema = buildLocalBusinessSchema({ path });
      expect(schema["@type"]).toEqual(["LocalBusiness"]);
      expect(schema["@id"]).toBe(path === "/" ? `${siteConfig.baseUrl}/#localbusiness` : `${absoluteUrl(path)}#localbusiness`);
      expect(schema.parentOrganization).toEqual({ "@id": `${siteConfig.baseUrl}/#organization` });
      expect(schema.url).toBe(absoluteUrl(path));
      expect(schema.telephone).toBe(siteConfig.phoneE164);
      expect(schema.areaServed).toHaveLength(siteConfig.serviceArea.length);
      expect(schema).not.toHaveProperty("aggregateRating");
    },
  );

  it("descreve serviços existentes por Service/serviceType sem mudar a oferta", () => {
    const schema = buildLocalBusinessSchema({ services: [{ name: "Suporte remoto", url: "/servicos" }] });
    expect(schema.hasOfferCatalog).toMatchObject({
      "@type": "OfferCatalog",
      itemListElement: [{
        "@type": "Offer",
        url: absoluteUrl("/servicos"),
        priceCurrency: "BRL",
        priceSpecification: { minPrice: 99.99 },
        itemOffered: {
          "@type": "Service",
          name: "Suporte remoto",
          serviceType: "Suporte remoto",
          provider: { "@id": `${siteConfig.baseUrl}/#organization` },
        },
      }],
    });
  });
});
