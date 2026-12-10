import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PageSEO } from "@/components/PageSEO";
import { SITE_BASE_URL, BRAND_OG_PATH } from "@/lib/siteConfig";
import { nationalSupportCampaign as campaign } from "../../../config/national-support-campaign.mjs";
import { NationalCampaignRelatedLinks } from "./NationalCampaignRelatedLinks";

describe("National campaign server-rendered SEO", () => {
  it("uses its own social card and metadata in the server-rendered head", () => {
    const html = renderToStaticMarkup(
      <PageSEO
        title={campaign.title}
        description={campaign.description}
        path={campaign.path}
      />,
    );
    const expected = `${SITE_BASE_URL}${campaign.socialImage.image}`;
    expect(html).toContain(`property="og:image" content="${expected}"`);
    expect(html).toContain(
      `property="og:image:secure_url" content="${expected}"`,
    );
    expect(html).toContain(`name="twitter:image" content="${expected}"`);
    expect(html).toContain('property="og:image:type" content="image/jpeg"');
    expect(html).toContain('property="og:image:alt"');
    expect(html).toContain(campaign.title);
    expect(html).toContain(campaign.description);
  });

  it("does not apply the national image to the regional campaign", () => {
    const html = renderToStaticMarkup(
      <PageSEO
        title="Oferta Curitiba"
        description="Oferta regional"
        path="/oferta-suporte-curitiba"
      />,
    );
    expect(html).toContain(BRAND_OG_PATH);
    expect(html).not.toContain(campaign.socialImage.image);
  });

  it("exposes curated destinations as plain crawlable links", () => {
    const html = renderToStaticMarkup(<NationalCampaignRelatedLinks />);
    for (const { path, label } of campaign.relatedLinks) {
      expect(html).toContain(`href="${path}"`);
      expect(html).toContain(label);
    }
  });
});
