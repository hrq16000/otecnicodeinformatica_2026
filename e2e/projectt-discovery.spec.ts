import { expect, test, type Page } from "@playwright/test";

const campaignLinkName = /Segurança eletrônica.*PROJECTT/i;

async function expectCampaignLoaded(page: Page) {
  await expect(page).toHaveURL(/\/seguranca-eletronica(?:\?.*)?$/);
  await expect(page.locator("#projectt-campaign h1")).toContainText(
    "Seu condomínio",
  );
}

test.describe("PROJECTT campaign discovery", () => {
  test("Home exposes the campaign in its secondary specialties", async ({
    page,
  }, testInfo) => {
    await page.goto("/?utm_source=qa&utm_medium=qa", {
      waitUntil: "domcontentloaded",
    });
    const link = page.getByRole("link", { name: campaignLinkName });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", /^\/seguranca-eletronica\?/);
    const initialHref = new URL((await link.getAttribute("href"))!, page.url());
    expect(initialHref.searchParams.get("utm_source")).toBe("qa");
    expect(initialHref.searchParams.get("utm_medium")).toBe("qa");
    // The mobile destination is exercised through its dedicated navigation test below.
    // Avoid duplicating a flaky tap on the long secondary-specialties rail.
    if (testInfo.project.name !== "mobile") {
      // Real native click still requires stable hydration and scroll restoration.
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      await link.click();
      await expectCampaignLoaded(page);
      const destination = new URL(page.url());
      expect(destination.searchParams.get("utm_source")).toBe("qa");
      expect(destination.searchParams.get("utm_medium")).toBe("qa");
    }
  });

  test("Home native campaign anchor works before hydration and filters tracking", async ({
    browser,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium",
      "SSR-only native link contract.",
    );
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      javaScriptEnabled: false,
    });
    try {
      const page = await context.newPage();
      await page.goto(
        "/?utm_source=qa&utm_medium=qa&utm_content=synthetic%40example.invalid&private_extra=discard",
        { waitUntil: "domcontentloaded" },
      );
      const link = page.getByRole("link", { name: campaignLinkName });
      await expect(link).toBeVisible();
      const href = new URL((await link.getAttribute("href"))!, page.url());
      expect(href.pathname).toBe("/seguranca-eletronica");
      expect(href.searchParams.get("utm_source")).toBe("qa");
      expect(href.searchParams.get("utm_medium")).toBe("qa");
      expect(href.searchParams.has("utm_content")).toBe(false);
      expect(href.searchParams.has("private_extra")).toBe(false);
      await link.click();
      await expectCampaignLoaded(page);
      expect(new URL(page.url()).searchParams.get("utm_source")).toBe("qa");
    } finally {
      await context.close();
    }
  });

  test("Home owns simulator styling without loading legacy campaign CSS", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium",
      "Focal render dependency contract.",
    );
    await page.goto("/?utm_source=qa&utm_medium=qa", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const legacy = page.locator(
      'link[rel="stylesheet"][href*="/cinematic-"], link[rel="stylesheet"][href$="/cinematic.css"]',
    );
    await expect(legacy).toHaveCount(0);
    const reject = page.getByRole("button", { name: "Recusar", exact: true });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await page
      .getByText("Simulador de desempenho — exemplo demonstrativo", {
        exact: true,
      })
      .click();
    const simulator = page.locator(".oti-simulator");
    await expect(simulator).toBeVisible();
    await expect(simulator).toHaveCSS("background-color", "rgb(7, 25, 35)");
    const slider = page.locator("#oti-sim-level");
    await slider.focus();
    await slider.press("End");
    await expect(slider).toHaveValue("100");
    await expect(
      simulator.locator(".oti-simulator__metric").first().locator("strong"),
    ).toHaveText("60 FPS");
    await expect(legacy).toHaveCount(0);
  });

  test("desktop Empresas menu exposes the dedicated campaign", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium",
      "Desktop navigation is covered by Chromium.",
    );
    await page.goto("/?utm_source=qa&utm_medium=qa", {
      waitUntil: "domcontentloaded",
    });
    const navigation = page.getByRole("navigation", {
      name: "Navegação principal",
    });
    await navigation.getByRole("button", { name: "Empresas" }).click();
    const link = navigation.getByRole("link", { name: campaignLinkName });
    await expect(link).toBeVisible();
    await link.click();
    await expectCampaignLoaded(page);
  });

  test("mobile Home menu exposes the dedicated campaign", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "mobile",
      "Mobile navigation is covered by the Pixel project.",
    );
    await page.goto("/?utm_source=qa&utm_medium=qa", {
      waitUntil: "domcontentloaded",
    });
    await page.getByRole("button", { name: "Abrir menu" }).click();
    const navigation = page.getByRole("navigation", { name: "Menu mobile" });
    await expect(navigation).toBeVisible();
    await navigation.getByText("Empresas", { exact: true }).click();
    const link = navigation.getByRole("link", { name: campaignLinkName });
    await expect(link).toBeVisible();
    await link.click();
    await expectCampaignLoaded(page);
  });

  test("Empresas page links to the separate PROJECTT presentation and funnel", async ({
    page,
  }) => {
    await page.goto("/empresas?utm_source=qa&utm_medium=qa", {
      waitUntil: "domcontentloaded",
    });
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
