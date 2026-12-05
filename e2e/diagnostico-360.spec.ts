import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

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
  const zip = await request.get("/diagnostico360/v2/OTI-Diagnostico360-R2.1-portatil.zip");
  expect(zip.status()).toBe(200);
  expect(createHash("sha256").update(await zip.body()).digest("hex")).toBe("67941054fa907609c32a462817406f4d8dbbd2f2e28b3623e793a9f928633d46");
});

test("Laudo manual: identificação, conclusão, orçamento e exportação", async ({ page }) => {
  await page.goto("/diagnostico-360" + QA);
  await page.getByRole("link", { name: "Criar laudo técnico", exact: true }).click();
  await expect(page).toHaveURL(/\/diagnostico360\/v2\/laudo\.html$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
  await expect(page.locator("#notice")).toContainText(/nenhuma coleta automatizada/i);
  await expect(page.locator("#quote .quote")).toHaveCount(0);
  await page.locator("#client").fill("Cliente QA");
  await page.locator("#order").fill("QA-001");
  await page.locator("#manual-device").fill("Notebook QA");
  await page.locator("#manual-findings").fill("Verificação controlada");
  await page.locator("#manual-conclusion").fill("Conclusão registrada");
  await page.locator("#custom-name").fill("Limpeza");
  await page.locator("#custom-price").fill("123,45");
  await page.locator("#add").click();
  await page.locator("#quote select").selectOption("include");
  await expect(page.locator("#total")).toContainText(/123,45/);
  const download = page.waitForEvent("download");
  await page.locator("#export-json").click();
  const exported = await download;
  const path = await exported.path();
  expect(path).toBeTruthy();
  const data = JSON.parse(await readFile(path!, "utf8"));
  expect(data).toMatchObject({
    manual: true, demo: false, client: "Cliente QA", order: "QA-001",
    manualDevice: "Notebook QA", manualFindings: "Verificação controlada",
    manualConclusion: "Conclusão registrada",
    quote: { items: [{ title: "Limpeza", price: 12345, state: "include" }] },
  });
  const htmlPromise = page.waitForEvent("download");
  await page.locator("#export-html").click();
  const html = await htmlPromise;
  const htmlPath = await html.path();
  expect(htmlPath).toBeTruthy();
  const htmlContents = await readFile(htmlPath!, "utf8");
  expect(htmlContents).toContain("Conclusão registrada");
  expect(htmlContents).not.toContain("DEMONSTRAÇÃO — cliente fictício");
  await page.locator("#current-json").setInputFiles({
    name: "invalid.json", mimeType: "application/json", buffer: Buffer.from('{"invalid":true}'),
  });
  await expect(page.locator("#import-status")).toContainText(/importação não realizada/i);
  await expect(page.locator("#client")).toHaveValue("Cliente QA");
  await page.locator("#current-json").setInputFiles({
    name: "reabrir.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)),
  });
  await expect(page.locator("#import-status")).toContainText(/laudo importado localmente/i);
  await expect(page.locator("#manual-conclusion")).toHaveValue("Conclusão registrada");
  await expect(page.locator("#total")).toContainText(/123,45/);
  await page.getByRole("link", { name: /Voltar ao Diagnóstico 360/ }).click();
  await expect(page.getByRole("heading", { name: "OTI Diagnóstico 360°", exact: true })).toBeVisible();
});

test("Laudo: importa módulos de coleta local e distingue dado fictício", async ({ page }) => {
  await page.goto("/diagnostico-360" + QA);
  await page.getByRole("link", { name: "Criar laudo técnico", exact: true }).click();
  const fixture = {
    version: "2.0.0", created: "2026-01-01T00:00:00Z", client: "QA",
    demo: true,
    sections: {
      system: { status: "ok", data: [{ manufacturer: "Equipamento QA", model: "Modelo QA" }] },
      cpu: { status: "ok", data: [{ name: "CPU QA", cores: 4 }] },
    },
  };
  await page.locator("#current-json").setInputFiles({
    name: "fixture.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator("#import-status")).toContainText(/laudo importado localmente/i);
  await expect(page.locator("#notice")).toContainText(/dados sintéticos/i);
  await expect(page.locator("#metrics")).toContainText("4 núcleo(s)");
  await expect(page.locator("#meta")).toContainText("Equipamento QA Modelo QA");
  expect(await page.locator("main").evaluate(el => el.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
});

test("Laudo: rejeita comparação incompatível sem alterar o laudo atual", async ({ page }) => {
  await page.goto("/diagnostico360/v2/laudo.html");
  await page.locator("#client").fill("Cliente sintético");
  await page.locator("#previous-json").setInputFiles({
    name: "versao-incompativel.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: "incompatível", sections: {} })),
  });
  await expect(page.locator("#compare-message")).toContainText(/importação não realizada/i);
  await expect(page.locator("#client")).toHaveValue("Cliente sintético");
});
