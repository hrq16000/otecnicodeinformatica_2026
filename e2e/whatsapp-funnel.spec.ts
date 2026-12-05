import { test, expect, type Page } from "@playwright/test";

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

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as Window & { __r7events: unknown[]; __waFunnelIntentReady?: boolean; __waFunnelQueue?: unknown[] };
      w.__r7events = [];
      const describe = (el: Element | null) => el ? [el.tagName, el.id, el.getAttribute("data-cta-location"), el.closest("[data-cta-location]")?.getAttribute("data-cta-location"), el.getAttribute("data-wa-editorial-ready"), String(el.className).slice(0, 120)] : null;
      const record = (event: Event) => {
        const mouse = event as MouseEvent;
        const footer = document.querySelector('button[data-cta-location="footer_primary"]');
        const rect = footer?.getBoundingClientRect();
        const cta = (event.target as Element | null)?.closest?.("[data-cta-location]") ?? null;
        w.__r7events.push({ type: event.type, phase: event.eventPhase, target: describe(event.target instanceof Element ? event.target : null), cta: describe(cta),
          hit: typeof mouse.clientX === "number" ? describe(document.elementFromPoint(mouse.clientX, mouse.clientY)) : null,
          x: mouse.clientX, y: mouse.clientY, scrollY: window.scrollY, footer: rect ? [rect.x, rect.y, rect.width, rect.height] : null, root: document.documentElement.dataset.hydrated, bridge: w.__waFunnelIntentReady, pending: document.body?.hasAttribute("data-f4-funnel-pending"), modal: [...document.querySelectorAll('[role="dialog"],[role="alertdialog"],[data-f4-search] > *')].map(describe),
          queue: w.__waFunnelQueue?.length, canceled: event.defaultPrevented });
      };
      for (const e of ["pointerdown", "pointerup", "mousedown", "mouseup", "click", "wa-funnel:open"]) window.addEventListener(e, record, true);
      window.addEventListener("error", (e) => w.__r7events.push({type:"error", message: String(e.message).slice(0, 180)}));
    });
  });
  test.afterEach(async ({page}, testInfo) => {
    if (testInfo.status === testInfo.expectedStatus) return;
    const evidence = await page.evaluate(() => {
      const w = window as unknown as { __r7events: unknown[]; __waFunnelIntentReady?: boolean; __waFunnelQueue?: unknown[] };
      return { events: w.__r7events, bridge: w.__waFunnelIntentReady, queueLength: w.__waFunnelQueue?.length, pending: document.body.hasAttribute("data-f4-funnel-pending"), modal: Boolean(document.querySelector('[data-triage="1"]')) };
    });
    console.log("R7_CTA_DIAG=" + JSON.stringify(evidence));
  });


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
    const wa = page.locator('a[href*="wa.me/5541997086380"][data-funnel-skip="1"]');
    await expect(wa).toBeVisible();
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
