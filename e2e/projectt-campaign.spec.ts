import { expect, test } from "@playwright/test";

test.describe("PROJECTT security campaign", () => {
  test("renders the campaign and opens its dedicated evaluation flow", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#projectt-campaign h1")).toContainText("Seu condomínio");
    await page.waitForFunction(() => document.querySelector("#projectt-campaign")?.classList.contains("js"));
    const finalScene = page.locator('.scene-choice[data-scene="2"]');
    await finalScene.click();
    await expect(page.locator('.scene-img[data-visual="2"]')).toHaveClass(/scene-active/);
    await expect(page.locator("#scene-number")).toHaveText("03 / 03");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await page.locator('a[data-projectt-open="true"]:visible').first().click();
    const dialog = page.getByRole("dialog", { name: "Qual é o seu empreendimento?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("radio", { name: "Condomínio residencial" }).click();
    await dialog.getByRole("button", { name: "Continuar" }).click();
    await expect(dialog.getByLabel("Cidade / UF")).toBeVisible();
    await expect(page.locator('[data-testid="whatsapp-float"]')).toBeHidden();
    expect(errors).toEqual([]);
  });
  test("keeps reveal content visible when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector("#projectt-campaign")?.classList.contains("js"));
    await expect(page.locator("#projectt-campaign .reveal").first()).toHaveClass(/seen/);
  });
});
