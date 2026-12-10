import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { inspectCuratedContent } from "../scripts/lib/curated-context-links.mjs";
import { CURATED_PATHS } from "../scripts/lib/curated-urls.mjs";
const policy = JSON.parse(readFileSync("src/lib/localIndexPolicy.json", "utf8")) as { entities: { path: string; family: string; indexability: string; sitemap: boolean; parent?: string }[] };

const localServices = policy.entities.filter((e) =>
  e.family === "SERVICO_CIDADE" && e.indexability === "index" && e.sitemap);
const eligible = new Set(localServices.map(e => e.path));
const curated = new Set<string>(CURATED_PATHS);

test("malha SSR nas 69 rotas: seção editorial reconhecida pelo gate curado sem destinos não prioritários", async ({ request }) => {
  test.setTimeout(120_000);
  expect(localServices).toHaveLength(69);
  for (const service of localServices) {
    const response = await request.get(service.path, { maxRedirects: 0 });
    expect(response.status(), service.path).toBe(200);
    const html = await response.text();
    // Apenas o HTML recebido por HTTP (sem execução de JS), como no gate curado.
    const section = html.match(/<section\b[^>]*data-local-commercial-links[^>]*>[\s\S]*?<\/section>/)?.[0];
    expect(section, service.path).toBeTruthy();
    expect(section).toContain('aria-labelledby="service-city-related-title"');
    expect(section).toMatch(/<h2\b[^>]*id="service-city-related-title"[^>]*>/);
    const hrefs = [...section!.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
    const [, , slug, city] = service.path.split("/");
    const expected = localServices.filter(e => {
      const [, , otherSlug, otherCity] = e.path.split("/");
      return e.path !== service.path && (otherSlug === slug || otherCity === city);
    }).map(e => e.path).sort();
    const siblings = hrefs.filter(href => href.startsWith("/servicos/"));
    expect(siblings.sort(), service.path).toEqual(expected);
    expect(siblings.every(href => eligible.has(href))).toBe(true);
    expect(new Set(hrefs).size, service.path).toBe(hrefs.length);
    expect(hrefs).toContain("/servicos");
    expect(hrefs).toContain("/areas-atendidas");
    expect(hrefs).toContain(`/tecnico-informatica-${city === "sao-jose-dos-pinhais" ? "sao-jose-pinhais" : city}`);
    // Não basta existir no DOM: o extrator oficial deve reconhecer os links
    // como conteúdo contextual, com destinos distintos no inventário curado.
    const structure = inspectCuratedContent(html, { pagePath: service.path });
    expect(structure.mainCount, service.path).toBe(1);
    const contextual = structure.links.filter((destination: string) => curated.has(destination));
    expect(contextual.length, service.path).toBeGreaterThanOrEqual(3);
    expect(hrefs.every(href => curated.has(href)), service.path).toBe(true);
    expect(contextual, service.path).toEqual(expect.arrayContaining(hrefs));
    const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
    const localHrefs = [...main.matchAll(/<a\b[^>]*href="(\/servicos\/[^/"?#]+\/[^/"?#]+)"/g)].map(m => m[1]);
    expect(localHrefs.filter(href => !eligible.has(href)), service.path).toEqual([]);
    const ctas = [...main.matchAll(/<a\b[^>]*data-ai-entry-route="[^"]+"[^>]*>/g)]
      .map(m => m[0]).filter(a => a.includes(`data-ai-entry-route="${service.path}"`));
    expect(ctas).toHaveLength(2);
    for (const cta of ctas) {
      expect(cta).toContain('href="/funil-indisponivel"');
      expect(cta).toContain('data-wa-funnel="required"');
      expect(cta).toContain('data-wa-editorial-ready="0"');
      if (service.parent?.startsWith("/servicos/"))
        expect(cta).toContain(`data-ai-entry-service="${service.parent.split("/")[2]}"`);
    }
  }
});

test("aliases PJ preservam intenção empresarial e rota distinta; remoto não vira visita", async ({ request }) => {
  for (const slug of ["suporte-tecnico-empresarial", "suporte-empresas", "atendimento-remoto"]) {
    const path = `/servicos/${slug}/curitiba`;
    const html = await (await request.get(path)).text();
    const cta = [...html.matchAll(/<a\b[^>]*data-ai-entry-route="[^"]+"[^>]*>/g)]
      .map(m => m[0]).find(a => a.includes(`data-ai-entry-route="${path}"`));
    expect(cta).toBeTruthy();
    expect(cta).toContain('data-ai-entry-city="Curitiba"');
    if (slug === "atendimento-remoto") {
      expect(cta).toContain('data-ai-entry-intent="remote"');
      expect(cta).not.toContain('data-ai-entry-service=');
    } else {
      expect(cta).toContain('data-ai-entry-intent="business"');
      expect(cta).toContain('data-ai-entry-audience="business"');
      expect(cta).toContain('data-ai-entry-service="suporte-tecnico-empresarial"');
    }
  }
});

test("descobrir serviço não inicia contratação; hidratação mantém malha e CTA", async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const external: string[] = [];
  await context.route("**/*", route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    if (route.request().isNavigationRequest()) external.push(route.request().url());
    return route.abort();
  });
  const path = "/servicos/redes-wifi/curitiba";
  await page.goto(path + "?utm_source=qa&utm_medium=e2e&utm_campaign=local_r2");
  const related = page.locator("main section[data-local-commercial-links]");
  const target = "/servicos/redes-wifi/sao-jose-dos-pinhais";
  const link = related.locator(`a[href="${target}"]`);
  await expect(link).toBeVisible();
  await expect(link).not.toHaveAttribute("data-wa-funnel", "required");
  await link.click();
  await expect(page).toHaveURL(new RegExp(target + "$"));
  expect(await page.locator('[role="dialog"][data-triage="1"]').count()).toBe(0);
  const cta = page.locator(`main a[data-ai-entry-route="${target}"]`).first();
  await expect(cta).toHaveAttribute("data-wa-editorial-ready", "1");
  await expect(cta).toHaveAttribute("data-ai-entry-city", "São José dos Pinhais");
  await expect(cta).toHaveAttribute("data-ai-entry-service", "redes-e-wifi");
  await cta.focus();
  await cta.press("Enter");
  await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("utm_payload_v1") ?? "{}"))).toMatchObject({ utm_source: "qa", utm_medium: "e2e", utm_campaign: "local_r2" });
  expect(context.pages()).toHaveLength(1);
  expect(external).toEqual([]);
});

test("Tingui tem caminho de descoberta a partir da cobertura sem promover outra rota", async ({ request }) => {
  const coverage = await request.get("/areas-atendidas", { maxRedirects: 0 });
  expect(coverage.status()).toBe(200);
  const main = (await coverage.text()).match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
  expect(main).toContain('href="/bairros/tingui"');
  const target = await request.get("/bairros/tingui", { maxRedirects: 0 });
  expect(target.status()).toBe(200);
  const html = await target.text();
  expect(html).toMatch(/<meta[^>]+name="robots"[^>]+content="index,\s*follow"/i);
  expect(html).toContain('href="https://otecnicodeinformatica.com.br/bairros/tingui"');
});

test("fallback SSR não abre WhatsApp automaticamente e preserva canal oficial", async ({ request }) => {
  const response = await request.get("/funil-indisponivel", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  const html = await response.text();
  const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
  expect(main).toContain("Não conseguimos abrir o formulário agora");
  expect(main).toContain('href="https://wa.me/5541997452053?text=');
  expect(main).toContain('data-funnel-skip="1"');
});
