import { test, expect, type Page } from "@playwright/test";

const QA = "?utm_source=qa&utm_medium=e2e&utm_campaign=ai_first_f4";
const UNKNOWN = "/oti-qa-f4-url-inexistente";
const TRIAGE = '[role="dialog"][data-triage="1"]';

async function prepare(page: Page) {
  // No browser geolocation request is permitted without a visitor action.
  await page.addInitScript(() => {
    Object.defineProperty(window, "__f4GeoCalls", { value: [] as string[] });
    const calls = (window as unknown as { __f4GeoCalls: string[] }).__f4GeoCalls;
    navigator.geolocation.getCurrentPosition = (_success, error) => {
      calls.push("getCurrentPosition");
      error?.({ code: 1, message: "QA denied", PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 });
    };
  });
  // Isola o navegador de serviços externos; nenhuma telemetria/lead real.
  await page.context().route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("lgpd_consent_v1", "denied");
  });
}

async function openFloat(page: Page) {
  const float = page.getByTestId("whatsapp-float");
  await expect(float).toHaveCount(1);
  await expect(float).toHaveAttribute("data-wa-funnel", "required");
  await expect(float).toHaveAttribute("data-cta-location", "float");
  await expect(float).toHaveAttribute("data-wa-message", /orientação|triagem|avaliar/i);
  const origin = page.url();
  await float.click();
  await expect(page.locator(TRIAGE)).toBeVisible();
  await expect(page.locator(TRIAGE)).toHaveCount(1);
  expect(page.url()).toBe(origin);
}

for (const width of [390, 768, 1440]) {
  test(`404 recuperável mantém um único funil aos ${width}px`, async ({ page }) => {
    await prepare(page);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(UNKNOWN + QA);
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.locator('link[rel="canonical"], script[type="application/ld+json"]')).toHaveCount(0);
    const float = page.getByTestId("whatsapp-float");
    await expect(float).toHaveAttribute("data-wa-message", /página indisponível/);
    await openFloat(page);
    await expect(float).toBeHidden();
    await expect.poll(() => page.evaluate(() =>
      Boolean(document.activeElement?.closest('[data-triage="1"]'))
    )).toBe(true);
    // A busca não compete com a triagem, inclusive via evento programático.
    await page.keyboard.press("Control+k");
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent("openSmartSearch"));
      window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "qa_duplicate" } }));
    });
    await expect(page.locator(TRIAGE)).toHaveCount(1);
    await expect(page.locator("[data-f4-search] > *")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(TRIAGE)).toHaveCount(0);
    await expect(float).toBeVisible();
    await expect(float).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

test("a campanha tem contexto próprio e a busca aberta impede outra sobreposição", async ({ page }) => {
  await prepare(page);
  await page.goto("/oferta-suporte-curitiba" + QA);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  const float = page.getByTestId("whatsapp-float");
  await expect(float).toHaveAttribute("data-wa-message", /Curitiba e região/);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("openSmartSearch")));
  // A primeira superfície é Suspense; aguardar o input e o handler real.
  await expect(page.locator("[data-f4-search] input")).toBeVisible();
  await expect(page.locator("[data-f4-search] input")).toBeFocused();
  await expect(float).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "qa_overlap" } })));
  await expect(page.locator(TRIAGE)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(float).toBeVisible();
  await openFloat(page);
  await expect.poll(() => page.evaluate(() => {
    const log = (window as unknown as { __waFunnelOpenLog?: { cta_location: string; has_preset: boolean }[] }).__waFunnelOpenLog ?? [];
    return log.some((item) => item.cta_location === "float" && item.has_preset);
  })).toBe(true);
});

test("não solicita localização precisa ao carregar uma rota pública", async ({ page }) => {
  await prepare(page);
  await page.goto("/servicos" + QA);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  // Contrato regressivo: versão anterior disparava após três segundos.
  await page.waitForTimeout(3500);
  expect(await page.evaluate(() => (window as unknown as { __f4GeoCalls: string[] }).__f4GeoCalls)).toEqual([]);
});

test("SSR sem JS mantém atendimento navegável, sem link WhatsApp direto no float", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    expect((await page.goto(UNKNOWN + QA))?.status()).toBe(404);
    await expect(page.getByTestId("whatsapp-float")).toHaveAttribute("href", "/contato");
    await expect(page.getByRole("link", { name: "Chamar o técnico pelo canal oficial" })).toHaveAttribute("href", "/contato");
  } finally {
    await context.close();
  }
});

test("falha real do chunk da triagem conserva rota e caminho HTML independente", async ({ page }) => {
  await prepare(page);
  let blocked = 0;
  await page.route(/\/assets\/WhatsAppFunnel-[^/]+\.js(?:\?|$)/, (route) => {
    blocked++;
    return route.abort();
  });
  await page.goto(UNKNOWN + QA);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  const origin = page.url();
  await page.getByTestId("whatsapp-float").click();
  await expect(page.getByText("Não foi possível carregar a triagem.")).toBeVisible();
  expect(blocked).toBeGreaterThan(0);
  await expect(page.getByRole("link", { name: "Acessar a página de atendimento" })).toHaveAttribute("href", "/contato");
  await expect(page.locator(TRIAGE)).toHaveCount(0);
  expect(page.url()).toBe(origin);
});

test("404: primeiro toque antes da hidratação abre uma única triagem contextual sem sair da rota", async ({ page }) => {
  await prepare(page);
  let release!: () => void;
  const scripts = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/assets/*.js", async (route) => { await scripts; await route.continue(); });
  try {
    expect((await page.goto(UNKNOWN + QA, { waitUntil: "commit" }))?.status()).toBe(404);
    const float = page.getByTestId("whatsapp-float");
    await expect(float).toBeVisible();
    expect(await page.locator("html").getAttribute("data-hydrated")).not.toBe("1");
    const preset = await float.getAttribute("data-wa-message");
    await float.click();
    expect(await page.evaluate(() => {
      const w = window as unknown as { __waFunnelQueue?: { location: string; message?: string }[] };
      return w.__waFunnelQueue;
    })).toEqual([{ location: "float", message: preset }]);
  } finally {
    release();
  }
  await expect(page.locator(TRIAGE)).toBeVisible();
  await expect(page.locator(TRIAGE)).toHaveCount(1);
  expect(new URL(page.url()).pathname).toBe(UNKNOWN);
  await expect.poll(() => page.evaluate(() => {
    const w = window as unknown as { __waFunnelQueue?: unknown[] };
    return w.__waFunnelQueue?.length;
  })).toBe(0);
});

for (const [label, heading] of [
  [/Para mim ou minha residência/i, /Qual o equipamento/i],
  [/Para uma empresa ou organização/i, /Atendimento para empresa/i],
] as const) {
  test(`CTA de recuperação preserva bifurcação manual ${label.source}`, async ({ page }) => {
    await prepare(page);
    await page.goto(UNKNOWN + QA);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await openFloat(page);
    const dialog = page.locator(TRIAGE);
    await dialog.getByRole("radio", { name: label }).click();
    await expect(dialog.getByText(heading)).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(UNKNOWN);
    await expect(page.locator(TRIAGE)).toHaveCount(1);
  });
}
