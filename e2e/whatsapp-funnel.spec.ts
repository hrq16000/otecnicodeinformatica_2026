import { test, expect, type Page } from "@playwright/test";
import { EXPECTED_WHATSAPP_NUMBER } from "./site-env";
import { acknowledgeManualRemote, expectManualModality } from "./utils/commercial-modality";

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
    // Respect the browser's reduced-motion setting; keep a real pointer click.
    // Position first, then simulate the interval, so a layout update during
    // scroll/fonts cannot replace the element carrying the readiness marker.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await installGtagSpy(page);
    await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
    await page.goto(article + UTM_QS);
    const entry = page.locator('button[data-cta-location="footer_primary"]');
    await expect(entry).toHaveAttribute("data-wa-editorial-ready", "1");
    await page.waitForFunction(() => (window as unknown as { __waFunnelIntentReady?: boolean }).__waFunnelIntentReady === true);
    // Simula o intervalo local no DOM já hidratado: a captura precisa
    // consumir o clique sem também chamar o handler React (replay duplo).
    await positionEditorialFooter(entry);
    await entry.evaluate((button) => button.setAttribute("data-wa-editorial-ready", "0"));
    await expect(entry).toHaveAttribute("data-wa-editorial-ready", "0");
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

test.describe("Campanha nacional — visita técnica local", () => {
  for (const width of [390, 768, 1440]) {
    test(`preserva a cidade a confirmar e abre a triagem — ${width}px`, async ({ page, context, request }) => {
      await page.setViewportSize({ width, height: 900 });
      let external = 0;
      const local = new URL(test.info().project.use.baseURL || "http://127.0.0.1:8080");
      expect(["localhost", "127.0.0.1"]).toContain(local.hostname);
      await context.route("**/*", route => {
        const url = new URL(route.request().url());
        const method = route.request().method();
        if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") external++;
        // #713: only click telemetry and its CORS preflight are simulated.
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
            /\/(?:rest\/v1|auth\/v1|functions\/v1|storage\/v1|_serverFn)(?:\/|$)/.test(url.pathname)) return route.abort();
        return route.continue();
      });
      const path = "/oferta-suporte-brasil?utm_source=qa&utm_medium=e2e&utm_campaign=oferta_brasil";
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain("Atendimento em todo o Brasil");
      expect(html).toContain("oferta_suporte_brasil_hero");
      expect(html).toContain('data-wa-funnel="required"');
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible().catch(() => false)) await reject.click();
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Um técnico da sua região");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/oferta-suporte-brasil$/);
      const cta = page.locator('a[data-cta-location="oferta_suporte_brasil_hero"]');
      await expect(cta).toHaveAttribute("data-ai-entry-intent", "onsite");
      await expect(cta).toHaveAttribute("data-wa-message", /oferta-suporte-brasil/);
      expect(await cta.getAttribute("data-ai-entry-city")).toBeNull();
      expect(await cta.getAttribute("data-ai-entry-uf")).toBeNull();
      const origin = page.url();
      await cta.click();
      await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible({ timeout: 10000 });
      expect(page.url()).toBe(origin);
      expect(external).toBe(0);
    });
  }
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

  test("TV não liga → coleta obrigatória sujeita à avaliação e pergunta 'quando aconteceu'", async ({ page }) => {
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

    const summary = await expectManualModality(dialog, "Coleta e entrega");
    await expect(summary.getByText(/logística.*confirmar/i).first()).toBeVisible();
    const preference = dialog.getByRole("combobox", { name: /Modalidade pretendida para avaliação/ });
    expect(await preference.locator("option").evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(["unknown", "coleta", "bancada"]);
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

    await expectManualModality(dialog, "Atendimento remoto");
    await expect(dialog.getByText("Coleta e entrega", { exact: true })).toHaveCount(0);
    const preference = dialog.getByRole("combobox", { name: /Modalidade pretendida para avaliação/ });
    expect(await preference.locator("option").evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(["unknown", "remoto"]);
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

  async function assertHistoricalGa4Contract(page: Page) {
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
  }

  test("GA4: wa_funnel_open + triage_start com contrato completo, UTMs, sem PII e sem duplicação", async ({ page }) => {
    await assertHistoricalGa4Contract(page);
  });

  test.describe("R15 — repetição controlada do contrato GA4 histórico", () => {
    test.describe.configure({ retries: 0 });
    for (const width of [390, 768, 1440]) {
      for (const attempt of [1, 2]) {
        test(`GA4 histórico — sessão nova ${width}px / repetição ${attempt}`, async ({ page, context }) => {
          await page.setViewportSize({ width, height: 900 });
          await context.route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, route => route.abort());
          await assertHistoricalGa4Contract(page);
        });
      }
    }
  });

  for (const width of [390, 768, 1440]) {
    test("R14: GA4 preserva sessão opaca após falso positivo legado — " + width + "px", async ({ page, context }) => {
      await page.setViewportSize({ width, height: 900 });
      await context.route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, (route) => route.abort());
      await page.addInitScript(() => {
        sessionStorage.setItem("funnel_session_id", "s_mxgg7ag0_12345678");
        localStorage.setItem("lgpd_consent_v1", "denied");
      });
      await page.goto(HOME + UTM_QS);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      await page.getByTestId("whatsapp-float").click();
      await expect(page.locator('[role="dialog"][data-triage="1"]')).toBeVisible();
      const observed = await page.evaluate(() => ({
        session: sessionStorage.getItem("funnel_session_id"),
        events: ((window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls || [])
          .filter((call) => call[0] === "event" && ["wa_funnel_open", "triage_start"].includes(String(call[1])))
          .map((call) => ({ name: call[1], payload: call[2] as Record<string, unknown> })),
      }));
      expect(observed.session).toMatch(/^s_[a-p]{32}$/);
      expect(observed.events.map((event) => event.name)).toEqual(["wa_funnel_open", "triage_start"]);
      for (const { payload } of observed.events) {
        expect(payload).toMatchObject({
          session_id: observed.session, event_category: "wa_funnel", page_path: "/",
          route_type: "home", utm_source: "ci", utm_medium: "cpc",
          utm_campaign: "triage_v5_e2e", click_location: "float", cta_location: "float",
        });
        for (const key of ["app_version", "device", "attribution_channel", "attribution_source", "customer_type"]) {
          expect(payload).toHaveProperty(key);
        }
        for (const key of ["nome", "name", "email", "telefone", "phone", "endereco", "address", "cep", "lat", "lng", "mensagem", "descricao", "answers"]) {
          expect(payload).not.toHaveProperty(key);
        }
      }
    });
  }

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
    await acknowledgeManualRemote(funnel);
    expect(await page.evaluate(() => (window as Window & { __r12Opened?: string[] }).__r12Opened)).toEqual([]);
    for (const checkbox of await funnel.getByRole("checkbox").all())
      await checkbox.click();
    await funnel.getByRole("button", { name: "Continuar" }).click();
    await expect(funnel.getByText("Triagem completa")).toBeVisible();
    await expect(funnel.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "7");
    expect(
      await page.evaluate(
        () => (window as Window & { __r12Opened?: string[] }).__r12Opened,
      ),
    ).toEqual([]);
    const previewButton = funnel.getByRole("button", { name: /Prévia da mensagem do WhatsApp/i });
    if (await previewButton.getAttribute("aria-expanded") !== "true") await previewButton.click();
    const preview = funnel.locator("pre");
    await expect(preview).toContainText("Quantidade informada: 1");
    await expect(preview).toContainText("Orçamento sujeito à avaliação");
    await expect(preview).toContainText(/remoto/i);
    await funnel.getByRole("checkbox", { name: /Conferi os dados/ }).check();
    const reviewed = (await preview.textContent())!;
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
    expect(url.searchParams.get("text")).toContain("Quantidade informada: 1");
    expect(url.searchParams.get("text")!.split("*Resumo comercial")[1].split("_Triagem")[0]).toBe(reviewed.split("*Resumo comercial")[1].split("_Triagem")[0]);
    await expect(funnel.getByText(/Não foi possível confirmar o registro/)).toBeVisible();
    expect(JSON.parse(await page.evaluate(() => sessionStorage.getItem("wa-funnel:last-triage") || "{}")).persistence).toBe("unconfirmed");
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

test.describe("Orçamento técnico — contratação pela triagem canônica", () => {
  for (const route of [
    { path: "/oferta-suporte-brasil", equipment: "tv", city: "Campinas, SP", name: "parceiro a confirmar", modality: "Coleta e entrega" },
    { path: "/oferta-suporte-curitiba", equipment: "pc", city: "Batel, Curitiba", name: "visita técnica", modality: "Visita técnica" },
    { path: "/servicos/conserto-tv", equipment: "tv", city: "Batel, Curitiba", name: "reparo delicado e coleta", modality: "Coleta e entrega" },
    { path: "/servicos/pc-gamer", equipment: "pc", city: "Batel, Curitiba", name: "PC gamer", modality: "Avaliação em bancada" },
    { path: "/servicos/suporte-tecnico-empresarial", equipment: "business", city: "Batel, Curitiba", name: "visita empresarial", modality: "Visita técnica" },
    { path: "/oferta-suporte-curitiba", equipment: "pc", city: "Batel, Curitiba", name: "impressora", modality: "Visita técnica" },
    { path: "/oferta-suporte-curitiba", equipment: "pc", city: "Batel, Curitiba", name: "notebook remoto", modality: "Atendimento remoto" },
  ] as const) {
    for (const width of [390, 768, 1440]) {
      test(`${route.name} — ${width}px: orçamento, revisão e continuidade offline`, async ({ page, context, baseURL }, info) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        const origin = new URL(baseURL!).origin;
        const errors: string[] = [];
        page.on("pageerror", e => errors.push(e.message));
        await context.route("**/*", r => {
          const req = r.request();
          return new URL(req.url()).origin === origin && ["GET", "HEAD"].includes(req.method()) &&
            !new URL(req.url()).pathname.startsWith("/_serverFn/") ? r.continue() : r.abort();
        });
        await page.addInitScript(() => {
          const qa = window as Window & { __qaCommercialWA?: string[] };
          qa.__qaCommercialWA = [];
          window.open = url => { qa.__qaCommercialWA!.push(String(url)); return null; };
          window.confirm = () => true;
          // A broken analytics script must not stop the review or handoff.
          window.gtag = (type, event) => {
            if (type === "event" && typeof event === "string" && /^wa_funnel_|^wa_click$|^whatsapp_open$/.test(event)) {
              throw new Error("Synthetic funnel telemetry unavailable");
            }
          };
        });
        expect((await page.goto(route.path + "?utm_source=qa-r2-f2&utm_medium=test#agendamento", { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
        const dialog = page.getByRole("dialog", { name: "Triagem antes do atendimento" });
        await expect(dialog).toBeVisible();
        if (route.equipment === "business") {
          await dialog.getByRole("radio", { name: /Para uma empresa ou organização/i }).click();
          await dialog.getByLabel(/Seu nome/i).fill("Pessoa QA");
          await dialog.getByRole("radio", { name: "Resolver um problema pontual" }).click();
          await dialog.getByRole("radio", { name: "Atendimento avulso (uma demanda agora)" }).click();
          await dialog.getByRole("radio", { name: "2 a 5 equipamentos" }).click();
          await dialog.getByRole("checkbox", { name: "Não existe" }).click();
          await dialog.getByRole("radio", { name: "Algumas pessoas estão afetadas" }).click();
          await dialog.getByLabel(/Descreva brevemente o que está acontecendo/).fill("Falha sintética em duas estações de trabalho");
          await dialog.getByRole("button", { name: "Continuar" }).click();
          await dialog.getByLabel(/Bairro e cidade/i).fill(route.city);
          await dialog.getByRole("radio", { name: "Atendimento no endereço" }).click();
          await dialog.getByRole("radio", { name: "Sem pressa" }).click();
        } else {
          await dialog.getByRole("radio", { name: /Para mim ou minha residência/i }).click();
          const name = dialog.getByLabel(/Seu nome/i);
          // Service-page presets are honored; choose equipment only if needed.
          if (!route.path.startsWith("/servicos/")) {
            await dialog.getByRole("button", { name: route.equipment === "tv" ? /^TV$/ : /PC \/ Notebook/i }).click();
          }
          await name.fill("Pessoa QA");
          await dialog.getByLabel(/Bairro e cidade/i).fill(route.city);
          if (route.equipment === "tv") {
            await dialog.getByRole("radio", { name: /^LED$/ }).click();
            await dialog.getByRole("radio", { name: /^Não liga$/ }).click();
            await dialog.getByRole("radio", { name: /^Hoje$/ }).click();
          } else {
            await dialog.getByRole("radio", { name: route.name === "notebook remoto" ? "Notebook" : "Computador desktop" }).click();
            if (route.path.includes("pc-gamer")) {
              // The route is a hint about equipment, not an agreed replacement
              // or assembly. Explicitly request a new build; no power-state fiction.
              await expect(dialog.getByRole("radio", { name: "Trocar ou instalar componente" })).toHaveAttribute("aria-checked", "false");
              await dialog.getByRole("radio", { name: "Montar um computador do zero" }).click();
              await expect(dialog.getByRole("radio", { name: "Liga e inicia normalmente" })).toHaveCount(0);
            } else {
              await dialog.getByRole("radio", { name: "Liga e inicia normalmente" }).click();
              await dialog.getByRole("radio", { name: route.name === "impressora" ? "Configurar impressora ou periférico" :
                route.name === "notebook remoto" ? "Instalar ou configurar programa" : "Remover vírus ou lentidão" }).click();
              if (route.name !== "impressora") await dialog.getByRole("radio", { name: "Há poucos dias" }).click();
            }
          }
          await dialog.getByRole("radio", { name: "Sem pressa" }).click();
        }
        await expect(dialog.getByRole("heading", { name: "Referência do atendimento" })).toBeVisible();
        if (route.path.includes("pc-gamer")) {
          await expectManualModality(dialog, "Orientação — bancada ou visita a confirmar");
          await dialog.getByLabel(/Qual é o escopo da montagem/).selectOption("gamer");
          const preference = dialog.getByRole("combobox", { name: /Modalidade pretendida para avaliação/ });
          expect(await preference.locator("option").evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(["unknown", "bancada", "visita"]);
          await dialog.locator('[data-budget-fact="quantity"]').fill("1");
          await preference.selectOption("bancada");
          await expect(preference).toHaveValue("bancada");
          await expectManualModality(dialog, route.modality);
          await expect(dialog.getByRole("region", { name: "Referência do atendimento" }).getByText("Coleta e entrega", { exact: true })).toHaveCount(0);
        }
        await expect(dialog.getByText("Orçamento sujeito à avaliação", { exact: true })).toBeVisible();
        await expect(dialog.getByRole("region", { name: "Referência do atendimento" }).getByText(route.modality, { exact: true })).toBeVisible();
        await expect(dialog.getByText("Modalidade comercial", { exact: true })).toBeVisible();
        await expect(dialog.getByText("Disponibilidade e logística", { exact: true })).toBeVisible();
        if (route.city === "Campinas, SP") await expect(dialog.getByText(/Nenhuma retirada agendada/)).toBeVisible();
        await dialog.getByRole("button", { name: "Continuar" }).click();
        await expect(dialog.getByText("Registro de ciência e aceite eletrônico")).toBeVisible();
        const faixa = dialog.getByLabel(/Faixa de distância/i);
        if (route.city === "Campinas, SP") await expect(faixa).toHaveCount(0);
        else if (await faixa.isVisible()) await faixa.selectOption("f1");
        for (const checkbox of await dialog.getByRole("checkbox").all()) await checkbox.check();
        await dialog.getByRole("button", { name: "Continuar" }).click();
        const summary = dialog.getByRole("region", { name: "Revisão do orçamento técnico" });
        await expect(summary).toBeVisible();
        await expect(dialog.locator("pre")).toContainText(route.city);
        const review = summary.getByRole("checkbox", { name: /Conferi os dados/ });
        const submit = dialog.getByRole("button", { name: "Agendar agora" });
        await submit.click();
        await expect(review).toBeFocused();
        await page.keyboard.press("Space");
        await expect(review).toBeChecked();
        const notes = dialog.getByRole("textbox", { name: "Observação adicional" });
        // A standalone acknowledgement is non-material, but the full review
        // must still be invalidated. Arbitrary technical text is covered by
        // the separate material-edit regression; do not weaken that contract.
        const originalNotes = await notes.inputValue();
        // PF has seven steps; PJ has six. In both cases the review is final.
        const finalStep = route.equipment === "business" ? "6" : "7";
        const progress = dialog.getByRole("progressbar");
        await expect(progress).toHaveAttribute("aria-valuemax", finalStep);
        await expect(progress).toHaveAttribute("aria-valuenow", finalStep);
        await notes.fill([originalNotes, "Revisado."].filter(Boolean).join("\n"));
        await expect(progress).toHaveAttribute("aria-valuemax", finalStep);
        await expect(progress).toHaveAttribute("aria-valuenow", finalStep);
        await expect(review).not.toBeChecked();
        await expect(dialog.locator("pre")).toContainText("Revisado.");
        await expect(dialog.locator("pre")).toContainText(`*Modalidade indicada:* ${route.modality}`);
        expect(await page.evaluate(() => (window as Window & { __qaCommercialWA?: string[] }).__qaCommercialWA!)).toHaveLength(0);
        await review.check();
        const preview = (await dialog.locator("pre").textContent())!;
        expect(preview).toContain("*Resumo comercial");
        expect(preview).toContain(`*Modalidade indicada:* ${route.modality}`);
        expect(preview).toContain("*Modalidade comercial:*");
        expect(preview).toContain("*Disponibilidade e logística:*");
        expect(preview).not.toContain("Valor mínimo informado");
        if (route.path.includes("pc-gamer")) {
          expect(preview).toContain("Quantidade informada: 1");
          expect(preview).toMatch(/monta(?:gem|r).*computador|montagem.*gamer/i);
        }
        expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        expect(await summary.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        const { default: AxeBuilder } = await import("@axe-core/playwright");
        const axe = await new AxeBuilder({ page }).include('[data-triage="1"]')
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(axe.violations.filter(v => v.impact === "serious" || v.impact === "critical")).toEqual([]);
        await info.attach(`orcamento-${width}.png`, { body: await page.screenshot({ animations: "disabled" }), contentType: "image/png" });
        await submit.click();
        // The reviewed handoff awaits the persistence attempt before emitting
        // conversion telemetry. Wait for the async submit path instead of
        // sampling the event buffer immediately after dispatching the click.
        await expect.poll(
          () => page.evaluate(() =>
            (window as Window & { __waFunnelEvents?: Array<{ name: string }> }).__waFunnelEvents?.map(event => event.name) ?? []
          ),
          { timeout: 15000 },
        ).toEqual(expect.arrayContaining(["wa_click", "whatsapp_open"]));
        const handoffEventNames = await page.evaluate(() =>
          (window as Window & { __waFunnelEvents?: Array<{ name: string }> }).__waFunnelEvents?.map(event => event.name) ?? []
        );
        expect(handoffEventNames.filter(name => name === "wa_click")).toHaveLength(1);
        expect(handoffEventNames.filter(name => name === "whatsapp_open")).toHaveLength(1);
        await expect(dialog.getByText(/Não foi possível confirmar o registro/)).toBeVisible();
        const urls = await page.evaluate(() => (window as Window & { __qaCommercialWA?: string[] }).__qaCommercialWA!);
        expect(urls).toHaveLength(1);
        const url = new URL(urls[0]);
        expect(url.origin + url.pathname).toBe("https://wa.me/5541997452053");
        expect(url.searchParams.get("utm_source")).toBe("qa-r2-f2");
        const text = url.searchParams.get("text")!;
        expect(text.split("*Resumo comercial")[1].split("_Triagem")[0]).toBe(preview.split("*Resumo comercial")[1].split("_Triagem")[0]);
        await dialog.getByRole("button", { name: "Voltar à revisão" }).click();
        await expect(review).not.toBeChecked();
        expect(errors).toEqual([]);
      });
    }
  }
});
