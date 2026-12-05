import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Gate de acessibilidade das rotas públicas de maior tráfego orgânico.
 * Fail-closed: qualquer violação axe séria/crítica reprova o deploy.
 * Cobre também operabilidade por teclado (foco visível e navegação por Tab).
 */
const ROTAS_PUBLICAS = [
  "/",
  "/problemas",
  "/problemas/computador-lento",
  "/problemas/tela-azul",
  "/problemas/wifi-instavel",
  "/empresas",
  "/servicos",
  "/como-funciona",
  // Fase 3 — biblioteca técnica (glossário + ferramentas)
  "/glossario",
  "/glossario/bsod",
  "/ferramentas",
  "/ferramentas/checklist-computador-lento",
] as const;

test.describe("Acessibilidade — rotas públicas", () => {
  for (const rota of ROTAS_PUBLICAS) {
    test(`sem violações axe sérias/críticas em ${rota}`, async ({ page }) => {
      await page.goto(rota);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      const graves = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(graves.map((v) => `${rota} → ${v.id}: ${v.nodes.length} nó(s)`)).toEqual([]);
    });
  }

  test("cartões de serviço em /como-funciona têm contraste estável desde a primeira pintura", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/como-funciona", { waitUntil: "domcontentloaded" });
    const card = page.getByRole("link", { name: /Montagem de PC.*PCs personalizados/i });
    await expect(card).toBeVisible();
    await expect(card).toHaveCSS("opacity", "1");
    await expect(card).toHaveCSS("animation-name", "none");
    await card.scrollIntoViewIfNeeded();
    await card.focus();
    await expect(card).toBeFocused();
    const results = await new AxeBuilder({ page }).include('a[href$="montagem-pc"]').withRules(["color-contrast"]).analyze();
    expect(results.violations).toEqual([]);
    if (await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)) {
      await card.hover();
      const hover = await new AxeBuilder({ page }).include('a[href$="montagem-pc"]').withRules(["color-contrast"]).analyze();
      expect(hover.violations).toEqual([]);
    }
  });

  test("hub /problemas tem H1 único e landmark main único", async ({ page }) => {
    await page.goto("/problemas");
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
  });

  // Regressão F4: os templates serviço × bairro/cidade não podem entregar
  // conteúdo editorial fora do landmark main, nem depender de hidratação.
  for (const rota of ["/servicos/formatacao-computador/cic", "/servicos/atendimento-remoto/curitiba"]) {
    test(`landmark editorial SSR único em ${rota}`, async ({ request, page }) => {
      const response = await request.get(rota);
      expect(response.ok()).toBeTruthy();
      const html = await response.text();
      expect(html.match(/<main\b/gi)).toHaveLength(1);
      expect(html).toMatch(/<main\b[^>]*>[\s\S]*?<h1\b[\s\S]*?<\/main>/i);
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(rota, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("main")).toHaveCount(1);
        await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      }
    });
  }

  test("primeiro elemento focável do hub recebe foco visível via teclado", async ({ page }) => {
    await page.goto("/problemas");
    await page.keyboard.press("Tab");
    const focado = page.locator(":focus");
    await expect(focado).toHaveCount(1);
    const estilo = await focado.evaluate((el) => {
      const s = getComputedStyle(el);
      return `${s.outlineStyle}|${s.outlineWidth}|${s.boxShadow}`;
    });
    expect(estilo).not.toBe("none|0px|none");
  });
});

// A11y #562: valida a integração real dos assets Vite no portal (não fixture).
for (const width of [390, 768, 1440]) {
  test(`skip link e teclado após hidratação — ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto("/problemas?utm_source=qa&utm_medium=e2e&utm_campaign=a11y_integrado", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator("link[data-oti-a11y]")).toHaveCount(2);
    const skip = page.locator("a[data-oti-skip-link]");
    await expect(skip).toHaveCount(1);
    await expect(page.getByRole("main")).toHaveCount(1);
    const entry = await page.evaluate(() => ({
      color: getComputedStyle(document.documentElement).getPropertyValue("--oti-color-bg").trim().toLowerCase(),
      motion: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--oti-duration-normal")),
    }));
    expect(entry).toEqual({ color: "#f8fafc", motion: 0 });
    // Reiniciar o foco nativo sem alterar a ordem DOM nem a URL da visita.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await expect.poll(() => skip.evaluate(el => {
      const style = getComputedStyle(el);
      return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
    })).toBe(true);
    const before = page.url();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    expect(page.url()).toBe(before);
    // A navegação premium não duplica o hambúrguer no desktop. Exercitar
    // o acionador visível de cada breakpoint, não um botão CSS-oculto.
    const mobileMenu = page.locator('button[aria-controls="site-menu"]');
    await expect(mobileMenu).toHaveCount(1);
    const mobilePanel = page.locator("#site-menu");
    await expect(mobilePanel).toHaveCount(1);
    await expect(mobilePanel).toBeHidden();
    await expect(mobilePanel.locator("a, button, summary")).toHaveCount(0);
    const desktop = width >= 1024;
    const desktopMenu = page.getByRole("navigation", { name: "Navegação principal", exact: true }).getByRole("button", { name: "Serviços", exact: true });
    if (desktop) await expect(mobileMenu).toBeHidden();
    const menu = desktop ? desktopMenu : mobileMenu;
    await expect(menu).toBeVisible();
    await expect(menu).toBeEnabled();
    await menu.focus();
    await expect(menu).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    if (desktop) {
      const panel = page.getByRole("region", { name: "Serviços", exact: true });
      await expect(panel).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(panel.getByRole("link", { name: "Todos os serviços", exact: true })).toBeFocused();
    }
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeFocused();
    if (desktop) await expect(page.getByRole("region", { name: "Serviços", exact: true })).toBeHidden();
    else {
      await expect(mobilePanel).toHaveCount(1);
      await expect(mobilePanel).toBeHidden();
      await expect(mobilePanel.locator("a, button, summary")).toHaveCount(0);
      await expect(mobileMenu).toHaveAttribute("aria-controls", "site-menu");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

// F3 R2: representative internal surfaces, no real lead or offsite navigation.
for (const width of [390, 768, 1440]) {
  test(`F3 R2 — páginas internas, breadcrumb e conteúdo estático — ${width}px`, async ({ page, request }, info) => {
    test.skip(info.project.name !== "chromium", "Matriz explícita em Chromium");
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
    for (const path of ["/contato", "/atendimento-remoto", "/solucoes", "/faq"]) {
      const url = `${path}?utm_source=qa&utm_medium=e2e&utm_campaign=fila_zero_f3_r2`;
      const html = await request.get(url);
      expect(html.ok()).toBe(true);
      expect(await html.text()).toMatch(/<h1\b/i);
      const response = await page.goto(url, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const crumb = page.getByRole("navigation", { name: "Breadcrumb", exact: true });
      await expect(crumb.locator('[aria-current="page"]')).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
      await expect(page.locator(".anim-ready:not(.anim-visible)")).toHaveCount(0);
    }
  });
}

// F3 R4: exercise the real portal, including an actual failed initial image request.
// Do not replace the image with a mock and do not navigate to the external CTA.
for (const width of [390, 768, 1440]) {
  test(`F3 R4 — imagem recuperada, voltar ao topo e procedimentos — ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== "chromium", "Matriz explícita em Chromium");
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));

    const primary = width < 720
      ? "hero-640-compact-v2.avif"
      : width < 1024 ? "hero-640.webp" : "hero-1280.webp";
    let failures = 0;
    await page.route(`**/fotos/home-2026/${primary}`, async (route) => {
      failures++;
      await route.abort("failed");
    });
    const response = await page.goto("/?utm_source=qa&utm_medium=e2e&utm_campaign=fila_zero_f3_r4");
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const scene = page.locator("[data-hero-photo-rotation]");
    const image = scene.locator("img");
    await expect(image).toHaveCount(1);
    await expect.poll(() => image.evaluate((element, failedAsset) => {
      const img = element as HTMLImageElement;
      return img.complete && img.naturalWidth > 0 && !img.currentSrc.endsWith(failedAsset);
    }, primary)).toBe(true);
    expect(failures).toBeGreaterThan(0);
    await expect(image).toHaveAttribute("fetchpriority", "high");
    await expect(scene.locator("source")).toHaveCount(0);
    await expect(scene.getByRole("button")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);

    const top = page.getByRole("button", { name: "Voltar ao topo", exact: true });
    await expect(top).toHaveCount(0);
    await page.evaluate(() => window.scrollTo({ top: 900, left: 0, behavior: "instant" }));
    await expect(top).toBeVisible();
    await top.focus();
    await expect(top).toBeFocused();
    await top.press("Enter");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.getByTestId("site-header").locator('a[href="/"]')).toBeFocused();
    await expect(top).toHaveCount(0);

    const procedures = await page.goto("/procedimentos-placa?utm_source=qa&utm_medium=e2e&utm_campaign=fila_zero_f3_r4");
    expect(procedures?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(main.locator(".anim-ready, a button, button a")).toHaveCount(0);
    const comparison = main.getByRole("region", { name: /Comparativo Rápido/ });
    await expect(comparison.getByRole("columnheader")).toHaveCount(4);
    await comparison.focus();
    await expect(comparison).toBeFocused();
    const cardLink = main.getByRole("link", { name: "Saiba mais sobre Reflow BGA" });
    await expect(cardLink).toHaveAttribute("href", "/procedimentos/reflow-bga-curitiba");
    await cardLink.focus();
    await expect(cardLink).toBeFocused();
    await expect(main.getByRole("link", { name: "Agendar Coleta" })).toHaveAttribute("href", "/coleta-formulario");
    await expect(main.getByRole("link", { name: "Consultar via WhatsApp" })).toHaveAttribute("data-cta-location", "procedimentos_placa_cta");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  });
}


// F3 R7 (#409) — informação honesta no SSR e cadastro operável, sem enviar dados.
test("F3 R7 — parceiro: informação sem promessa e controles acessíveis", async ({ page, request }) => {
  const response = await request.get("/seja-parceiro");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toContain("sem garantia de chamados ou contratação");
  expect(html).not.toMatch(/maior rede de assistência técnica|demanda constante|receba chamados técnicos|mais chamados recebe/i);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
  await page.goto("/seja-parceiro", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(main.locator("a button, a[href] a[href], button a[href]")).toHaveCount(0);
  await expect(main.getByText(/A participação depende de avaliação, sem garantia de chamados ou contratação/)).toBeVisible();
  const cta = main.getByRole("link", { name: "Quero me cadastrar", exact: true });
  await expect(cta).toHaveAttribute("href", "#formulario");
  await cta.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#formulario$/);
  const form = main.locator("#formulario");
  await expect(form.getByRole("button", { name: "Enviar Cadastro pelo WhatsApp" })).toBeDisabled();
  await expect(form.getByRole("combobox", { name: "Tempo de experiência" })).toBeVisible();
  await expect(form.getByRole("combobox", { name: "Possui ferramentas próprias?" })).toBeVisible();
  await form.getByLabel("Nome completo *", { exact: true }).fill("QA Sintético");
  await form.getByLabel("Cidade / Região de atuação *", { exact: true }).fill("Curitiba");
  await form.getByRole("combobox", { name: "Principal especialidade *", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("option", { name: "Conserto de PC e Notebook", exact: true }).click();
  const submit = form.getByRole("link", { name: "Enviar Cadastro pelo WhatsApp", exact: true });
  await expect(submit).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  await expect(submit).toHaveAttribute("rel", "noopener noreferrer");
  await expect(main.locator("a button, a[href] a[href], button a[href]")).toHaveCount(0);
  await form.getByLabel("Nome completo *", { exact: true }).fill("");
  await expect(form.getByRole("button", { name: "Enviar Cadastro pelo WhatsApp" })).toBeDisabled();
  // O teste não clica no WhatsApp nem no cadastro da plataforma externa.
});

// F3 R7 (#642/#641): o convite à triagem no menu deve apontar para a entrada SSR vigente.
for (const width of [390, 1440]) {
  test(`F3 R7 — atalho do menu chega à triagem Local First — ${width}px`, async ({ page, request }) => {
    const home = await request.get("/");
    expect(home.ok()).toBeTruthy();
    expect(await home.text()).toMatch(/id="diagnostico-ia"/);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
    await page.goto("/problemas", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    let cta: ReturnType<typeof page.getByRole>;
    if (width >= 1024) {
      const navigation = page.getByRole("navigation", { name: "Navegação principal", exact: true });
      const problems = navigation.getByRole("button", { name: "Problemas", exact: true });
      // The global hydration marker does not prove the local menu committed.
      await expect(problems).toBeEnabled();
      await expect(problems).toHaveAttribute("aria-expanded", "false");
      await problems.focus();
      await page.keyboard.press("Enter");
      await expect(problems).toHaveAttribute("aria-expanded", "true");
      cta = navigation.getByRole("region", { name: "Problemas", exact: true }).getByRole("link", { name: "Fazer triagem", exact: true });
    } else {
      const toggle = page.locator('button[aria-controls="site-menu"]');
      await expect(toggle).toBeEnabled();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      const menu = page.locator("#site-menu");
      await menu.locator("summary").filter({ hasText: /^Meu problema — explorar$/ }).click();
      cta = menu.getByRole("link", { name: "Fazer triagem", exact: true });
    }
    await expect(cta).toHaveAttribute("href", "/#diagnostico-ia");
    await cta.focus();
    await expect(cta).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/#diagnostico-ia$/);
    await expect(page.locator("#diagnostico-ia")).toBeInViewport();
  });
}
