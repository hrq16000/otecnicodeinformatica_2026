import { test, expect, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
import { EXPECTED_WHATSAPP_NUMBER } from "./site-env";

const HOME = "/";
const UTM_QS = "?utm_source=ci&utm_medium=cpc&utm_campaign=triage_v5_e2e&gclid=CI_GCLID_777";

async function installGtagSpy(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls = [];
    (window as unknown as { dataLayer: unknown[] }).dataLayer = [];
    (window as unknown as { gtag: (...a: unknown[]) => void }).gtag = function (...args: unknown[]) {
      (window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls.push(args);
      (window as unknown as { dataLayer: unknown[] }).dataLayer.push(args);
    };
  });
}

async function openFunnel(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "test" } }));
  });
  const dialog = page.locator('[role="dialog"][data-triage="1"]');
  await expect(dialog).toBeVisible({ timeout: 5000 });
  return dialog;
}

/** Etapa 0 (PF × PJ) — segue pelo ramo residencial. */
/** Preenche a qualificação obrigatória da etapa de identidade. */
async function fillQualification(dialog: ReturnType<Page["getByRole"]>) {
  await dialog.getByLabel(/Seu nome/i).fill("Cliente Teste");
  await dialog.getByLabel(/bairro/i).first().fill("Batel");
}

async function chooseResidential(dialog: ReturnType<Page["getByRole"]>) {
  await dialog.getByRole("radio", { name: /Para mim ou minha residência/i }).click();
  await expect(dialog.getByText(/Qual o equipamento/i)).toBeVisible({ timeout: 5000 });
}

test.describe("Entrada editorial da triagem", () => {
  const article = "/blog/como-trocar-senha-wifi";

  // O Firefox pode continuar o scroll automático de um elemento distante
  // entre pointerdown e pointerup. Posiciona a rolagem antes da ação real,
  // sem desativar o smooth-scroll do site nem forçar/forjar o clique.
  async function positionEditorialFooter(entry: ReturnType<Page["locator"]>) {
    await entry.evaluate(async (button) => {
      await document.fonts.ready;
      button.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
    });
    await expect(entry).toBeInViewport();
  }

  for (const { width, location } of [
    { width: 390, location: "header_agendar" },
    { width: 768, location: "final_cta_guide" },
    { width: 1440, location: "footer_primary" },
  ]) {
    test(`artigo: ${location} abre modal contextual sem sair da rota — ${width}px`, async ({ page, context, request }) => {
      await page.setViewportSize({ width, height: 900 });
      await installGtagSpy(page);
      let external = 0;
      await context.route("https://wa.me/**", (route) => { external++; return route.fulfill({ status: 204 }); });
      const response = await request.get(article + UTM_QS);
      expect(response.status()).toBe(200);
      expect(await response.text()).not.toMatch(/href="https:\/\/wa\.me\//i);
      await page.goto(article + UTM_QS);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible().catch(() => false)) await reject.click();
      const entry = page.locator(`button[data-cta-location="${location}"]`);
      await expect(entry).toHaveAttribute("data-wa-message", /Contexto:/);
      const origin = page.url();
      if (location === "footer_primary") await positionEditorialFooter(entry);
      await entry.click();
      await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible({ timeout: 10000 });
      await expect.poll(() => page.evaluate((loc) => {
        const log = (window as unknown as { __waFunnelOpenLog?: { cta_location: string; has_preset: boolean }[] }).__waFunnelOpenLog ?? [];
        return log.some((item) => item.cta_location === loc && item.has_preset);
      }, location)).toBe(true);
      expect(page.url()).toBe(origin);
      expect(external).toBe(0);
    });
  }

  test("rodapé preserva clique quando marcador raiz antecede hidratação local", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await installGtagSpy(page);
    await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
    let release!: () => void;
    const hold = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/assets/*.js", async (route) => { await hold; await route.continue(); });
    try {
      await page.goto(article + UTM_QS, { waitUntil: "commit" });
      const entry = page.locator('button[data-cta-location="footer_primary"]');
      await expect(entry).toBeVisible();
      await expect(entry).toHaveAttribute("data-wa-editorial-ready", "0");
      const preset = await entry.getAttribute("data-wa-message");
      expect(preset).toContain("Contexto:");
      // Reproduz deterministicamente o marcador global adiantado enquanto
      // os handlers da rota ainda não foram instalados pelos bundles.
      await page.evaluate(() => { document.documentElement.dataset.hydrated = "1"; });
      // Isola o evento nativo do marcador artificial, sem depender da
      // geometria da página SSR com todos os scripts retidos. Os três casos
      // reais acima continuam usando o clique físico Playwright.
      await entry.evaluate((button: HTMLButtonElement) => button.click());
      expect(await page.evaluate(() => (window as unknown as {
        __waFunnelQueue?: { location: string; message?: string }[];
      }).__waFunnelQueue)).toEqual([{ location: "footer_primary", message: preset }]);
    } finally {
      release();
    }
    await expect(page.locator('[role="dialog"][data-triage="1"]')).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => {
      const log = (window as unknown as { __waFunnelOpenLog?: { fase: string; cta_location: string; has_preset: boolean }[] }).__waFunnelOpenLog ?? [];
      return log.filter((item) => item.cta_location === "footer_primary" && item.has_preset).map((item) => item.fase);
    })).toEqual(["enfileirado", "enviado"]);
    const events = await page.evaluate(() => (window as unknown as { __waFunnelEvents?: { name: string }[] }).__waFunnelEvents ?? []);
    expect(events.filter((item) => item.name === "wa_funnel_open")).toHaveLength(1);
    expect(events.filter((item) => item.name === "triage_start")).toHaveLength(1);
    expect(new URL(page.url()).pathname).toBe(article);
    expect(new URL(page.url()).search).toBe(UTM_QS);
  });

  test("rodapé usa ponte já instalada quando CTA local ainda não está pronto", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await installGtagSpy(page);
    await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
    await page.goto(article + UTM_QS);
    const entry = page.locator('button[data-cta-location="footer_primary"]');
    await expect(entry).toHaveAttribute("data-wa-editorial-ready", "1");
    await page.waitForFunction(() => (window as unknown as { __waFunnelIntentReady?: boolean }).__waFunnelIntentReady === true);
    // Simula o intervalo local no DOM já hidratado: a captura precisa
    // consumir o clique sem também chamar o handler React (replay duplo).
    await entry.evaluate((button) => button.setAttribute("data-wa-editorial-ready", "0"));
    await positionEditorialFooter(entry);
    await entry.click();
    await expect(page.locator('[role="dialog"][data-triage="1"]')).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => {
      const log = (window as unknown as { __waFunnelOpenLog?: { fase: string; cta_location: string; has_preset: boolean }[] }).__waFunnelOpenLog ?? [];
      return log.filter((item) => item.cta_location === "footer_primary" && item.has_preset).map((item) => item.fase);
    })).toEqual(["enfileirado", "enviado"]);
    const events = await page.evaluate(() => (window as unknown as { __waFunnelEvents?: { name: string }[] }).__waFunnelEvents ?? []);
    expect(events.filter((item) => item.name === "wa_funnel_open")).toHaveLength(1);
    expect(events.filter((item) => item.name === "triage_start")).toHaveLength(1);
    expect(new URL(page.url()).pathname).toBe(article);
    expect(new URL(page.url()).search).toBe(UTM_QS);
  });

  test("toque antes da hidratação conserva mensagem e origem do artigo", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    let release!: () => void;
    const hold = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/assets/*.js", async (route) => { await hold; await route.continue(); });
    try {
      await page.goto(article + UTM_QS, { waitUntil: "commit" });
      const entry = page.locator('button[data-cta-location="header_agendar"]');
      await expect(entry).toBeVisible();
      expect(await page.locator("html").getAttribute("data-hydrated")).not.toBe("1");
      const preset = await entry.getAttribute("data-wa-message");
      expect(preset).toContain("Contexto:");
      await entry.click();
      const queued = await page.evaluate(() => (window as unknown as {
        __waFunnelQueue?: { location: string; message?: string }[];
      }).__waFunnelQueue ?? []);
      expect(queued).toContainEqual({ location: "header_agendar", message: preset });
    } finally {
      release();
    }
    await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible({ timeout: 15000 });
    expect(new URL(page.url()).pathname).toBe(article);
    expect(new URL(page.url()).search).toBe(UTM_QS);
  });
});

test.describe("CTA comercial contextual por página", () => {
  for (const width of [390, 768, 1440]) {
    test("oferta de suporte abre o funil da própria página sem navegar ao WhatsApp — " + width + "px", async ({ page, context, request }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await installGtagSpy(page);
      let external = 0;
      await context.route("https://wa.me/**", (route) => {
        external += 1;
        return route.fulfill({ status: 204, body: "" });
      });

      const route = "/oferta-suporte-curitiba" + UTM_QS;
      const response = await request.get(route);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('data-wa-funnel="required"');
      expect(html).toContain("Contexto: Oferta de suporte de informática");

      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible().catch(() => false)) await reject.click();

      const cta = page.locator('a[data-cta-location="oferta_suporte_curitiba_hero"]');
      await expect(cta).toHaveAttribute("data-wa-funnel", "required");
      await expect(cta).toHaveAttribute("data-wa-message", /oferta-suporte-curitiba/);
      const origin = page.url();

      await cta.click();
      await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible({ timeout: 10000 });
      await expect.poll(() => page.evaluate(() => {
        const log = (window as unknown as {
          __waFunnelOpenLog?: { cta_location: string; has_preset: boolean }[];
        }).__waFunnelOpenLog ?? [];
        return log.some((item) =>
          item.cta_location === "oferta_suporte_curitiba_hero" && item.has_preset
        );
      })).toBe(true);

      expect(page.url()).toBe(origin);
      expect(external).toBe(0);
    });
  }
});

test.describe("Campanha nacional — qualidade e mensuração F5", () => {
  test.use({ serviceWorkers: "block" });
  const PATH = "/oferta-suporte-brasil";
  const QUERY = "?utm_source=qa&utm_medium=e2e&utm_campaign=oferta_brasil&gclid=QA_BRASIL&email=qa%40example.invalid&utm_content=qa%40example.invalid";
  const HERO = "oferta_suporte_brasil_hero";
  const FINAL = "oferta_suporte_brasil_final";
  const LOOKUP = "oferta_suporte_brasil_consulta";
  // #709 é isolada. Assim que o código da #711 estiver no candidato, a
  // composição torna-se obrigatória, mesmo se a landing esquecer de montá-la.
  const composed = existsSync(new URL("../src/components/commercial/NationalSupportJourney.tsx", import.meta.url));
  const conversions = ["whatsapp_open", "wa_click", "click_whatsapp", "generate_lead", "triage_complete", "conversion"];
  const privateValues = /QA F5 Sentinela|Texto privado sintético F5|São Paulo, SP|Recife, PE|example\.invalid/i;

  async function events(page: Page) {
    return page.evaluate(() => ((window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls || [])
      .filter((call) => call[0] === "event")
      .map((call) => ({ name: String(call[1]), payload: call[2] as Record<string, unknown> })));
  }

  async function opened(page: Page) {
    return page.evaluate(() => (window as Window & { __brasilOpened: string[] }).__brasilOpened);
  }

  async function expectNoConversion(page: Page) {
    expect(await opened(page)).toEqual([]);
    const recorded = await events(page);
    expect(recorded.filter(e => conversions.includes(e.name))).toHaveLength(0);
    expect(JSON.stringify(recorded)).not.toMatch(privateValues);
  }

  // A prévia usa um marcador de protocolo; somente o rodapé de rastreio
  // (ID/hora gerados no envio) pode diferir da mensagem revisada.
  const withoutReceiptFooter = (message: string) => message.trim().replace(/\n_Triagem [^\n]+_$/, "");

  test.beforeEach(async ({ page, context, baseURL }) => {
    // Fail closed: this spec must never target a real deployment or backend.
    const local = new URL(baseURL || "http://127.0.0.1:8080");
    expect(["localhost", "127.0.0.1"]).toContain(local.hostname);
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      const method = route.request().method();
      // Simulate only click telemetry, including its CORS preflight, without touching the backend.
      if (url.pathname === "/rest/v1/click_events" && ["OPTIONS", "POST"].includes(method)) {
        return route.fulfill({
          status: method === "OPTIONS" ? 204 : 201,
          headers: {
            "access-control-allow-origin": local.origin,
            "access-control-allow-methods": "OPTIONS, POST",
            "access-control-allow-headers": "apikey, authorization, content-type, prefer, x-client-info, accept-profile, content-profile, x-supabase-api-version",
          },
          body: "",
        });
      }
      if (url.origin !== local.origin || !["GET", "HEAD"].includes(method) ||
        /\/(?:rest\/v1|auth\/v1|functions\/v1|storage\/v1|_server)(?:\/|$)/.test(url.pathname)) {
        return route.abort();
      }
      return route.continue();
    });
    await installGtagSpy(page);
    await page.addInitScript(() => {
      localStorage.setItem("lgpd_consent_v1", "denied");
      const qa = window as Window & { __brasilOpened: string[]; __brasilGPS: number };
      qa.__brasilOpened = [];
      qa.__brasilGPS = 0;
      window.open = ((url?: string | URL) => {
        qa.__brasilOpened.push(String(url));
        return null;
      }) as typeof window.open;
      Object.defineProperty(navigator.geolocation, "getCurrentPosition", {
        value: () => { qa.__brasilGPS++; },
        configurable: true,
      });
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  for (const width of [390, 768, 1440]) {
    test(`SSR, visualização, CTA hero/final e teclado — ${width}px`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const response = await request.get(PATH + QUERY);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html.match(/<h1\b/gi)).toHaveLength(1);
      expect(html).toContain(HERO);
      expect(html).toContain(FINAL);
      expect(html).toContain('data-wa-funnel="required"');
      if (composed) {
        expect(html).toContain("data-national-coverage");
        expect(html).toContain("data-national-shortcuts");
        expect(html).toContain(LOOKUP);
        for (const id of ["computador", "notebook", "windows", "impressora", "internet", "wifi"]) {
          expect(html).toContain(`oferta_suporte_brasil_${id}`);
        }
      }
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        // Network requests are intentionally blocked by QA; do not ignore JS/React errors.
        if (message.type() === "error" && !/^Failed to load resource:/.test(message.text())) errors.push(message.text());
      });

      for (const location of [HERO, FINAL]) {
        await page.goto(PATH + QUERY);
        await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
        await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
        await expect.poll(async () => (await events(page)).filter(e => e.name === "page_view" && e.payload.route === PATH).length).toBe(1);
        const view = (await events(page)).find(e => e.name === "page_view" && e.payload.route === PATH)!;
        expect(view.payload).toMatchObject({ utm_source: "qa", utm_medium: "e2e", utm_campaign: "oferta_brasil", intent: "commercial" });
        expect(view.payload).not.toHaveProperty("city");
        expect(view.payload).not.toHaveProperty("utm_content");

        const cta = page.locator(`[data-cta-location="${location}"][data-wa-funnel="required"]`);
        await expect(cta).toBeVisible();
        await expect(cta).toHaveAttribute("data-wa-message", /oferta-suporte-brasil/);
        expect(await cta.getAttribute("data-ai-entry-city")).toBeNull();
        expect(await cta.getAttribute("data-ai-entry-uf")).toBeNull();
        await cta.scrollIntoViewIfNeeded();
        await cta.focus();
        await expect(cta).toBeFocused();
        const origin = page.url();
        await page.keyboard.press("Enter");
        const modal = page.locator('[role="dialog"][data-triage="1"]');
        await expect(modal).toBeVisible();
        await expect(modal).toHaveCount(1);
        await expect.poll(async () => (await events(page)).filter(e => e.name === "triage_start").length).toBe(1);
        const current = await events(page);
        expect(current.find(e => e.name === "triage_start")?.payload).toMatchObject({
          route: PATH, cta_location: location, utm_source: "qa", utm_medium: "e2e",
          utm_campaign: "oferta_brasil", journey_id: view.payload.journey_id,
        });
        await expectNoConversion(page);
        expect(page.url()).toBe(origin);
        if (location === HERO) {
          const { default: AxeBuilder } = await import("@axe-core/playwright");
          const result = await new AxeBuilder({ page }).include('[data-triage="1"]').withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
          expect(result.violations.filter(v => v.impact === "serious" || v.impact === "critical").map(v => v.id)).toEqual([]);
        }
        await page.keyboard.press("Escape");
        await expect(modal).toBeHidden();
        await expect(cta).toBeFocused();
      }
      expect(errors).toEqual([]);
      expect(await page.evaluate(() => (window as Window & { __brasilGPS: number }).__brasilGPS)).toBe(0);
    });

    test(`cidade/UF voluntária, revisão e saída simulada — ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      // #711 corrige também a preservação de organic e de tokens pontuados.
      const medium = composed ? "organic" : "e2e";
      const campaign = composed ? "oferta.brasil" : "oferta_brasil";
      const query = new URLSearchParams(QUERY);
      query.set("utm_medium", medium);
      query.set("utm_campaign", campaign);
      await page.goto(PATH + "?" + query.toString());
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const originLocation = composed ? LOOKUP : FINAL;
      const cta = page.locator(`[data-cta-location="${originLocation}"][data-wa-funnel="required"]`);
      if (composed) {
        const coverage = page.locator("[data-national-coverage]");
        await expect(coverage).toHaveCount(1);
        const city = coverage.getByRole("textbox", { name: "Cidade", exact: true });
        const uf = coverage.getByRole("combobox", { name: "UF", exact: true });
        await expect(city).toHaveValue("");
        await expect(uf).toHaveValue("");
        await expect(uf.locator("option")).toHaveCount(28);
        await expect(cta).toHaveAccessibleName("Consultar atendimento");
        await expect(cta).toBeDisabled();
        await city.fill("Recife");
        await expect(cta).toBeDisabled();
        await uf.selectOption("PE");
        await expect(cta).toBeEnabled();
        await expect(coverage.getByRole("status")).toContainText("Não há visita confirmada");
        const shortcuts = page.locator("[data-national-shortcuts]");
        await expect(shortcuts).toHaveCount(1);
        for (const id of ["computador", "notebook", "windows", "impressora", "internet", "wifi"]) {
          await expect(shortcuts.locator(`[data-cta-location="oferta_suporte_brasil_${id}"][data-wa-funnel="required"]`)).toBeEnabled();
        }
      }
      await expectNoConversion(page);
      await cta.click();
      const modal = page.locator('[role="dialog"][data-triage="1"]');
      await expect(modal).toBeVisible();
      await expect(modal).toHaveCount(1);
      await expect.poll(async () => (await events(page)).filter(e => e.name === "triage_start").length).toBe(1);
      await expectNoConversion(page);
      await chooseResidential(modal);
      await modal.getByRole("button", { name: /PC \/ Notebook/i }).click();
      await modal.getByRole("radio", { name: /^Notebook$/i }).click();
      await modal.getByRole("radio", { name: /Liga e inicia normalmente/i }).click();
      await modal.getByLabel(/Seu nome/i).fill("QA F5 Sentinela");
      const locality = modal.locator("#bairro");
      if (composed) {
        await expect(modal.getByLabel(/^Cidade e UF\s*\*?$/)).toHaveAttribute("id", "bairro");
        await expect(locality).toHaveValue("Recife, PE");
      } else {
        await expect(locality).toHaveValue("");
      }
      await locality.fill("São Paulo, SP");
      await modal.getByRole("radio", { name: /Instalar ou configurar programa/i }).click();
      await modal.getByRole("radio", { name: /Há poucos dias/i }).click();
      await modal.getByRole("radio", { name: /Próximas 72 horas úteis/i }).click();
      await expect(modal.getByText(/Modalidade indicada/i)).toBeVisible();
      await modal.getByRole("button", { name: "Continuar" }).click();
      await expect(modal.getByText(/ciência e aceite/i).first()).toBeVisible();
      if (composed) await expect(modal.getByText(/não uma visita, coleta ou agenda confirmada/i)).toBeVisible();
      await expect(modal.getByRole("button", { name: "Continuar" })).toHaveAttribute("aria-disabled", "true");
      await expectNoConversion(page);
      for (const checkbox of await modal.getByRole("checkbox").all()) await checkbox.click();
      await modal.getByRole("button", { name: "Continuar" }).click();
      await expect(modal.getByText("Triagem completa")).toBeVisible();
      await modal.getByLabel("Observação adicional").fill("Texto privado sintético F5");
      const toggle = modal.getByRole("button", { name: /Prévia da mensagem do WhatsApp/i });
      const preview = modal.locator("pre");
      // A prévia inicia expandida no componente real; testar fechar e reabrir.
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(preview).toBeVisible();
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(preview).toHaveCount(0);
      await expectNoConversion(page);
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(preview).toBeVisible();
      for (const value of ["São Paulo, SP", "QA F5 Sentinela", "Texto privado sintético F5", "Instalar ou configurar programa", "Confirmo que li e aceitei", PATH]) {
        await expect(preview).toContainText(value);
      }
      if (composed) await expect(preview).toContainText("Não há visita confirmada");
      const reviewedMessage = (await preview.textContent())!.trim();
      expect(reviewedMessage).toMatch(/\n_Triagem — · [^\n]+ · v[^\n]+_$/);
      expect(reviewedMessage).not.toMatch(/Recife, PE|example\.invalid/i);
      await expectNoConversion(page);

      await modal.getByRole("button", { name: composed ? "Consultar pelo WhatsApp" : "Agendar agora", exact: true }).click();
      await expect.poll(async () => (await opened(page)).length).toBe(1);
      const output = new URL((await opened(page))[0]);
      expect(output.origin + output.pathname).toBe(`https://wa.me/${EXPECTED_WHATSAPP_NUMBER}`);
      const sentMessage = output.searchParams.get("text")!;
      expect(sentMessage).toMatch(/\n_Triagem T-\d{8}-[A-Z0-9]+ · [^\n]+ · v[^\n]+_$/);
      expect(withoutReceiptFooter(sentMessage)).toBe(withoutReceiptFooter(reviewedMessage));
      expect(output.searchParams.get("utm_source")).toBe("qa");
      expect(output.searchParams.get("utm_medium")).toBe(medium);
      expect(output.searchParams.get("utm_campaign")).toBe(campaign);
      expect(output.searchParams.get("gclid")).toBe("QA_BRASIL");
      expect(output.searchParams.has("email")).toBe(false);
      expect(output.searchParams.has("utm_content")).toBe(false);
      const recorded = await events(page);
      const started = recorded.find(e => e.name === "triage_start")!;
      for (const name of ["triage_start", "triage_complete", "whatsapp_open"]) {
        const matching = recorded.filter(e => e.name === name);
        expect(matching).toHaveLength(1);
        expect(matching[0].payload).toMatchObject({
          route: PATH, cta_location: originLocation, journey_id: started.payload.journey_id,
          utm_source: "qa", utm_medium: medium, utm_campaign: campaign,
        });
      }
      expect(recorded.filter(e => e.name === "generate_lead")).toHaveLength(0);
      expect(recorded.filter(e => e.name === "click_whatsapp")).toHaveLength(1);
      expect(recorded.filter(e => e.name === "wa_click")).toHaveLength(1);
      expect(JSON.stringify(recorded)).not.toMatch(privateValues);
      expect(await page.evaluate(() => (window as Window & { __brasilGPS: number }).__brasilGPS)).toBe(0);
    });
  }

  test("composer da campanha inicia triagem contextual sem abrir canal externo", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PATH + QUERY);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const entry = page.locator('[data-portal-composer="campaign"]');
    await expect(entry).toHaveCount(1);
    await entry.getByRole("textbox", { name: "O que está acontecendo?" }).fill(
      "Meu notebook liga normalmente. Preciso instalar um programa. É para mim em casa. Estou em São Paulo, SP. Preciso esta semana.",
    );
    const analyze = entry.getByRole("button", { name: "Analisar e preparar atendimento", exact: true });
    await expect(analyze).toBeEnabled();
    await expectNoConversion(page);
    await analyze.click();
    // O adapter canônico conclui localmente ou usa o fallback determinístico
    // (o RPC está bloqueado pela fixture); não existe um segundo chat modal.
    const funnel = page.locator('[role="dialog"][data-triage="1"]');
    await expect(funnel).toBeVisible();
    await expect(funnel).toHaveCount(1);
    const continuity = funnel.getByRole("complementary", { name: "Continuidade da conversa" });
    await expect(continuity).toContainText("Suas respostas foram reaproveitadas");
    await expect(continuity).toContainText(/PC \/ Notebook/i);
    await expect.poll(async () => (await events(page)).filter(e => e.name === "triage_start").length).toBe(1);
    expect((await events(page)).find(e => e.name === "triage_start")?.payload).toMatchObject({
      route: PATH, cta_location: "oferta_suporte_brasil_composer", utm_source: "qa", utm_campaign: "oferta_brasil",
    });
    await expectNoConversion(page);
  });
});

test.describe("Triagem V5 — funil ramificado por equipamento", () => {
  test.beforeEach(async ({ page, context }) => {
    await installGtagSpy(page);
    await context.route("https://wa.me/**", (route) => route.fulfill({ status: 204, body: "" }));
  });


  for (const width of [390, 768, 1440]) {
    test(`localidade pesquisável mantém o contexto e foco — ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : width === 768 ? 1024 : 900 });
      await page.goto(`${HOME}${UTM_QS}`);
      await page.waitForLoadState("networkidle");
      const dialog = await openFunnel(page);
      const origin = page.url();
      await chooseResidential(dialog);
      const pc = dialog.getByRole("button", { name: /PC \/ Notebook/i });
      await expect(pc).toBeVisible();
      // O clique manual durante o autoavanço deve ser idempotente. Dispare
      // ações no mesmo task para testar a janela de 420 ms sem sleeps.
      await pc.evaluate((equipment) => {
        const modal = equipment.closest('[role="dialog"]');
        const next = Array.from(modal?.querySelectorAll("button") ?? [])
          .find((button) => button.textContent?.trim() === "Continuar");
        if (!next) throw new Error("Botão Continuar ausente");
        equipment.click();
        equipment.click(); // toque repetido não cancela o autoavanço
        next.click();
      });
      await expect(dialog.getByRole("radio", { name: /^Notebook$/i })).toBeVisible({ timeout: 5000 });
      await dialog.getByRole("radio", { name: /^Notebook$/i }).click();
      await dialog.getByRole("radio", { name: /Liga e inicia normalmente/i }).click();

      const field = dialog.locator("#bairro");
      const trigger = dialog.getByRole("button", { name: /Escolher bairro ou cidade/i });
      await expect(field).toBeVisible();
      await trigger.click();
      const search = dialog.getByRole("searchbox", { name: "Pesquisar bairro ou cidade" });
      await expect(search).toBeFocused();
      await search.fill("inexistente");
      await expect(dialog.getByText(/Nenhuma opção encontrada/)).toBeVisible();
      await search.fill("pinhais");
      await search.press("ArrowDown");
      const pinhais = dialog.getByRole("button", { name: "Pinhais, PR", exact: true });
      await expect(pinhais).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(field).toHaveValue("Pinhais, PR");
      await expect(trigger).toBeFocused();
      await expect(search).toHaveCount(0);
      // IA First: localidade explícita permanece no estado canônico do
      // formulário, não no contexto GPS global nem em armazenamento de PII.
      const persisted = await page.evaluate(() => [sessionStorage, localStorage].map(storage => ({
        geo: storage.getItem("__geo_ctx__"),
        triage: Object.keys(storage).filter(key => key.startsWith("triage_state_"))
          .map(key => storage.getItem(key)).join("\n"),
      })));
      for (const storage of persisted) {
        expect(storage.geo).toBeNull();
        expect(storage.triage).not.toContain("Pinhais");
        expect(storage.triage).not.toContain('"bairro"');
        expect(storage.triage).not.toContain('"private-address"');
      }
      // Fechar com confirmação e reabrir sem reload conserva a escolha
      // voluntária no mesmo motor. O nome ainda está pendente na etapa.
      const confirmation = page.waitForEvent("dialog").then(async prompt => {
        try {
          expect(prompt.type()).toBe("confirm");
          expect(prompt.message()).toContain("Fechar a triagem?");
        } finally { await prompt.accept(); }
      });
      await Promise.all([confirmation, dialog.getByRole("button", { name: /fechar|close/i }).click()]);
      await expect(dialog).toBeHidden();
      await openFunnel(page);
      await expect(dialog).toHaveCount(1);
      await expect(field).toHaveValue("Pinhais, PR");

      await trigger.click();
      await search.fill("agua verde");
      await dialog.getByRole("button", { name: "Água Verde, Curitiba", exact: true }).click();
      await expect(field).toHaveValue("Água Verde, Curitiba");
      await expect(search).toHaveCount(0);

      await trigger.click();
      await search.fill("batel");
      await search.press("Escape");
      await expect(dialog).toBeVisible();
      await expect(field).toHaveValue("Água Verde, Curitiba");
      await expect(trigger).toBeFocused();
      expect(page.url()).toBe(origin);
      const rect = await dialog.boundingBox();
      expect(rect).not.toBeNull();
      expect(rect!.x).toBeGreaterThanOrEqual(0);
      expect(rect!.x + rect!.width).toBeLessThanOrEqual(width + 1);
    });
  }

  test("categoria 'Outro' substitui 'Outro / Só orçamento' e não há remoto para TV", async ({ page }) => {
    await page.goto(`${HOME}${UTM_QS}`);
    await page.waitForLoadState("networkidle");
    const dialog = await openFunnel(page);
    await chooseResidential(dialog);
    await expect(dialog.getByText("Outro", { exact: true }).first()).toBeVisible();
    await expect(dialog.getByText(/Só orçamento/i)).toHaveCount(0);
  });

  test("TV não liga → coleta obrigatória com R$ 299,99 e pergunta 'quando aconteceu'", async ({ page }) => {
    await page.goto(`${HOME}${UTM_QS}`);
    await page.waitForLoadState("networkidle");
    const dialog = await openFunnel(page);
    await chooseResidential(dialog);

    await dialog.getByRole("button", { name: /^TV$/i }).first().click();
    await expect(dialog.getByText(/O que aconteceu/i)).toBeVisible();
    await dialog.getByRole("radio", { name: /^LED$/i }).click();
    await fillQualification(dialog);
    await dialog.getByRole("radio", { name: /^Não liga$/i }).click();

    await expect(dialog.getByText(/Qual a urgência/i)).toBeVisible();
    await expect(dialog.getByText(/Quando aconteceu/i)).toBeVisible();
    await expect(dialog.getByText(/Com que frequência/i)).toHaveCount(0);
    await dialog.getByRole("radio", { name: /^Hoje$/i }).click();
    await dialog.getByRole("radio", { name: /Sem pressa/i }).click();

    await expect(dialog.getByText(/Coleta e entrega/i).first()).toBeVisible();
    await expect(dialog.getByText(/R\$ 299,99/i).first()).toBeVisible();
  });

  test("PC funcionando + instalar programa → atendimento remoto", async ({ page }) => {
    await page.goto(`${HOME}${UTM_QS}`);
    await page.waitForLoadState("networkidle");
    const dialog = await openFunnel(page);
    await chooseResidential(dialog);

    await dialog.getByRole("button", { name: /PC \/ Notebook/i }).click();
    await dialog.getByRole("radio", { name: /^Notebook$/i }).click();
    await dialog.getByRole("radio", { name: /Liga e inicia normalmente/i }).click();
    await fillQualification(dialog);
    await dialog.getByRole("radio", { name: /Instalar ou configurar programa/i }).click();

    await expect(dialog.getByText(/Qual a urgência/i)).toBeVisible();
    await dialog.getByRole("radio", { name: /Há poucos dias/i }).click();
    await dialog.getByRole("radio", { name: /Próximas 72 horas úteis/i }).click();

    await expect(dialog.getByText(/Atendimento remoto/i).first()).toBeVisible();
    await expect(dialog.getByText(/Coleta e entrega/i)).toHaveCount(0);
  });

  test("botão flutuante abre o funil e evento preserva click_location", async ({ page }) => {
    await page.goto(`${HOME}${UTM_QS}`);
    await page.waitForLoadState("domcontentloaded");
    await page.getByTestId("whatsapp-float").click();

    const dialog = page.locator('[role="dialog"][data-triage="1"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await expect(dialog.getByText(/Triagem antes do atendimento/i)).toBeVisible();

    const events = await page.evaluate(() => (window as unknown as { __waFunnelEvents?: Array<{ name: string; payload: Record<string, unknown> }> }).__waFunnelEvents || []);
    const opened = events.find((e) => e.name === "wa_funnel_open");
    expect(opened?.payload.click_location).toBe("float");
    expect(opened?.payload.app_version).toBeTruthy();
  });

  test("GA4: wa_funnel_open + triage_start com contrato completo, UTMs, sem PII e sem duplicação", async ({ page }) => {
    await page.goto(`${HOME}${UTM_QS}`);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await page.getByTestId("whatsapp-float").click();
    // O banner LGPD também tem role=dialog; aguardar a triagem carregada sob demanda.
    await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible({ timeout: 5000 });

    const eventos = await page.evaluate(() =>
      (window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls
        .filter((c) => c[0] === "event")
        .map((c) => ({ name: c[1] as string, payload: c[2] as Record<string, unknown> })),
    );

    const legado = eventos.filter((e) => e.name === "wa_funnel_open");
    const canonico = eventos.filter((e) => e.name === "triage_start");
    // FASE 8/9 — histórico preservado, canônico emitido, sem duplicação.
    expect(legado).toHaveLength(1);
    expect(canonico).toHaveLength(1);

    for (const p of [legado[0].payload, canonico[0].payload]) {
      for (const key of [
        "event_category",
        "page_path",
        "route_type",
        "app_version",
        "session_id",
        "device",
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "attribution_channel",
        "attribution_source",
        "click_location",
        "cta_location",
        "customer_type",
      ]) {
        expect(p, `faltou a dimensão ${key}`).toHaveProperty(key);
      }
      expect(p.event_category).toBe("wa_funnel");
      expect(p.utm_source).toBe("ci");
      expect(p.utm_medium).toBe("cpc");
      expect(p.utm_campaign).toBe("triage_v5_e2e");
      // FASE 6 — origem real do clique preservada.
      expect(p.click_location).toBe("float");
      expect(p.cta_location).toBe("float");
      // FASE 11 — nenhum campo de PII / texto livre.
      for (const proibido of [
        "nome",
        "name",
        "email",
        "telefone",
        "phone",
        "endereco",
        "address",
        "cep",
        "lat",
        "lng",
        "mensagem",
        "descricao",
        "answers",
      ]) {
        expect(Object.keys(p).map((k) => k.toLowerCase())).not.toContain(proibido);
      }
    }
    // IA First F4: o CTA flutuante da Home agora traz mensagem contextual
    // pública. Exigir o preset, mantendo toda a validação de privacidade,
    // origem, eventos únicos e UTMs acima.
    await expect(page.getByTestId("whatsapp-float")).toHaveAttribute("data-wa-message", /página inicial/i);
    expect(legado[0].payload.has_preset).toBe(true);
  });

  test("toque pré-hidratação é enfileirado e gera UMA única abertura lógica (float)", async ({ page }) => {
    // Bloqueia os bundles reais do build até comprovar o clique antes da hidratação.
    let liberarScripts!: () => void;
    const scriptsLiberados = new Promise<void>((resolve) => {
      liberarScripts = resolve;
    });
    await page.route(/\/(?:_build|assets)\/.*\.js(?:\?.*)?$/, async (route) => {
      await scriptsLiberados;
      await route.continue();
    });
    await page.goto(`${HOME}${UTM_QS}`, { waitUntil: "commit" });

    const float = page.getByTestId("whatsapp-float");
    await float.waitFor({ state: "visible" });
    const hidratado = await page.evaluate(() => document.documentElement.dataset.hydrated === "1");
    try {
      expect(hidratado).toBe(false);
      await float.click({ force: true });
      const fila = await page.evaluate(
        () => (window as unknown as { __waFunnelQueue?: unknown[] }).__waFunnelQueue?.length ?? 0,
      );
      expect(fila).toBe(1);
    } finally {
      liberarScripts();
    }

    // Há também um diálogo de consentimento no HTML inicial. O sinal correto
    // para a drenagem da fila é o diálogo da triagem, não qualquer dialog.
    await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible({ timeout: 15000 });

    const nomes = await page.evaluate(() =>
      (window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls
        .filter((c) => c[0] === "event")
        .map((c) => c[1] as string),
    );
    expect(nomes.filter((n) => n === "wa_funnel_open")).toHaveLength(1);
    expect(nomes.filter((n) => n === "triage_start")).toHaveLength(1);

    const evs = await page.evaluate(
      () => (window as unknown as { __waFunnelEvents?: Array<{ name: string; payload: Record<string, unknown> }> }).__waFunnelEvents || [],
    );
    const open = evs.find((e) => e.name === "wa_funnel_open");
    expect(open?.payload.click_location).toBe("float");
    // Diagnóstico: registra se o clique realmente ocorreu pré-hidratação.
  });


  test("link 'Termos e Condições' resolve a rota pública /termos-e-condicoes", async ({ page }) => {
    const res = await page.goto("/termos-e-condicoes");
    expect(res?.ok()).toBeTruthy();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("rota de fallback /funil-indisponivel carrega e mostra CTA WhatsApp", async ({ page }) => {
    await page.goto("/funil-indisponivel");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const wa = page.locator('a[data-funnel-skip="1"][href*="wa.me/"]');
    await expect(wa).toBeVisible();
    const href = new URL((await wa.getAttribute("href"))!);
    expect(href.hostname).toBe("wa.me");
    expect(href.pathname).toBe(`/${EXPECTED_WHATSAPP_NUMBER}`);
    expect(href.searchParams.get("text")).toMatch(/problema técnico no formulário/i);
  });
});

test.describe("Triagem V5 — mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("modal abre e mostra seleção de equipamento", async ({ page, context }) => {
    await installGtagSpy(page);
    await context.route("https://wa.me/**", (route) => route.fulfill({ status: 204, body: "" }));
    await page.goto(HOME);
    await page.waitForLoadState("networkidle");
    const dialog = await openFunnel(page);
    await chooseResidential(dialog);
    await expect(dialog.getByText(/Qual o equipamento/i)).toBeVisible();
  });
});

test("gatilho legado converge no modal canônico e não monta segundo chatbot após idle", async ({ page, context }) => {
  await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
  await context.route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, (route) => route.abort());
  await page.goto("/servicos" + UTM_QS);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  const float = page.getByTestId("whatsapp-float");
  const triage = page.locator('[role="dialog"][data-triage="1"]');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("openChatbot")));
  await expect(triage).toHaveCount(1);
  await expect(float).toBeHidden();
  // O widget legado montava após 6s de idle; exit intent armava 15s depois.
  await page.waitForTimeout(24_000);
  await page.evaluate(() => document.dispatchEvent(new MouseEvent("mouseleave", { clientY: 0 })));
  await expect(triage).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Abrir assistente virtual" })).toHaveCount(0);
  await expect(page.getByTestId("exit-intent-dialog")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(triage).toHaveCount(0);
  await expect(float).toBeVisible();
  await expect(float).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Abrir assistente virtual" })).toHaveCount(0);
});

// R12: runs in the existing mandatory functional job, without touching workflows.
for (const width of [390, 768, 1440]) {
  test(`R12: continuidade conversacional, revisão, teclado e canal oficial em ${width}px`, async ({
    page,
    context,
  }) => {
    await context.route(
      /^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/,
      (route) => route.abort(),
    );
    await page.addInitScript(() => {
      const qa = window as Window & {
        __r12Opened?: string[];
        __r12GPS?: number;
      };
      qa.__r12Opened = [];
      qa.__r12GPS = 0;
      window.open = ((url?: string | URL) => {
        qa.__r12Opened!.push(String(url));
        return null;
      }) as typeof window.open;
      Object.defineProperty(navigator.geolocation, "getCurrentPosition", {
        value: () => {
          qa.__r12GPS!++;
        },
      });
    });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(
      "/?utm_source=qa-fila-zero-r12&utm_medium=test&utm_campaign=continuity",
    );
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    const text = page.getByRole("textbox", { name: "O que está acontecendo?" });
    await text.fill(
      "Meu notebook liga normalmente. Preciso instalar um programa. É para mim em casa. Estou em Curitiba, PR. Preciso esta semana.",
    );
    const analyze = page.getByRole("button", { name: "Analisar", exact: true });
    await analyze.focus();
    await page.keyboard.press("Enter");
    const chat = page.getByRole("dialog", { name: "Triagem técnica" });
    await expect(chat.getByRole("log")).toContainText(
      "Separe o nome e a versão do programa",
    );
    await expect(chat.getByRole("log")).toContainText("Quando começou?");
    await chat
      .getByRole("textbox", { name: "Sua resposta" })
      .fill("Começou ontem");
    await chat.getByRole("button", { name: "Enviar resposta" }).press("Enter");
    const funnel = page.locator('[role="dialog"][data-triage="1"]');
    await expect(funnel).toBeVisible();
    await expect(
      funnel.getByRole("complementary", { name: "Continuidade da conversa" }),
    ).toContainText("Suas respostas foram reaproveitadas");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    const name = funnel.getByPlaceholder("Como podemos te chamar?");
    await expect(name).toBeVisible();
    await name.fill("Cliente QA");
    await expect(
      funnel.getByText("Quando começou?", { exact: true }),
    ).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width + 1);
    const { default: AxeBuilder } = await import("@axe-core/playwright");
    const results = await new AxeBuilder({ page })
      .include('[data-triage="1"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => v.id),
    ).toEqual([]);
    await funnel.getByRole("button", { name: "Continuar" }).click();
    await expect(funnel.getByText(/ciência e aceite/i).first()).toBeVisible();
    for (const checkbox of await funnel.getByRole("checkbox").all())
      await checkbox.click();
    await funnel.getByRole("button", { name: "Continuar" }).click();
    await expect(funnel.getByText("Triagem completa")).toBeVisible();
    expect(
      await page.evaluate(
        () => (window as Window & { __r12Opened?: string[] }).__r12Opened,
      ),
    ).toEqual([]);
    await funnel.getByRole("button", { name: "Agendar agora" }).click();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as Window & { __r12Opened?: string[] }).__r12Opened?.length,
        ),
      )
      .toBe(1);
    const opened = await page.evaluate(
      () =>
        (window as Window & { __r12Opened?: string[]; __r12GPS?: number })
          .__r12Opened!,
    );
    const url = new URL(opened[0]);
    expect(url.origin + url.pathname).toBe(
      `https://wa.me/${EXPECTED_WHATSAPP_NUMBER}`,
    );
    expect(url.searchParams.get("text")).toMatch(
      /Cliente QA[\s\S]*Curitiba[\s\S]*programa/i,
    );
    expect(url.searchParams.get("utm_source")).toBe("qa-fila-zero-r12");
    expect(url.searchParams.get("utm_medium")).toBe("test");
    expect(url.searchParams.get("utm_campaign")).toBe("continuity");
    expect(
      await page.evaluate(
        () => (window as Window & { __r12GPS?: number }).__r12GPS,
      ),
    ).toBe(0);
    await expect(page.getByTestId("exit-intent-dialog")).toHaveCount(0);
  });
}
