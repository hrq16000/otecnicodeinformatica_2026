import { test, expect, type Page } from "@playwright/test";

/**
 * Valida que nome/bairro ficam fora da telemetria, enquanto rota e UTMs
 * permanecem atribuíveis. Dados da triagem só seguem na mensagem após revisão
 * explícita e confirmação do visitante.
 */

const HOME = "/";
const UTM_QS = "?utm_source=ci&utm_medium=cpc&utm_campaign=qualification_e2e";
const PRIVATE_QS = "&email=privado%40example.com&telefone=41999999999&bairro=nao-compartilhar&token=segredo";

interface AppError { message?: string; context?: Record<string, unknown> }

async function installSpies(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __gtagCalls: unknown[][];
      __appErrors: AppError[];
      __waOpened: string[];
      dataLayer: unknown[];
      gtag: (...a: unknown[]) => void;
    };
    w.__gtagCalls = [];
    w.__appErrors = [];
    w.__waOpened = [];
    w.dataLayer = [];
    w.gtag = (...args: unknown[]) => {
      w.__gtagCalls.push(args);
      w.dataLayer.push(args);
    };
    // Buffer de observabilidade consumido pelo Sentry quando habilitado.
    window.addEventListener("app:funnel-qualification", (e) => {
      w.__appErrors.push((e as CustomEvent).detail);
    });
    const nativeOpen = window.open.bind(window);
    window.open = ((url?: string | URL, ...rest: unknown[]) => {
      if (url) w.__waOpened.push(String(url));
      return nativeOpen("about:blank", ...(rest as [string?, string?]));
    }) as typeof window.open;
  });
}

async function openFunnel(page: Page) {
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "test" } }));
  });
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible({ timeout: 8000 });
  return dialog;
}

test.describe("Qualificação curta antes do WhatsApp", () => {
  test.beforeEach(async ({ page, context }) => {
    await installSpies(page);
    await context.route("https://wa.me/**", (route) => route.fulfill({ status: 204, body: "" }));
  });

  test("dados pessoais ficam fora da telemetria; rota e UTMs permanecem; mensagem só abre após revisão", async ({ page }) => {
    await page.goto(`${HOME}${UTM_QS}${PRIVATE_QS}`);
    await page.waitForLoadState("networkidle");
    const dialog = await openFunnel(page);

    // Triagem: PC/Notebook → notebook → liga → instalar programa (rota remota)
    await dialog.getByRole("button", { name: /PC \/ Notebook/i }).click();
    await dialog.getByRole("radio", { name: /^Notebook$/i }).click();
    await dialog.getByRole("radio", { name: /Liga e inicia normalmente/i }).click();
    await dialog.getByRole("radio", { name: /Instalar ou configurar programa/i }).click();
    await dialog.getByRole("radio", { name: /Há poucos dias/i }).click();
    await dialog.getByRole("radio", { name: /Próximas 72 horas úteis/i }).click();

    // Etapa de qualificação: os dois campos são obrigatórios.
    const nome = dialog.getByLabel(/Seu nome/i);
    const bairro = dialog.getByLabel(/Bairro e cidade/i);
    await expect(nome).toBeVisible({ timeout: 8000 });
    await expect(bairro).toBeVisible();
    await nome.fill("Cliente Teste");
    await bairro.fill("Batel, Curitiba");

    // Aceita as condições apresentadas.
    const checks = dialog.getByRole("checkbox");
    const total = await checks.count();
    for (let i = 0; i < total; i++) {
      const box = checks.nth(i);
      if (await box.isVisible()) await box.check({ force: true });
    }

    await expect(dialog.getByText("Triagem completa")).toBeVisible();
    const previewToggle = dialog.getByRole("button", { name: /Prévia da mensagem do WhatsApp/i });
    await previewToggle.click();
    await expect(dialog.locator("pre")).toContainText("Cliente Teste");
    await expect(dialog.locator("pre")).toContainText("Batel, Curitiba");
    const openedBeforeConfirmation = await page.evaluate(() => (window as unknown as { __waOpened: string[] }).__waOpened);
    expect(openedBeforeConfirmation).toHaveLength(0);
    await dialog.getByRole("button", { name: /Agendar agora/i }).click();

    // 1) Analytics recebeu apenas rota, atribuição e indicadores sem PII
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const calls = (window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls;
          return calls.some((c) => c[1] === "wa_funnel_qualification");
        }),
      )
      .toBe(true);

    const qual = await page.evaluate(() => {
      const calls = (window as unknown as { __gtagCalls: unknown[][] }).__gtagCalls;
      const hit = calls.find((c) => c[1] === "wa_funnel_qualification");
      return (hit?.[2] ?? null) as Record<string, unknown> | null;
    });
    expect(qual, "evento wa_funnel_qualification ausente").toBeTruthy();
    expect(qual!.has_nome).toBe(true);
    expect(qual!.has_bairro).toBe(true);
    expect(qual!.page_path).toBe("/");
    expect(qual!.utm_source).toBe("ci");
    expect(qual!.utm_medium).toBe("cpc");
    expect(qual!.utm_campaign).toBe("qualification_e2e");
    expect(String(qual!.urgencia)).not.toBe("unknown");
    expect(String(qual!.sintoma ?? "")).not.toHaveLength(0);
    for (const key of ["nome", "bairro", "triage_id", "origin_url"]) expect(qual![key]).toBeUndefined();
    expect(JSON.stringify(qual)).not.toMatch(/Cliente Teste|Batel|privado@example.com|41999999999|segredo/);

    // 2) Buffer de observabilidade (Sentry) recebeu o mesmo contexto
    const obs = await page.evaluate(() => ({
      events: (window as unknown as { __appErrors: AppError[] }).__appErrors,
      buffer:
        (window as unknown as { __APP_ERRORS__?: Array<Record<string, unknown>> })
          .__APP_ERRORS__ ?? [],
    }));
    expect(obs.events.length, "evento app:funnel-qualification não disparou").toBeGreaterThan(0);
    const buffered = obs.buffer.find((e) => e.kind === "funnel_qualification");
    expect(buffered, "qualificação não chegou ao buffer de observabilidade").toBeTruthy();
    expect(buffered!.has_nome).toBe(true);
    expect(buffered!.has_bairro).toBe(true);
    for (const key of ["nome", "bairro", "triage_id", "origin_url"]) expect(buffered![key]).toBeUndefined();
    expect(JSON.stringify(obs.events)).not.toMatch(/Cliente Teste|Batel|privado@example.com|41999999999|segredo/);
    expect(JSON.stringify(obs.buffer)).not.toMatch(/Cliente Teste|Batel|privado@example.com|41999999999|segredo/);

    // 3) A abertura do WhatsApp carrega cat / sym / cidade-bairro e a URL de origem
    const opened = await page.evaluate(
      () => (window as unknown as { __waOpened: string[] }).__waOpened,
    );
    expect(opened.length, "WhatsApp não foi aberto").toBeGreaterThan(0);
    const waUrl = new URL(opened[0]);
    expect(waUrl.hostname).toBe("wa.me");
    const text = waUrl.searchParams.get("text") ?? "";
    expect(text).toContain("cat=");
    expect(text).toContain("sym=");
    expect(text.toLowerCase()).toContain("batel");
    expect(text).toContain("Cliente Teste");
    expect(text).toContain("Página de origem:");
    expect(text).toContain("utm_campaign=qualification_e2e");
    const originLine = text.split("\n").find((line) => line.includes("Página de origem:")) ?? "";
    expect(originLine).not.toMatch(/(?:email|telefone|bairro|nome|token)=/i);
    expect(waUrl.searchParams.has("email")).toBe(false);
    expect(waUrl.searchParams.has("telefone")).toBe(false);
    expect(waUrl.searchParams.has("bairro")).toBe(false);
    expect(waUrl.searchParams.has("token")).toBe(false);
  });

  test("qualificação incompleta bloqueia a abertura do WhatsApp", async ({ page }) => {
    await page.goto(HOME);
    await page.waitForLoadState("networkidle");
    const dialog = await openFunnel(page);

    await dialog.getByRole("button", { name: /PC \/ Notebook/i }).click();
    await dialog.getByRole("radio", { name: /^Notebook$/i }).click();
    await dialog.getByRole("radio", { name: /Liga e inicia normalmente/i }).click();
    await dialog.getByRole("radio", { name: /Instalar ou configurar programa/i }).click();
    await dialog.getByRole("radio", { name: /Há poucos dias/i }).click();
    await dialog.getByRole("radio", { name: /Próximas 72 horas úteis/i }).click();

    await dialog.getByRole("button", { name: /Agendar agora|Abrir WhatsApp|Enviar/i }).first().click();

    const opened = await page.evaluate(
      () => (window as unknown as { __waOpened: string[] }).__waOpened,
    );
    expect(opened.length, "WhatsApp abriu sem qualificação").toBe(0);
  });
});
