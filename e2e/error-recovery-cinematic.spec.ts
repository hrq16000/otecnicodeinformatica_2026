import { test, expect } from "@playwright/test";

const unknownRoute = "/oti-rota-inexistente-visual-551";

for (const width of [390, 768, 1440]) {
  test(`404 cinematográfica: ${width}px, status real, navegação e movimento reduzido`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(unknownRoute);
    expect(response?.status()).toBe(404);
    const recovery = page.getByTestId("not-found");
    await expect(recovery.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.locator('link[rel="canonical"], script[type="application/ld+json"]')).toHaveCount(0);
    await expect(recovery.getByRole("link", { name: "Voltar para a Base (Home)" })).toHaveAttribute("href", "/");
    await expect(recovery.getByRole("link", { name: "Chamar o técnico pelo canal oficial" })).toHaveAttribute("href", "/contato");
    expect(await recovery.evaluate((el) => {
      const bounds = el.getBoundingClientRect();
      return bounds.width <= window.innerWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1;
    })).toBeTruthy();
    expect(await recovery.evaluate((el) => el.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length)).toBe(0);
  });
}

test("404: busca e console locais, sem envio WhatsApp", async ({ page }) => {
  await page.goto(unknownRoute);
  const recovery = page.getByTestId("not-found");
  const input = recovery.getByLabel("Comando do console");
  await input.fill("ping");
  await input.press("Enter");
  await expect(recovery.getByRole("status").filter({ hasText: "Nenhum teste de rede foi executado" })).toBeVisible();
  await recovery.getByRole("button", { name: "Reconectar circuito (simulação)" }).click();
  await expect(recovery.getByRole("button", { name: "Circuito virtual restaurado! (simulação)" })).toHaveAttribute("aria-pressed", "true");
  const search = recovery.getByLabel("Encontre uma solução pelo sintoma");
  await search.fill("notebook nao liga");
  await expect(recovery.getByRole("link", { name: "Não liga", exact: true })).toHaveAttribute("href", "/problemas/notebook-nao-liga");
  await search.fill("sintoma desconhecido xyz");
  await expect(recovery.getByText("Nenhuma correspondência direta.", { exact: false })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(unknownRoute + "$"));
});

test("404 sem JavaScript mantém caminhos seguros e texto acessível", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    const response = await page.goto(unknownRoute);
    expect(response?.status()).toBe(404);
    const recovery = page.getByTestId("not-found");
    await expect(recovery.getByRole("heading", { level: 1 })).toHaveText("Página não encontrada");
    await expect(recovery.getByRole("link", { name: "Voltar para a Base (Home)" })).toHaveAttribute("href", "/");
    await expect(recovery.getByRole("link", { name: "Identificar um problema", exact: false })).toHaveAttribute("href", "/problemas");
    await expect(recovery.getByRole("link", { name: "Não liga", exact: false })).toHaveAttribute("href", "/problemas/notebook-nao-liga");
  } finally {
    await context.close();
  }
});
