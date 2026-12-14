import { test, expect } from "@playwright/test";
import { SITE_URL } from "./site-env";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:8080";

test.describe("SEO — sitemap & robots", () => {
  test("robots.txt allows core routes", async ({ request }) => {
    const res = await request.get(`${BASE}/robots.txt`);
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    expect(body).toMatch(/User-agent:\s*\*/i);
    expect(body).not.toMatch(/^Disallow:\s*\/\s*$/m);
  });

  test("sitemap-main.xml contains canonical routes", async ({ request }) => {
    const res = await request.get(`${BASE}/sitemap-main.xml`);
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    const urls = [...body.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(urls).toContain(`${SITE_URL}/precos-e-politicas`);
    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).toContain(`${SITE_URL}/oferta-suporte-brasil`);
    expect(urls).not.toContain(`${SITE_URL}/assistencia-tecnica-curitiba`);
    expect(urls).not.toContain(`${SITE_URL}/empresas`);
    expect(urls).not.toContain(`${SITE_URL}/termos-e-condicoes`);
  });

  test("sitemap-servicos.xml inclui a página dedicada de conserto de impressora", async ({ request }) => {
    const res = await request.get(`${BASE}/sitemap-servicos.xml`);
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    const urls = [...body.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(urls).toContain(`${SITE_URL}/conserto-impressora-curitiba`);
  });

  for (const { path, robots, description } of [
    { path: "/empresas", robots: "noindex, follow", description: "Solicite atendimento técnico empresarial" },
    { path: "/oferta-suporte-brasil", robots: "index, follow", description: "Solicite suporte de informática em todo o Brasil" },
    { path: "/oferta-suporte-curitiba", robots: "index, follow", description: "Suporte remoto e atendimento presencial de informática em Curitiba e RMC." },
    { path: "/conserto-impressora-curitiba", robots: "index, follow", description: "Assistência técnica e conserto de impressora em Curitiba" },
  ]) {
    test(`${path}: robots e descrição presentes no head SSR, sem JavaScript`, async ({ request }) => {
      // Não aceitar tags reveladas apenas durante a hidratação ou em um template
      // suspenso do body. Repetir a leitura para exercitar também a resposta quente.
      for (let attempt = 0; attempt < 3; attempt++) {
        const response = await request.get(`${BASE}${path}?utm_source=qa&utm_medium=e2e&utm_campaign=ssr_metadata`);
        expect(response.status()).toBe(200);
        const html = await response.text();
        const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
        expect(head).not.toBe("");
        const meta = (name: string) => [...head.matchAll(/<meta\b[^>]*>/gi)]
          .map(([tag]) => tag)
          .filter(tag => new RegExp(`\\bname=["']${name}["']`, "i").test(tag))
          .map(tag => tag.match(/\bcontent=["']([^"']*)["']/i)?.[1] ?? "");
        expect(meta("robots")).toHaveLength(1);
        expect(meta("robots")[0]).toBe(robots);
        expect(meta("description")).toHaveLength(1);
        expect(meta("description")[0]).toContain(description);
      }
    });
  }

  test("/assistencia-tecnica-curitiba canonical self-references", async ({ page }) => {
    await page.goto(`${BASE}/assistencia-tecnica-curitiba`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toContain("/assistencia-tecnica-curitiba");
  });
});

// Catalog integration is part of the mandatory SEO suite in both browsers.

const route = "/servicos?utm_source=qa&utm_medium=e2e&utm_campaign=services_catalog";

for (const width of [390, 768, 1440]) {
  test("catálogo de serviços: " + width + "px, filtro, FAQ e paridade sem WhatsApp", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    const cards = page.locator("[data-service-id]");
    const questions = page.locator("[data-faq-id]");
    await expect(cards).toHaveCount(14);
    await expect(questions).toHaveCount(12);
    const filter = page.getByLabel("Filtrar por categoria");
    await expect(filter).toBeVisible();
    await filter.selectOption("hardware");
    await expect(cards).toHaveCount(5);
    await expect(page.locator('[data-service-id]:not([data-category="hardware"])')).toHaveCount(0);
    await filter.selectOption("correlatos");
    await expect(cards).toHaveCount(4);
    await filter.selectOption("");
    await expect(cards).toHaveCount(14);

    const search = page.getByLabel("Buscar nas perguntas frequentes");
    await search.fill("ransomware");
    const ransomware = page.locator('[data-faq-id="ransomware"]');
    await expect(ransomware).toBeVisible();
    await expect(page.locator('[data-faq-id="wifi"]')).toBeHidden();
    const summary = ransomware.locator("summary");
    await summary.focus();
    await summary.press("Enter");
    await expect(ransomware).toHaveAttribute("open", "");
    await expect(ransomware.locator("[data-faq-answer]")).toBeVisible();
    await search.fill("zz-sem-correspondencia-zz");
    await expect(page.getByRole("status").filter({ hasText: "Nenhuma pergunta encontrada." })).toBeVisible();
    await search.fill("wi fi");
    await expect(page.locator('[data-faq-id="wifi"]')).toBeVisible();
    await search.fill("");
    await expect(page.locator("[data-faq-id]:not([hidden])")).toHaveCount(12);
    const faq = await page.locator('script[data-schema-key="faq"]').textContent();
    const schema = JSON.parse(faq ?? "{}");
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(12);
    expect(schema.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => [q.name, q.acceptedAnswer.text]))
      .toEqual(await questions.evaluateAll((items) => items.map((item) => [
        item.querySelector("[data-faq-question]")?.textContent,
        item.querySelector("[data-faq-answer]")?.textContent,
      ])));
    await expect(page.locator('script[data-schema-key="local-business"]')).toHaveCount(1);
    await expect(page.locator('script[data-schema-key="faq"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
    await expect(page.locator('[data-cta-location="servicos_hub_hero"]')).toHaveAttribute("data-wa-funnel", "required");
    await expect(page).toHaveURL(/\/servicos\?utm_source=qa/);
  });
}

test("sem JavaScript: 14 serviços e FAQ navegável por teclado", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("[data-service-id]")).toHaveCount(14);
    await expect(page.locator("[data-faq-id]")).toHaveCount(12);
    await expect(page.getByLabel("Filtrar por categoria")).toBeHidden();
    await expect(page.getByLabel("Buscar nas perguntas frequentes")).toBeHidden();
    const question = page.locator('[data-faq-id="backup-formatacao"]');
    await question.locator("summary").focus();
    await question.locator("summary").press("Enter");
    await expect(question.locator("[data-faq-answer]")).toBeVisible();
    const schema = JSON.parse((await page.locator('script[data-schema-key="faq"]').textContent()) ?? "{}");
    expect(schema.mainEntity).toHaveLength(12);
  } finally {
    await context.close();
  }
});


// Slugs inexistentes devem produzir um 404 HTTP antes do streaming, não apenas
// renderizar a recuperação em uma resposta 200. Casos do monitor 48145958614.
const missingDynamicRoutes = [
  "/servicos/formatacao/bairro-que-nao-existe-xyz",
  "/servicos/formatacao/centro-inexistente-xyz",
  "/marcas/marca-inexistente-xyz",
  "/marcas/dell-inexistente",
  "/problemas/problema-inexistente-xyz",
  "/problemas/tela-azul-inexistente-xyz",
  "/procedimentos/procedimento-inexistente-xyz",
  "/procedimentos/reballing-inexistente-xyz",
  "/blog/post-que-nao-existe-2026",
];

test.describe("SEO — status HTTP de slugs dinâmicos", () => {
  for (const path of missingDynamicRoutes) {
    test(`404 SSR sem redirecionamento: ${path}`, async ({ request }) => {
      for (const query of ["", "?utm_source=qa&utm_medium=e2e"]) {
        const response = await request.get(`${BASE}${path}${query}`, { maxRedirects: 0 });
        expect(response.status()).toBe(404);
        const html = await response.text();
        expect(html).toContain("Página não encontrada");
        expect(html).toMatch(/<meta\b[^>]*content=["']noindex,\s*nofollow["'][^>]*>/i);
        expect(html).not.toMatch(/<link\b[^>]*rel=["']canonical["']/i);
        expect(html).not.toMatch(/<script\b[^>]*type=["']application\/ld\+json["']/i);
      }
    });
  }

  test("recuperação permanece visível sem JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await context.newPage();
      const response = await page.goto(`${BASE}/marcas/marca-inexistente-xyz`);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeVisible();
      await expect(page.locator('a[href="/"]').first()).toBeVisible();
    } finally {
      await context.close();
    }
  });

  for (const path of [
    "/marcas/dell",
    "/problemas/upgrade-deu-problema",
    "/procedimentos/reballing-bga-curitiba",
    "/blog/quando-trocar-hd-por-ssd",
    "/servicos/formatacao-computador/curitiba",
    "/servicos/formatacao-computador/cic",
  ]) {
    test(`rota válida mantém HTTP 200: ${path}`, async ({ request }) => {
      const response = await request.get(`${BASE}${path}`, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
    });
  }
});
