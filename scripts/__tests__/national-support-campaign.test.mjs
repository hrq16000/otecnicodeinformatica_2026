import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { applyCuratedSocialImage } from "../lib/curated-social-image.mjs";
import {
  staticBodyFor,
  jsonLdFor,
  breadcrumbFor,
} from "../curated-static-body.mjs";
import { describe, expect, it } from "vitest";
import { nationalSupportCampaign } from "../../config/national-support-campaign.mjs";
import { commercialConfig } from "../../config/commercial-policy.mjs";
import { CURATED_ROUTES } from "../curated-routes-meta.mjs";
import { CURATED_PATHS } from "../lib/curated-urls.mjs";

describe("National local-tech campaign", () => {
  it("has its own canonical sitemap path and FAQ metadata, distinct from Curitiba", () => {
    expect(CURATED_PATHS).toContain(nationalSupportCampaign.path);
    expect(CURATED_PATHS).toContain("/oferta-suporte-curitiba");
    const matches = CURATED_ROUTES.filter(
      (entry) => entry.path === nationalSupportCampaign.path,
    );
    expect(matches).toHaveLength(1);
    expect(matches[0].title).toBe(nationalSupportCampaign.title);
    expect(matches[0].description).toBe(nationalSupportCampaign.description);
    expect(matches[0].faq).toEqual(nationalSupportCampaign.faq);
  });
  it("derives pricing and travel rules from the canonical contract", () => {
    const pricing = nationalSupportCampaign.faq[1].answer;
    expect(pricing).toContain(commercialConfig.presentialVisit.billingRule);
    expect(pricing).toContain(commercialConfig.presentialVisit.travelPolicy);
    expect(pricing).toContain(commercialConfig.pricingDisclaimer);
  });
  it("does not guarantee local availability or automatic booking", () => {
    expect(nationalSupportCampaign.faq[0].answer).toContain(
      "agenda e deslocamento confirmados",
    );
    expect(nationalSupportCampaign.faq[4].answer).toContain(
      "Não confirmamos uma visita sem profissional e agenda disponíveis",
    );
  });
});

describe("National campaign social card and discovery", () => {
  it("shares a unique hash-versioned JPEG with matching dimensions and source", () => {
    const social = nationalSupportCampaign.socialImage;
    const bytes = readFileSync(
      new URL(`../../public${social.image}`, import.meta.url),
    );
    expect(bytes.subarray(0, 2).toString("hex")).toBe("ffd8");
    expect(bytes.length).toBeLessThan(200_000);
    expect(social.image).toContain(
      createHash("sha256").update(bytes).digest("hex").slice(0, 12),
    );
    const head = applyCuratedSocialImage(
      '<html><head><meta property="og:image" content="/old.png"><meta content="/stale.png" property="og:image"></head></html>',
      "https://example.test",
      social,
    );
    expect(head.match(/property="og:image"/g)).toHaveLength(1);
    expect(head).toContain(`content="https://example.test${social.image}"`);
    expect(head).toContain('property="og:image:width" content="1200"');
    expect(head).toContain('property="og:image:height" content="630"');
    expect(head).not.toContain("/old.png");
    expect(head).not.toContain("/stale.png");
  });

  it("keeps FAQ, breadcrumbs and meaningful inbound/outbound links aligned", () => {
    const campaign = nationalSupportCampaign;
    const body = staticBodyFor(campaign);
    const schema = jsonLdFor(campaign);
    expect(schema.filter((node) => node["@type"] === "FAQPage")).toHaveLength(
      1,
    );
    expect(
      schema.find((node) => node["@type"] === "FAQPage").mainEntity,
    ).toEqual(
      campaign.faq.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    );
    expect(breadcrumbFor(campaign.path)).toEqual([
      { path: "/", name: "Início" },
      { path: "/servicos", name: "Serviços" },
      { path: campaign.path, name: "Suporte Brasil" },
    ]);
    for (const { path } of campaign.relatedLinks) {
      expect(CURATED_PATHS).toContain(path);
      expect(body).toContain(`href="${path}"`);
    }
    for (const path of [
      "/servicos",
      "/atendimento-remoto",
      "/problemas/computador-lento",
      "/problemas/notebook-nao-liga",
    ]) {
      const route = CURATED_ROUTES.find((entry) => entry.path === path);
      expect(staticBodyFor(route)).toContain(`href="${campaign.path}"`);
    }
  });
});
