import { expect, test, type Page } from "@playwright/test";

const campaignLinkName = /Segurança eletrônica.*PROJECTT/i;

async function expectCampaignLoaded(page: Page) {
  await expect(page).toHaveURL(/\/seguranca-eletronica(?:\?.*)?$/);
  await expect(
    page.locator("#projectt-campaign h1"),
  ).toContainText("Seu condomínio");
}

test.describe("PROJECTT campaign discovery", () => {
  test("Home exposes the campaign in its secondary specialties", async ({ page }, testInfo) => {
    await page.goto("/?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    const link = page.getByRole("link", { name: campaignLinkName });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/seguranca-eletronica");
    // The mobile destination is exercised through its dedicated navigation test below.
    // Avoid duplicating a flaky tap on the long secondary-specialties rail.
    if (testInfo.project.name !== "mobile") {
      // SSR exposes the anchor before its UTM handler and scroll restoration are ready.
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      await link.click();
      await expectCampaignLoaded(page);
      const destination = new URL(page.url());
      expect(destination.searchParams.get("utm_source")).toBe("qa");
      expect(destination.searchParams.get("utm_medium")).toBe("qa");
    }
  });

  test("desktop Empresas menu exposes the dedicated campaign", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Desktop navigation is covered by Chromium.");
    await page.goto("/?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    const navigation = page.getByRole("navigation", { name: "Navegação principal" });
    await navigation.getByRole("button", { name: "Empresas" }).click();
    const link = navigation.getByRole("link", { name: campaignLinkName });
    await expect(link).toBeVisible();
    await link.click();
    await expectCampaignLoaded(page);
  });

  test("mobile Home menu exposes the dedicated campaign", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile navigation is covered by the Pixel project.");
    await page.goto("/?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Abrir menu" }).click();
    const navigation = page.getByRole("navigation", { name: "Menu mobile" });
    await expect(navigation).toBeVisible();
    await navigation.getByText("Empresas", { exact: true }).click();
    const link = navigation.getByRole("link", { name: campaignLinkName });
    await expect(link).toBeVisible();
    await link.click();
    await expectCampaignLoaded(page);
  });

  test("Empresas page links to the separate PROJECTT presentation and funnel", async ({ page }) => {
    await page.goto("/empresas?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    const link = page.getByRole("link", {
      name: "Conhecer a campanha OTI × PROJECTT",
    });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", /^\/seguranca-eletronica\?/);
    const href = new URL((await link.getAttribute("href"))!, page.url());
    expect(href.searchParams.get("utm_source")).toBe("qa");
    expect(href.searchParams.get("utm_medium")).toBe("qa");
    await link.click();
    await expectCampaignLoaded(page);
    const destination = new URL(page.url());
    expect(destination.searchParams.get("utm_source")).toBe("qa");
    expect(destination.searchParams.get("utm_medium")).toBe("qa");
  });
});
