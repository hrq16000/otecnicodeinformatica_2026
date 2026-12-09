import { describe, expect, it } from "vitest";
import { siteConfig } from "./siteConfig";
import { buildLocalBusinessSchema } from "./localBusinessJsonLd";
import { buildOrganizationSchema } from "./organizationJsonLd";

const urls = [
  "https://www.instagram.com/otecnicoinformatica",
  "https://www.facebook.com/OtecnicoDaInformatica/",
];

describe("perfis sociais oficiais", () => {
  it("limita a identidade social aos dois perfis declarados", () => {
    expect(siteConfig.socialProfiles.map(({ url }) => url)).toEqual(urls);
    expect(siteConfig.sameAs).toEqual(urls);
    expect(buildOrganizationSchema().sameAs).toEqual(urls);
    expect(buildLocalBusinessSchema().sameAs).toEqual(urls);
    expect(
      buildLocalBusinessSchema({ path: "/tecnico-informatica-curitiba" }).sameAs,
    ).toEqual(urls);
  });

  it("mantém WhatsApp como contato, não como perfil social", () => {
    const organization = buildOrganizationSchema();
    expect(organization.telephone).toBe(siteConfig.phoneE164);
    if (siteConfig.whatsappConfigured) {
      expect(organization.contactPoint).toMatchObject({
        url: `https://wa.me/${siteConfig.whatsappNumber}`,
      });
    }
  });
});
