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
