import { test, expect, devices } from "@playwright/test";

/**
 * UX do hub de serviços (mobile + desktop).
 * Garante que nenhum item do hub "pareça clicável" sem destino real:
 *  - todo <a> visível dentro do hub tem href válido (não vazio, não "#")
 *  - nenhum card com cursor-pointer/hover fica sem link interno
 */

const HUB = "/servicos";

const viewports = [
  { nome: "mobile", size: devices["Pixel 7"].viewport },
  { nome: "desktop", size: { width: 1440, height: 900 } },
];

for (const vp of viewports) {
  test(`hub /servicos sem itens falso-clicáveis (${vp.nome})`, async ({ page }) => {
    await page.setViewportSize(vp.size);
    await page.goto(HUB, { waitUntil: "domcontentloaded" });

    const main = page.locator("main");
    await expect(main).toBeVisible();
    await page.waitForLoadState("networkidle");

    // 1) Todo link visível precisa de href utilizável.
    const hrefs = await page.locator("a[href]:visible, a:not([href]):visible").evaluateAll((els) =>
      els.map((el) => ({
        href: el.getAttribute("href"),
        text: (el.textContent || "").trim().slice(0, 60),
      })),
    );
    expect(hrefs.length).toBeGreaterThan(5);
    const semDestino = hrefs.filter(
      (l) => !l.href || l.href === "#" || l.href.trim() === "",
    );
    expect(
      semDestino,
      `Links sem destino: ${JSON.stringify(semDestino)}`,
    ).toHaveLength(0);

    // 2) Cards com aparência clicável precisam conter um link ou ser button.
    const cardsFalsos = await page
      .locator("[class*='cursor-pointer']:visible")
      .evaluateAll((els) =>
        els
          .filter(
            (el) =>
              el.tagName !== "A" &&
              el.tagName !== "BUTTON" &&
              !el.closest("a") &&
              !el.closest("button") &&
              !el.querySelector("a,button") &&
              !el.hasAttribute("onclick") &&
              el.getAttribute("role") !== "button",
          )
          .map((el) => (el.textContent || "").trim().slice(0, 60)),
      );
    expect(
      cardsFalsos,
      `Elementos com cursor-pointer sem ação: ${JSON.stringify(cardsFalsos)}`,
    ).toHaveLength(0);
  });
}

for (const width of [390, 768, 1440]) {
  test(`hub /servicos: motion contextual preserva destino e geometria (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(HUB, { waitUntil: "domcontentloaded" });
    const card = page.locator("a.context-motion-card[href^='/servicos/']").first();
    const arrow = card.locator(".context-motion-arrow");
    await expect(card).toBeVisible();
    await card.scrollIntoViewIfNeeded();
    const href = await card.getAttribute("href");
    const size = await card.evaluate((el) => [el.clientWidth, el.clientHeight]);
    const transform = () => arrow.evaluate((el) => getComputedStyle(el).transform);
    await expect(arrow).toHaveAttribute("aria-hidden", "true");

    await card.focus();
    // Keyboard focus offers the same directional cue without moving the hit target.
    await expect.poll(() => card.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
    await expect.poll(transform).toBe("matrix(1, 0, 0, 1, 4, 0)");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(transform).toBe("none");
    await expect(card).toHaveAttribute("href", href!);
    expect(await card.evaluate((el) => [el.clientWidth, el.clientHeight])).toEqual(size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  });
}

test("mega menu: cue contextual não altera abertura, Escape e destino", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(HUB, { waitUntil: "domcontentloaded" });
  const trigger = page.locator("button.context-menu-trigger").first();
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const panel = page.locator(".context-menu-link").first();
  await expect(panel).toBeVisible();
  const href = await panel.getAttribute("href");
  await panel.hover();
  await expect.poll(() => panel.evaluate((el) => getComputedStyle(el, "::before").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => panel.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(panel).toHaveAttribute("href", href!);
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toHaveCount(0);
});

test("hub: busca local combina filtros e restaura catálogo sem navegação", async ({ page }) => {
  await page.goto(HUB);
  const search = page.getByRole("searchbox", { name: "Buscar serviços" });
  await expect(search).toBeVisible();
  const cards = page.locator("#servicos-lista [data-service-id]");
  const original = await cards.count();
  expect(original).toBeGreaterThan(1);
  await search.fill("zzzz-filtro-sem-resultado");
  await expect(cards).toHaveCount(0);
  await expect(page.getByText("Nenhum serviço nesta combinação.", { exact: false })).toBeVisible();
  await search.fill("SSD");
  await expect(page.locator('[data-service-id="upgrade-ssd-ram"]')).toBeVisible();
  await page.getByLabel("Filtrar por equipamento").selectOption("rede");
  await expect(page.locator('[data-service-id="upgrade-ssd-ram"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await expect(cards).toHaveCount(original);
});

for (const width of [390, 768, 1440]) {
  test(`hub: compara modalidades com links internos e teclado (${width}px)`, async ({ page, context, baseURL }) => {
    await context.route("**/*", route => new URL(route.request().url()).origin === new URL(baseURL!).origin
      ? route.continue() : route.abort());
    await page.setViewportSize({ width, height: 900 });
    await page.goto(HUB, { waitUntil: "domcontentloaded" });
    const region = page.getByRole("region", { name: "Suporte remoto, visita técnica ou bancada?" });
    await expect(region).toBeVisible();
    const links = region.getByRole("link");
    await expect(links).toHaveCount(3);
    for (const [index, href] of ["/atendimento-remoto", "/atendimento-domicilio", "/coleta-e-entrega"].entries()) {
      await expect(links.nth(index)).toHaveAttribute("href", href);
    }
    await links.first().focus();
    await expect(links.first()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(links.nth(1)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(links.nth(2)).toBeFocused();
    expect(await region.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    expect(await region.locator("form, button, [data-wa-funnel]").count()).toBe(0);
  });
}
