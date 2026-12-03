import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";

const QA = "?utm_source=qa&utm_medium=e2e&utm_campaign=diagnostico_360";

test("Diagnóstico 360°: página indexável, caminhos recíprocos e pacote íntegro", async ({ page, request }) => {
  const response = await page.goto("/diagnostico-360" + QA);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "OTI Diagnóstico 360°", exact: true })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/diagnostico-360$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  await expect(page.getByRole("img", { name: /Laudo OTI 360°/ })).toBeVisible();
  expect(await page.locator("main").evaluate(el => el.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
  for (const path of ["/ferramentas", "/diagnostico-tecnico"]) {
    const inbound = await request.get(path);
    expect(inbound.status()).toBe(200);
    expect(await inbound.text()).toContain('href="/diagnostico-360"');
  }
  const sitemap = await request.get("/sitemap-main.xml");
  expect(await sitemap.text()).toContain("/diagnostico-360</loc>");
  const zip = await request.get("/diagnostico360/v2/OTI-Diagnostico360-R2-portatil.zip");
  expect(zip.status()).toBe(200);
  expect(createHash("sha256").update(await zip.body()).digest("hex")).toBe("e3557eeb62066307f406b52dab9661a0e7f2eb920549034d4d46b75912fd5ac5");
});

test("demo: dados fictícios, edição de orçamento e exportação JSON", async ({ page }) => {
  await page.goto("/diagnostico-360" + QA);
  await page.getByRole("link", { name: "Explorar laudo interativo" }).click();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
  await expect(page.locator("#notice")).toContainText(/dados sintéticos/i);
  const item = page.locator("#quote .quote").first();
  await item.locator("input").fill("123,45");
  await item.locator("select").selectOption("include");
  await expect(page.locator(".totalbox")).toContainText(/123,45/);
  const download = page.waitForEvent("download");
  await page.locator("#export-json").click();
  expect((await download).suggestedFilename()).toMatch(/\.json$/);
  await page.getByRole("link", { name: /Voltar ao Diagnóstico 360/ }).click();
  await expect(page.getByRole("heading", { name: "OTI Diagnóstico 360°", exact: true })).toBeVisible();
});
