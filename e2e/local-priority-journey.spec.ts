import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";

const paths = [
  "/tecnico-informatica-curitiba",
  "/tecnico-informatica-sao-jose-pinhais",
  "/atendimento-domicilio",
] as const;
const ctas = [
  ["tecnico_curitiba_hero", "tecnico_curitiba_final"],
  ["cidade_hero", "cidade_final"],
  ["page_hero", "domicilio-cta", "domicilio_servicos_endereco", "final_cta_location"],
];
const qa = "?utm_source=qa-f3&utm_medium=e2e&utm_campaign=local";
const dialogSelector = '[role="dialog"][data-triage="1"]';
type QAWindow = Window & { __localQaWA: string[] };

async function isolate(context: BrowserContext, page: Page, baseURL: string) {
  const origin = new URL(baseURL).origin;
  await page.addInitScript(() => {
    const w = window as QAWindow;
    w.__localQaWA = [];
    window.open = ((url?: string | URL) => {
      w.__localQaWA.push(String(url));
      return null;
    }) as typeof window.open;
  });
  await context.route("**/*", async route => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.origin !== origin || !["GET", "HEAD"].includes(req.method()) || u.pathname.startsWith("/_serverFn/")) {
      await route.abort();
    } else {
      await route.continue();
    }
  });
}

async function open(page: Page, path: string) {
  expect((await page.goto(path + qa))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  await expect(page.locator("h1")).toBeVisible();
  const reject = page.getByRole("button", { name: /^Recusar$/i });
  if (await reject.isVisible()) await reject.click();
  const composer = page.locator("[data-local-priority-entry] .oti-entry");
  await expect(composer).toHaveCount(1);
  await expect(composer.locator("textarea")).toBeEnabled();
  return composer;
}

for (const width of [390, 768, 1440]) {
  test(`Local F3 — primeira dobra e teclado em ${width}px`, async ({ page, context, baseURL }) => {
    test.setTimeout(90000);
    await isolate(context, page, baseURL!);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of paths) {
      const composer = await open(page, path);
      await expect(page.locator(".oti-entry")).toHaveCount(1);
      const textarea = composer.locator("textarea");
      const bounds = await textarea.boundingBox();
      expect(bounds!.y, path).toBeLessThan(900);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      // Focus from a keyboard-activated example goes to the editable relato.
      const suggestions = composer.locator(".oti-entry__suggestions button");
      await expect(suggestions).toHaveCount(6);
      await suggestions.first().focus();
      await page.keyboard.press("Enter");
      await expect(textarea).toBeFocused();
      await expect(textarea).toHaveValue(/lento/);
      await expect(page.locator(dialogSelector)).toHaveCount(0);
      expect(await page.evaluate(() => (window as QAWindow).__localQaWA)).toEqual([]);
    }
  });
}

test("Local F3 — CTAs contextuais abrem um único modal, não WhatsApp", async ({ page, context, baseURL }) => {
  test.setTimeout(120000);
  await isolate(context, page, baseURL!);
  for (let i = 0; i < paths.length; i++) {
    for (const location of ctas[i]) {
      await open(page, paths[i]);
      const link = page.locator(`a[data-cta-location="${location}"]`);
      await expect(link).toHaveAttribute("href", "/funil-indisponivel");
      await expect(link).toHaveAttribute("data-wa-funnel", "required");
      await expect(link).toHaveAttribute("data-ai-entry-route", paths[i]);
      await link.focus();
      await page.keyboard.press("Enter");
      const modal = page.locator(dialogSelector);
      await expect(modal).toBeVisible();
      await expect(modal).toHaveCount(1);
      expect(await page.evaluate(() => (window as QAWindow).__localQaWA)).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(modal).toBeHidden();
    }
  }
});

test("Local F3 — CTA auxiliar reaproveita relato e reabertura sem nova sessão", async ({ page, context, baseURL }) => {
  test.setTimeout(120000);
  await isolate(context, page, baseURL!);
  page.on("dialog", dialog => dialog.accept());
  for (let i = 0; i < paths.length; i++) {
    await page.setViewportSize({ width: [390, 768, 1440][i], height: 900 });
    const composer = await open(page, paths[i]);
    const city = i === 1 ? "São José dos Pinhais, PR" : "Batel, Curitiba";
    const textarea = composer.locator("textarea");
    const report = `Meu notebook não liga. É para mim em casa. Estou em ${city}${i === 1 ? "" : ", PR"}. Preciso esta semana.`;
    await textarea.fill(report);
    const link = page.locator(`a[data-cta-location="${ctas[i].at(-1)}"]`);
    const modal = page.locator(dialogSelector);
    for (let attempt = 0; attempt < 2; attempt++) {
      await link.focus();
      await page.keyboard.press("Enter");
      await expect(modal).toBeVisible();
      await expect(modal).toHaveCount(1);
      await expect(modal.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
      await expect(modal.locator("#bairro")).toHaveValue(city);
      await expect(modal.locator('[aria-labelledby="tipo-label"]').getByRole("radio", { name: "Notebook", exact: true })).toHaveAttribute("aria-checked", "true");
      expect(await page.evaluate(() => (window as QAWindow).__localQaWA)).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(modal).toBeHidden();
      await expect(textarea).toHaveValue(report);
    }
  }
});

test("Local F3 — SSR sem JS oferece alternativas navegáveis", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  try {
    const page = await context.newPage();
    for (let i = 0; i < paths.length; i++) {
      expect((await page.goto(new URL(paths[i], baseURL).href))?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("[data-local-priority-entry] textarea")).toBeDisabled();
      await expect(page.locator("[data-local-priority-entry] a[href='/funil-indisponivel']")).toBeVisible();
      for (const location of ctas[i]) {
        await expect(page.locator(`a[data-cta-location="${location}"]`)).toHaveAttribute("href", "/funil-indisponivel");
      }
    }
  } finally {
    await context.close();
  }
});

const journeys = [
  { id: "lento", path: paths[0], city: "Batel, Curitiba", description: "Meu computador desktop liga e inicia normalmente, mas está lento e travando.", selections: ["Computador desktop", "Liga e inicia normalmente", "Remover vírus ou lentidão"], issue: /lentidão/i, modality: /Visita técnica/i },
  { id: "notebook", path: paths[1], city: "São José dos Pinhais, PR", description: "Meu notebook não liga, nenhum sinal de energia.", selections: ["Notebook", "Não liga", "Não liga ou possível defeito de placa"], issue: /não liga/i, modality: /Coleta e entrega/i },
  { id: "impressora", path: paths[2], city: "Batel, Curitiba", description: "Meu computador desktop liga e inicia normalmente, mas a impressora está offline e não imprime.", selections: ["Computador desktop", "Liga e inicia normalmente", "Configurar impressora ou periférico"], issue: /impressora/i, modality: /Visita técnica/i },
  { id: "wifi", path: paths[0], city: "Batel, Curitiba", description: "Minha conexão Wi-Fi cai e fica instável em todos os aparelhos.", selections: ["Computador desktop", "Liga e inicia normalmente", "Outro"], issue: /Wi-Fi/i, modality: /Visita técnica/i },
  { id: "montagem", path: paths[1], city: "São José dos Pinhais, PR", description: "Quero montar um computador desktop com as peças que já tenho.", selections: ["Computador desktop", "Não sei informar", "Trocar ou instalar componente"], issue: /montar um computador/i, modality: /Coleta e entrega/i },
  { id: "visita", path: paths[2], city: "Batel, Curitiba", description: "Preciso de uma visita técnica no meu endereço para configurar a impressora e o computador desktop que liga e inicia normalmente.", selections: ["Computador desktop", "Liga e inicia normalmente", "Configurar impressora ou periférico"], issue: /impressora/i, modality: /Visita técnica/i },
] as const;

async function choose(modal: Locator, label: string, group: string) {
  const radio = modal.locator(`[aria-labelledby="${group}-label"]`).getByRole("radio", { name: label, exact: true });
  if (await radio.isVisible() && await radio.getAttribute("aria-checked") !== "true") await radio.click();
}

for (const item of journeys) {
  test(`Local F3 — ${item.id}: relato, aceite, revisão e handoff isolado`, async ({ page, context, baseURL }) => {
    test.setTimeout(90000);
    await isolate(context, page, baseURL!);
    await page.setViewportSize({ width: 390, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const composer = await open(page, item.path);
    const report = `${item.description} É para mim em casa. Estou em ${item.city}${item.city.includes("PR") ? "" : ", PR"}. Preciso esta semana.`;
    await composer.locator("textarea").fill(report);
    await composer.locator('button[type="submit"]').focus();
    await page.keyboard.press("Enter");
    const modal = page.locator(dialogSelector);
    await expect(modal).toBeVisible({ timeout: 25000 });
    await expect(modal).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[data-triage="1"]'))).toBe(true);
    const progress = modal.getByRole("progressbar");
    const step = async () => Number(await progress.getAttribute("aria-valuenow"));
    const visited = new Set<number>();
    for (let i = 0; i < 9; i++) {
      const current = await step();
      visited.add(current);
      expect(await page.evaluate(() => (window as QAWindow).__localQaWA)).toEqual([]);
      if (current === 7) break;
      if (current === 2) {
        // Shared extraction currently needs this correction for an explicitly written visit.
        await modal.getByRole("button", { name: "PC / Notebook", exact: true }).click();
      }
      if (current === 3) {
        await expect(modal.locator("#bairro")).toHaveValue(item.city);
        await modal.locator("#nome").fill("Cliente QA");
        for (let j = 0; j < item.selections.length; j++) {
          if (await step() !== current) break;
          await choose(modal, item.selections[j], ["tipo", "liga", "symptom"][j]);
        }
      }
      if (current === 4) {
        await choose(modal, "Há poucos dias", "__event");
        await choose(modal, "Hoje", "__event");
      }
      if (current === 5) {
        await expect(modal.getByText("Modalidade indicada", { exact: true })).toBeVisible();
        await expect(modal.getByText(item.modality).first()).toBeVisible();
      }
      if (current === 6) {
        await expect(modal.getByText(/Registro de ciência e aceite eletrônico/)).toBeVisible();
        const distance = modal.locator("#faixa-coleta");
        if (await distance.isVisible()) await distance.selectOption("f3");
        for (const cb of await modal.getByRole("checkbox").all()) {
          if (await cb.getAttribute("aria-checked") !== "true") await cb.click();
        }
      }
      // Auto-advance may already have taken the user to the next pending step.
      await page.waitForTimeout(500);
      if (await step() === current) {
        const next = modal.getByRole("button", { name: "Continuar", exact: true });
        await expect(next).not.toHaveAttribute("aria-disabled", "true");
        await next.click();
        await expect.poll(step).toBeGreaterThan(current);
      }
    }
    await expect(modal.getByText("Triagem completa", { exact: true })).toBeVisible();
    expect(visited.has(6)).toBe(true);
    // Blocking shared defect: #718/F1 must make modality visible before terms.
    // Soft assertion leaves the full journey and WhatsApp evidence available.
    expect.soft(visited.has(5), "Etapa de modalidade não pode ser pulada; ver handoff em #409").toBe(true);
    const preview = modal.getByRole("button", { name: /Prévia da mensagem do WhatsApp/ });
    if (await preview.getAttribute("aria-expanded") !== "true") await preview.click();
    await expect(modal.locator("pre")).toContainText(item.city);
    await expect(modal.locator("pre")).toContainText(item.issue);
    await expect(modal.locator("pre")).toContainText(item.modality);
    await expect(modal.locator("pre")).toContainText(item.path);
    expect(await page.evaluate(() => (window as QAWindow).__localQaWA)).toEqual([]);
    await modal.getByRole("button", { name: "Agendar agora" }).click();
    await expect.poll(() => page.evaluate(() => (window as QAWindow).__localQaWA.length)).toBe(1);
    const url = new URL(await page.evaluate(() => (window as QAWindow).__localQaWA[0]));
    expect(url.origin).toBe("https://wa.me");
    expect(url.searchParams.get("utm_source")).toBe("qa-f3");
    expect(url.searchParams.get("utm_medium")).toBe("e2e");
    expect(url.searchParams.get("utm_campaign")).toBe("local");
    expect(url.searchParams.get("text")).toContain(item.path);
  });
}
