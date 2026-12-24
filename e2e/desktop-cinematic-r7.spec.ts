import { test, expect } from "@playwright/test";

test.use({
  javaScriptEnabled: false,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});

test("Desktop R7 native inspection preserves SSR and keyboard accessibility", async ({
  page,
}) => {
  await page.goto(
    "/servicos/manutencao-de-computador?utm_source=qa&utm_medium=qa",
    { waitUntil: "domcontentloaded" },
  );
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("Manutenção e conserto");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://otecnicodeinformatica.com.br/servicos/manutencao-de-computador",
  );
  const group = page.getByRole("group", {
    name: "Frentes de investigação do computador",
  });
  await expect(group.getByRole("radio", { name: "Alimentação" })).toBeChecked();
  const cooling = group.getByRole("radio", { name: "Processamento" });
  await cooling.focus();
  await cooling.press("Space");
  await expect(cooling).toBeChecked();
  await expect(page.locator('[data-panel="cooling"]')).toBeVisible();
  await expect(page.locator('[data-panel="energy"]')).toBeHidden();
  const summary = page
    .locator(".repair-computador-options summary")
    .filter({ hasText: "Sem energia" });
  await summary.focus();
  await summary.press("Enter");
  await expect(summary.locator("..")).toHaveAttribute("open", "");
  await expect(page.locator(".repair-computador-primary")).toHaveAttribute(
    "data-wa-funnel",
    "required",
  );
  await expect(page.locator(".repair-computador-primary")).toHaveAttribute(
    "data-ai-entry-service",
    "manutencao-de-computador",
  );
});
