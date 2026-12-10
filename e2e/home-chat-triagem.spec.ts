import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";

const qa = "/?utm_source=qa-fila-zero&utm_medium=test&utm_campaign=home-r15";
const privateMarker = "qa-r15-private@example.invalid";
const complete = "Meu notebook liga normalmente. Preciso instalar um programa há poucos dias. É para mim em casa. Estou em Curitiba, PR. Preciso esta semana.";
const partial = "Meu notebook liga normalmente. Preciso instalar um programa. Estou em Curitiba, PR. Preciso esta semana. " + privateMarker;
const funnelSelector = '[role="dialog"][data-triage="1"]';

type QAWindow = Window & {
  __qaWhatsApp: string[];
  __qaGPS: number;
  __waFunnelEvents?: { name: string; payload: unknown }[];
  dataLayer?: unknown[];
};

// Resolve the exact compiled handler, not a broad /_serverFn/ exemption or a
// stale build hash. HeroTriagem requests native, coarse edge locality once
// after hydration; it is not the historical diagnosis RPC.
function localityRpcPath() {
  const dir = "dist/server";
  const resolver = readdirSync(dir).filter(name => name.includes("tanstack-start-server-fn-resolver") && name.endsWith(".mjs"));
  expect(resolver, "compiled SSR server-function manifest").toHaveLength(1);
  const source = readFileSync(join(dir, resolver[0]), "utf8");
  const ids = [...source.matchAll(/"([a-f0-9]{64})":\s*\{\s*functionName:\s*"suggestHomeLocality_createServerFn_handler"/g)];
  expect(ids, "unique coarse-locality handler").toHaveLength(1);
  return "/_serverFn/" + ids[0][1];
}

// Block every external origin and all writes, including the known optional
// locality request. Count it separately only if same-origin, bodyless POST.
// Any other server function, including remote diagnosis, remains a failure.
async function isolate(context: BrowserContext, page: Page, baseURL: string) {
  const origin = new URL(baseURL).origin;
  const localityPath = localityRpcPath();
  const seen = { locality: 0, unexpectedRpc: [] as string[], whatsapp: 0, private: 0 };
  page.on("console", (message) => {
    if (message.text().includes(privateMarker)) seen.private++;
  });
  await page.addInitScript(() => {
    const w = window as QAWindow;
    w.__qaWhatsApp = [];
    w.__qaGPS = 0;
    window.open = ((url?: string | URL) => {
      w.__qaWhatsApp.push(String(url));
      return null; // popup blocked path; never actually navigate
    }) as typeof window.open;
    if (navigator.geolocation) {
      Object.defineProperty(navigator.geolocation, "getCurrentPosition", {
        value: () => { w.__qaGPS++; }, configurable: true,
      });
      Object.defineProperty(navigator.geolocation, "watchPosition", {
        value: () => { w.__qaGPS++; return -1; }, configurable: true,
      });
    }
  });
  await context.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") seen.whatsapp++;
    if (url.pathname.startsWith("/_serverFn/")) {
      if (url.origin === origin && url.pathname === localityPath &&
          !url.search && request.method() === "POST" && !request.postData()) {
        seen.locality++;
      } else {
        seen.unexpectedRpc.push(request.method() + " " + url.pathname);
      }
    }
    if (url.href.includes(privateMarker) || (request.postData() ?? "").includes(privateMarker)) seen.private++;
    if (url.origin !== origin || !["GET", "HEAD"].includes(request.method()) || url.pathname.startsWith("/_serverFn/")) {
      await route.abort();
      return;
    }
    await route.continue();
  });
  return seen;
}

async function openHome(page: Page) {
  expect((await page.goto(qa, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  const reject = page.getByRole("button", { name: /^Recusar$/i });
  if (await reject.isVisible().catch(() => false)) await reject.click();
  return page.getByRole("textbox", { name: "O que está acontecendo?" });
}

async function start(page: Page, relato: string) {
  const input = await openHome(page);
  await input.fill(relato);
  const analyze = page.getByRole("button", { name: "Analisar" });
  await analyze.focus();
  await page.keyboard.press("Enter");
  return { input, analyze };
}

async function privacy(page: Page, seen: Awaited<ReturnType<typeof isolate>>, expectLocality = true) {
  const observed = await page.evaluate(() => {
    const w = window as QAWindow;
    return {
      gps: w.__qaGPS,
      state: JSON.stringify({ session: Object.entries(sessionStorage), local: Object.entries(localStorage), events: w.__waFunnelEvents, dataLayer: w.dataLayer }),
    };
  });
  expect(observed.gps).toBe(0);
  expect(observed.state).not.toContain(privateMarker);
  expect(page.url()).not.toContain(privateMarker);
  expect(seen.unexpectedRpc).toEqual([]);
  expect(seen.whatsapp).toBe(0);
  expect(seen.private).toBe(0);
  if (expectLocality) expect(seen.locality).toBe(1);
  else expect(seen.locality).toBeLessThanOrEqual(1);
}

async function finish(page: Page, seen: Awaited<ReturnType<typeof isolate>>) {
  const funnel = page.locator(funnelSelector);
  await expect(funnel).toBeVisible();
  await expect(funnel).toHaveCount(1);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() =>
    document.activeElement?.closest('[data-triage="1"]') !== null,
  )).toBe(true);
  await expect(funnel.getByPlaceholder("Como podemos te chamar?")).toBeVisible();
  await expect(funnel.getByText(/Qual o equipamento/i)).toHaveCount(0);
  await funnel.getByPlaceholder("Como podemos te chamar?").fill("Cliente QA");
  await funnel.getByRole("button", { name: "Continuar" }).click();
  // #527 originally skipped an already-complete technical diagnosis straight to
  // terms. R6–R10 intentionally require a new modality acknowledgement.
  // Verify the actual rendered state before advancing, not a simulated state.
  const progress = funnel.getByRole("progressbar");
  const modality = funnel.getByRole("region", { name: "Referência do atendimento" });
  await expect(progress).toHaveAttribute("aria-valuenow", "5");
  await expect(modality).toBeVisible();
  await expect(modality.getByText("Atendimento remoto", { exact: true })).toBeVisible();
  await expect(modality.getByText("Orçamento sujeito à avaliação", { exact: true })).toBeVisible();
  await expect(modality.getByText("A definir", { exact: true })).toBeVisible();
  await expect(funnel.getByText(/ciência e aceite/i)).toHaveCount(0);
  await expect(funnel.getByRole("button", { name: "Agendar agora" })).toHaveCount(0);
  expect(await page.evaluate(() => (window as QAWindow).__qaWhatsApp)).toEqual([]);
  const preference = funnel.getByRole("combobox", { name: /Modalidade pretendida para avaliação/ });
  await expect(preference).toHaveValue("unknown");
  expect(await preference.locator("option").evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(["unknown", "remoto"]);
  // This fixture names one notebook. Scope, duration, risk, internet and
  // appointment are NOT confirmed by the report. Leave those unknown.
  await funnel.locator('[data-budget-fact="quantity"]').fill("1");
  await preference.selectOption("remoto");
  await expect(preference).toHaveValue("remoto");
  await expect(funnel.locator('[data-budget-fact="quantity"]')).toHaveValue("1");
  await expect(modality.getByText("Orçamento sujeito à avaliação", { exact: true })).toBeVisible();
  await expect(modality.getByText("A definir", { exact: true })).toBeVisible();
  await test.info().attach("r11-modality-before-ack", { contentType: "application/json", body: JSON.stringify({
    step: await progress.getAttribute("aria-valuenow"),
    indication: "Atendimento remoto", quantity: await funnel.locator('[data-budget-fact="quantity"]').inputValue(),
    preference: await preference.inputValue(), quote: await modality.innerText(), termsVisible: false,
    reviewVisible: false, acknowledgement: "not yet given",
  }) });
  const next = funnel.getByRole("button", { name: "Continuar" });
  await expect(next).toBeEnabled();
  await expect(next).not.toHaveAttribute("aria-disabled", "true");
  await next.click();
  await expect(progress).toHaveAttribute("aria-valuenow", "6");
  await expect(funnel.getByText(/ciência e aceite/i).first()).toBeVisible();
  await expect(next).toHaveAttribute("aria-disabled", "true");
  expect(await page.evaluate(() => (window as QAWindow).__qaWhatsApp)).toEqual([]);
  await test.info().attach("r11-modality-after-ack", { contentType: "application/json", body: JSON.stringify({
    step: await progress.getAttribute("aria-valuenow"),
    acknowledgement: "explicit continue from modality", termsVisible: true,
    reviewVisible: false, canAdvance: await next.getAttribute("aria-disabled"),
  }) });
  await expect(funnel.getByRole("button", { name: "Agendar agora" })).toHaveCount(0);
  for (const checkbox of await funnel.getByRole("checkbox").all()) await checkbox.click();
  await funnel.getByRole("button", { name: "Continuar" }).click();
  await expect(funnel.getByText(/Triagem completa/i)).toBeVisible();
  await expect(progress).toHaveAttribute("aria-valuenow", "7");
  const preview = funnel.getByRole("button", { name: /Prévia da mensagem do WhatsApp/i });
  if (await preview.getAttribute("aria-expanded") !== "true") await preview.click();
  const messagePreview = funnel.locator("pre");
  await expect(messagePreview).toContainText("Cliente QA");
  await expect(messagePreview).toContainText(/Curitiba/i);
  await expect(messagePreview).toContainText(/programa/i);
  await expect(messagePreview).toContainText("Orçamento sujeito à avaliação");
  await expect(messagePreview).toContainText(/remoto/i);
  await expect(messagePreview).toContainText("Quantidade informada: 1");
  await expect(messagePreview).not.toContainText(privateMarker);
  expect(await page.evaluate(() => (window as QAWindow).__qaWhatsApp)).toEqual([]);
  const bounds = await funnel.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(-1);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
  // The only approved handoff is captured in memory after explicit review.
  await funnel.getByRole("button", { name: "Agendar agora" }).click();
  await expect(funnel.getByRole("checkbox", { name: /Conferi os dados/ })).toBeFocused();
  expect(await page.evaluate(() => (window as QAWindow).__qaWhatsApp)).toEqual([]);
  await funnel.getByRole("checkbox", { name: /Conferi os dados/ }).press("Space");
  const notes = funnel.getByRole("textbox", { name: "Observação adicional" });
  const original = await notes.inputValue();
  // An explicit standalone acknowledgement is a non-material edit. An
  // arbitrary inline suffix is NOT equivalent under the R16 material contract.
  // Actual technical additions are covered by the material TV integration
  // and the classifier regression; do not assume the review remains mounted.
  await notes.fill(original + "\nRevisado.");
  await expect(progress).toHaveAttribute("aria-valuenow", "7");
  await expect(funnel.getByRole("checkbox", { name: /Conferi os dados/ })).not.toBeChecked();
  await expect(messagePreview).toContainText("Quantidade informada: 1");
  await expect(messagePreview).toContainText("Revisado.");
  expect(await page.evaluate(() => (window as QAWindow).__qaWhatsApp)).toEqual([]);
  await notes.fill(original);
  await expect(progress).toHaveAttribute("aria-valuenow", "7");
  await expect(funnel.getByRole("checkbox", { name: /Conferi os dados/ })).not.toBeChecked();
  await expect(messagePreview).toContainText("Quantidade informada: 1");
  await funnel.getByRole("checkbox", { name: /Conferi os dados/ }).check();
  const reviewedText = await messagePreview.textContent();
  await funnel.getByRole("button", { name: "Agendar agora" }).click();
  await expect.poll(() => page.evaluate(() => (window as QAWindow).__qaWhatsApp.length)).toBe(1);
  const result = await page.evaluate(() => {
    const w = window as QAWindow;
    return { urls: w.__qaWhatsApp, events: (w.__waFunnelEvents ?? []).map(e => e.name) };
  });
  const url = new URL(result.urls[0]);
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe("/5541997452053");
  expect(url.searchParams.get("utm_source")).toBe("qa-fila-zero");
  expect(url.searchParams.get("utm_medium")).toBe("test");
  expect(url.searchParams.get("utm_campaign")).toBe("home-r15");
  const message = url.searchParams.get("text") ?? "";
  expect(message).toContain("Cliente QA");
  expect(message).toMatch(/Curitiba/i);
  expect(message).toMatch(/programa/i);
  expect(message).toContain(`*Página de origem:* ${new URL(page.url()).origin}/`);
  expect(message).toContain("Orçamento sujeito à avaliação");
  expect(message.split("*Resumo comercial")[1].split("_Triagem")[0]).toBe(reviewedText!.split("*Resumo comercial")[1].split("_Triagem")[0]);
  expect(message).not.toContain(privateMarker);
  expect(message).toContain("Quantidade informada: 1");
  await expect(funnel.getByText(/Não foi possível confirmar o registro da solicitação/)).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("wa-funnel:last-triage") || "{}").persistence)).toBe("unconfirmed");
  expect(result.events.filter(event => event === "generate_lead")).toHaveLength(0);
  for (const name of ["wa_funnel_open", "triage_start", "wa_funnel_submit"]) {
    expect(result.events.filter(event => event === name), name).toHaveLength(1);
  }
  expect(new URL(page.url()).search).toBe(qa.slice(1));
  await privacy(page, seen);
}

for (const width of [390, 768, 1440]) {
  test.describe(`Home #527 — ${width}px`, () => {
    test.use({ viewport: { width, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" });

    for (const [name, relato] of [
      ["relato completo", complete],
      ["relato informal com erro de digitação", complete.replace("notebook", "notbook").replace("É para mim", "É pra mim")],
    ]) {
      test(`${name} → revisão → WhatsApp oficial`, async ({ page, context, baseURL }) => {
        const seen = await isolate(context, page, baseURL!);
        await start(page, relato);
        await finish(page, seen);
      });
    }

    test("dois turnos naturais, pausa e retomada, dados reaproveitados", async ({ page, context, baseURL }) => {
      const seen = await isolate(context, page, baseURL!);
      const { input, analyze } = await start(page, partial);
      const chat = page.getByRole("dialog", { name: "Triagem técnica", exact: true });
      const log = chat.getByRole("log");
      const answer = chat.getByRole("textbox", { name: "Sua resposta" });
      await expect(log.getByText(/O atendimento é para sua casa ou empresa/)).toHaveCount(1);
      await expect(log).toHaveAttribute("aria-live", "polite");
      await expect(answer).toBeFocused();
      const axe = await new AxeBuilder({ page }).include("dialog.oti-home-chat").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(axe.violations.filter(v => v.impact === "critical" || v.impact === "serious").map(v => v.id)).toEqual([]);
      await answer.fill("em casa!");
      await answer.press("Enter");
      await expect(log.getByText(/Quando começou/)).toHaveCount(1);
      await expect(answer).toBeFocused();
      await answer.fill("Começou ontem");
      await page.keyboard.press("Escape");
      await expect(chat).toBeHidden();
      await expect(input).toHaveValue(partial);
      await analyze.focus();
      await page.keyboard.press("Enter");
      await expect(chat).toBeVisible();
      await expect(answer).toHaveValue("Começou ontem");
      await expect(log.getByText(/O atendimento é para sua casa ou empresa/)).toHaveCount(1);
      await expect(log.getByText(/Quando começou/)).toHaveCount(1);
      await answer.press("Enter");
      await finish(page, seen);
    });

    test("resposta ambígua não inventa equipamento nem perfil", async ({ page, context, baseURL }) => {
      const seen = await isolate(context, page, baseURL!);
      await start(page, "Preciso de ajuda em Curitiba, PR.");
      const chat = page.getByRole("dialog", { name: "Triagem técnica", exact: true });
      const answer = chat.getByRole("textbox", { name: "Sua resposta" });
      const log = chat.getByRole("log");
      await expect(log.getByText(/O atendimento é para sua casa ou empresa/)).toBeVisible();
      await answer.fill("Não sei");
      await answer.press("Enter");
      await expect(log.getByText(/Qual equipamento precisa de atendimento/)).toBeVisible();
      await expect(log.getByText(/O atendimento é para sua casa ou empresa/)).toHaveCount(1);
      await answer.fill("Não sei");
      await answer.press("Enter");
      const funnel = page.locator(funnelSelector);
      await expect(funnel).toBeVisible();
      await expect(funnel.getByRole("radio", { name: /Para mim ou minha residência/i })).toHaveAttribute("aria-checked", "false");
      await expect(funnel.getByRole("button", { name: "Agendar agora" })).toHaveCount(0);
      expect(await page.evaluate(() => (window as QAWindow).__qaWhatsApp)).toEqual([]);
      await privacy(page, seen);
    });

    test("análise local lenta: cancelar e retomar sem handoff atrasado", async ({ page, context, baseURL }) => {
      const seen = await isolate(context, page, baseURL!);
      // Delay only the actual built lazy adapter; never fake its response.
      let release!: () => void;
      let requests = 0;
      const hold = new Promise<void>(resolve => { release = resolve; });
      await page.route(/\/assets\/homeConversationAdapter-[^/]+\.js$/, async route => {
        requests++;
        await hold;
        await route.continue();
      });
      try {
        const { analyze } = await start(page, complete);
        const chat = page.getByRole("dialog", { name: "Triagem técnica", exact: true });
        await expect(chat).toBeVisible();
        await expect.poll(() => requests).toBe(1);
        await expect(chat.getByRole("log").getByText("Analisando…")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(chat).toBeHidden();
        release();
        await expect(page.locator(funnelSelector)).toHaveCount(0);
        await expect(analyze).toBeEnabled();
        await analyze.focus();
        await page.keyboard.press("Enter");
        await finish(page, seen);
        expect(requests).toBe(1);
      } finally {
        release();
      }
    });

    test("pré-hidratação: não analisa nem perde o acesso manual", async ({ page, context, baseURL }) => {
      const seen = await isolate(context, page, baseURL!);
      let release!: () => void;
      const hold = new Promise<void>(resolve => { release = resolve; });
      await page.route("**/assets/*.js", async route => {
        await hold;
        await route.continue();
      });
      try {
        await page.goto(qa, { waitUntil: "commit" });
        await expect(page.getByRole("textbox", { name: "O que está acontecendo?" })).toBeVisible();
        await expect(page.getByRole("button", { name: "Analisar" })).toBeDisabled();
        expect(await page.locator("html").getAttribute("data-hydrated")).not.toBe("1");
        expect(seen).toEqual({ locality: 0, unexpectedRpc: [], whatsapp: 0, private: 0 });
      } finally {
        release();
      }
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      await privacy(page, seen, false);
    });

    test("SSR sem JavaScript: alternativa manual", async ({ browser, baseURL }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width, height: 900 }, serviceWorkers: "block" });
      try {
        const page = await context.newPage();
        const seen = await isolate(context, page, baseURL!);
        expect((await page.goto(qa + "#triagem"))?.status()).toBe(200);
        const legacy = page.locator("#triagem");
        const canonical = page.locator("#diagnostico-ia");
        await expect(legacy).toHaveCount(1);
        await expect(canonical).toHaveCount(1);
        await expect(canonical).toBeInViewport();
        const geometry = await legacy.evaluate((element) => {
          const alias = element.getBoundingClientRect();
          const parent = element.parentElement!.getBoundingClientRect();
          return { offset: Math.abs(alias.top - parent.top), height: alias.height };
        });
        expect(geometry.offset).toBeLessThanOrEqual(1);
        expect(geometry.height).toBe(0);
        await expect(page.getByRole("textbox", { name: "O que está acontecendo?" })).toBeDisabled();
        await expect(page.locator('noscript a[href="/atendimento"]').first()).toBeVisible();
        expect(seen).toEqual({ locality: 0, unexpectedRpc: [], whatsapp: 0, private: 0 });
      } finally {
        await context.close();
      }
    });
  });
}
