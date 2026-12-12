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
    const opener = page.locator('a[data-projectt-open="true"]:visible').first();
    await opener.click();
    const dialog = page.locator('[data-projectt-funnel="1"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Qual é o seu empreendimento?" })).toBeVisible();
    await dialog.getByRole("radio", { name: "Condomínio residencial" }).click();
    await dialog.getByRole("button", { name: "Continuar" }).click();
    await expect(dialog.getByRole("heading", { name: "Onde e como podemos ajudar?" })).toBeVisible();
    await dialog.getByLabel("Cidade / UF").fill("Curitiba / PR");
    await dialog.getByLabel("O que deseja avaliar ou modernizar?").fill("Controle de visitantes e modernização de acesso.");
    await dialog.getByRole("button", { name: "Revisar solicitação" }).click();
    await expect(dialog.getByRole("heading", { name: "Revise sua solicitação" })).toBeVisible();
    await expect(dialog).toContainText("Curitiba / PR");
    await expect(dialog).toContainText("Controle de visitantes e modernização de acesso.");
    await expect(dialog.locator('a[href*="wa.me/"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="whatsapp-float"]')).toBeHidden();
    const currentUrl = new URL(page.url());
    expect(currentUrl.pathname).toBe("/seguranca-eletronica");
    expect(currentUrl.searchParams.get("utm_source")).toBe("qa");
    await dialog.getByRole("button", { name: "Fechar solicitação" }).click();
    await expect(opener).toBeFocused();
    expect(errors).toEqual([]);
  });
  test("keeps reveal content visible when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector("#projectt-campaign")?.classList.contains("js"));
    await expect(page.locator("#projectt-campaign .reveal").first()).toHaveClass(/seen/);
  });
});
