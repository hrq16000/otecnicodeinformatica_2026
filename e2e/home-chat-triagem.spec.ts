import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { GUIDANCE } from "../src/lib/diagnosticoCatalogo.js";
import { commercialConfig } from "../config/commercial-policy.mjs";

const symptom = "Notebook lento ao abrir programas QA-TRANSCRIPT-527";
const marker = "QA-TRANSCRIPT-527";
const query = "?utm_source=qa&utm_campaign=home-chat-triagem";
const result = {
  serviceName: "Computador lento",
  urgency: "Média",
  cause: GUIDANCE["computador-lento"].cause,
  aiResponse: GUIDANCE["computador-lento"].aiResponse,
};
const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

// Fronteira HTTP real da API, substituindo apenas a resposta do serviço
// de IA. O gateway nunca recebe tráfego; o restante do app é o build real.
async function isolate(
  context: BrowserContext,
  page: Page,
  baseURL: string,
  failure?: number,
) {
  const origin = new URL(baseURL).origin;
  const seen = { requests: 0, whatsapp: 0, leaks: 0, writes: 0 };
  page.on("console", (message) => {
    if (message.text().includes(marker)) seen.leaks++;
  });
  await page.addInitScript(() => {
    const w = window as Window & { __qaEvents?: unknown[] };
    w.__qaEvents = [];
    window.gtag = (...args: unknown[]) => {
      w.__qaEvents?.push(args);
    };
  });
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const payload = request.postData() ?? "";
    if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com")
      seen.whatsapp++;
    if (url.href.includes(marker)) seen.leaks++;
    if (
      url.origin === origin &&
      url.pathname === "/api/diagnostico" &&
      request.method() === "POST" &&
      payload.includes(marker)
    ) {
      seen.requests++;
      expect(JSON.parse(payload)).toEqual({ symptom: expect.any(String) });
      await route.fulfill({
        status: failure ?? 200,
        contentType: "application/json",
        body: JSON.stringify(failure ? { error: "fixture" } : result),
      });
      return;
    }
    if (payload.includes(marker)) seen.leaks++;
    if (!["GET", "HEAD"].includes(request.method())) {
      // Bloqueia todo POST/PUT/PATCH/DELETE fora da fixture de IA.
      seen.writes++;
      await route.abort();
      return;
    }
    if (url.origin !== origin) {
      await route.abort();
      return;
    }
    await route.continue();
  });
  return seen;
}

async function openHome(page: Page) {
  await page.goto("/" + query);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  const reject = page.getByRole("button", { name: /^Recusar$/i });
  if (await reject.isVisible().catch(() => false)) await reject.click();
  return page.getByRole("region", {
    name: "Conte o que o computador está fazendo",
  });
}

async function send(page: Page, text = symptom) {
  const section = await openHome(page);
  const description = section.getByRole("textbox", {
    name: "Descreva o problema",
  });
  await description.fill(text);
  const submit = section.getByRole("button", { name: "Indicar serviço" });
  await submit.focus();
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  return section;
}

for (const viewport of viewports) {
  test.describe(`home-chat-triagem — ${viewport.width}px`, () => {
    test.use({ viewport, reducedMotion: "reduce", serviceWorkers: "block" });

    test("resposta mockada → funil confirmado → revisão, sem WhatsApp real", async ({
      context,
      page,
      baseURL,
    }) => {
      const seen = await isolate(context, page, baseURL!);
      const section = await send(page);
      await expect(section.getByText("Diagnóstico preliminar")).toBeVisible();
      await expect(section.getByRole("log")).toHaveAttribute(
        "aria-live",
        "polite",
      );
      await expect(
        section.getByText("Computador lento", { exact: true }),
      ).toBeVisible();
      const lead = await page.evaluate(() => JSON.parse(sessionStorage.getItem("triage_lead") ?? "null"));
      expect(lead?.servicoId).toBe("computador-lento");
      expect(JSON.stringify(lead)).not.toContain(marker);
      const axe = await new AxeBuilder({ page })
        .include("section[aria-labelledby='diag-ia-titulo']")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        axe.violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => v.id),
      ).toEqual([]);

      await section
        .getByLabel("Confirme o equipamento (opcional)")
        .selectOption("notebook");
      const cta = section.getByRole("button", {
        name: "Continuar com este diagnóstico",
      });
      await cta.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await dialog
        .getByRole("radio", { name: /Para mim ou minha residência/i })
        .click();
      await expect(
        dialog.getByRole("radio", { name: /^Notebook$/i }),
      ).toHaveAttribute("aria-checked", "true");
      await expect(
        dialog.getByRole("radio", { name: /Remover vírus ou lentidão/i }),
      ).toHaveAttribute("aria-checked", "true");
      await dialog
        .getByRole("radio", { name: /Liga e inicia normalmente/i })
        .click();
      await dialog.getByLabel(/Seu nome/i).fill("Cliente QA");
      await dialog.locator("#bairro").fill("Batel");
      await dialog
        .getByRole("button", { name: "Continuar", exact: true })
        .click();
      await expect(dialog.getByText(/Qual a urgência/i)).toBeVisible();
      await dialog.getByRole("radio", { name: "Há poucos dias" }).click();
      await dialog
        .getByRole("radio", { name: /Próximas 72 horas úteis/i })
        .click();
      await expect(dialog).toContainText(
        commercialConfig.presentialVisit.startingPriceLabel,
      );
      await expect(dialog).toContainText(/Visita técnica/i);
      await dialog
        .getByRole("button", { name: "Continuar", exact: true })
        .click();
      const checks = dialog.getByRole("checkbox");
      await expect(checks.first()).toBeVisible();
      for (const checkbox of await checks.all()) await checkbox.check();
      await dialog
        .getByRole("button", { name: "Continuar", exact: true })
        .click();
      await expect(dialog.getByText("Triagem completa")).toBeVisible();
      await expect(
        dialog.getByText(/tentamos registrar os dados da solicitação/i),
      ).toBeVisible();
      const preview = dialog.getByRole("button", {
        name: /Prévia da mensagem do WhatsApp/i,
      });
      if ((await preview.getAttribute("aria-expanded")) !== "true")
        await preview.click();
      await expect(dialog).toContainText(
        commercialConfig.presentialVisit.startingPriceLabel,
      );
      await expect(dialog).toContainText(/Visita técnica/i);
      await expect(dialog).toContainText(
        commercialConfig.presentialVisit.startingTimeLabel,
      );
      await expect(dialog).toContainText(
        commercialConfig.presentialVisit.priceLabel,
      );
      await expect(dialog).toContainText(
        commercialConfig.presentialVisit.timeLabel,
      );
      await expect(dialog.getByRole("textbox", { name: "Observação adicional" })).toHaveValue(/Sugestão preliminar: Computador lento/);
      await expect(dialog).toContainText("*Diagnóstico IA:* Computador lento");
      await expect(dialog).toContainText("#" + lead.timestamp);
      await expect(dialog).not.toContainText(marker);
      await expect(
        dialog.getByRole("button", { name: "Confirmar e abrir WhatsApp" }),
      ).toBeDisabled();
      expect(new URL(page.url()).search).toBe(query);
      const bounds = await dialog.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width + 1);
      page.once("dialog", (prompt) => prompt.accept());
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(cta).toBeFocused();
      await expect(
        section.getByRole("textbox", { name: "Descreva o problema" }),
      ).toHaveValue(symptom);
      const privateData = await page.evaluate(() =>
        JSON.stringify({
          session: Object.entries(sessionStorage),
          local: Object.entries(localStorage),
          analytics: (window as Window & { __qaEvents?: unknown[] }).__qaEvents,
          dataLayer: (window as Window & { dataLayer?: unknown[] }).dataLayer,
        }),
      );
      expect(privateData).not.toContain(marker);
      expect(seen.requests).toBe(1);
      expect(seen.leaks).toBe(0);
      expect(seen.whatsapp).toBe(0);
      // Ações opcionais de telemetria são bloqueadas no interceptor; nenhuma
      // escrita ou envio sai do navegador, inclusive se código legado tentar.
    });

    for (const failure of [429, 503]) {
      test(`fallback local controlado: HTTP ${failure}`, async ({
        context,
        page,
        baseURL,
      }) => {
        const seen = await isolate(context, page, baseURL!, failure);
        const section = await send(page);
        await expect(section.getByText(/Análise local, sem IA/)).toBeVisible();
        if (failure === 429)
          await expect(section.getByRole("alert")).toHaveText(
            "Muitas consultas agora. Tente novamente em instantes.",
          );
        await expect(
          section.getByRole("textbox", { name: "Descreva o problema" }),
        ).toHaveValue(symptom);
        await expect(
          section.getByRole("button", {
            name: "Continuar com este diagnóstico",
          }),
        ).toBeEnabled();
        expect(seen.requests).toBe(1);
        expect(seen.leaks).toBe(0);
        expect(seen.whatsapp).toBe(0);
      });
    }

    test("sem chave e sintoma ambíguo oferece triagem manual", async ({
      context,
      page,
      baseURL,
    }) => {
      const seen = await isolate(context, page, baseURL!, 503);
      const text = "Uma situação estranha QA-TRANSCRIPT-527";
      const section = await send(page, text);
      await expect(section.getByRole("alert")).toHaveText(
        "Serviço de IA não configurado.",
      );
      await expect(
        section.getByRole("textbox", { name: "Descreva o problema" }),
      ).toHaveValue(text);
      await expect(
        section.getByRole("button", { name: "Continuar com a triagem manual" }),
      ).toBeEnabled();
      expect(seen.requests).toBe(1);
      expect(seen.leaks).toBe(0);
      expect(seen.whatsapp).toBe(0);
    });

    test("pré-hidratação mantém o textarea SSR e não dispara análise", async ({
      context,
      page,
      baseURL,
    }) => {
      const seen = await isolate(context, page, baseURL!);
      let release!: () => void;
      const hold = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route("**/assets/*.js", async (route) => {
        await hold;
        await route.continue();
      });
      try {
        await page.goto("/" + query, { waitUntil: "commit" });
        const textarea = page
          .getByRole("region", {
            name: "Conte o que o computador está fazendo",
          })
          .getByRole("textbox", { name: "Descreva o problema" });
        await expect(textarea).toBeVisible();
        expect(
          await page.locator("html").getAttribute("data-hydrated"),
        ).not.toBe("1");
        expect(seen.requests).toBe(0);
      } finally {
        release();
      }
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      await expect(
        page
          .getByRole("region", {
            name: "Conte o que o computador está fazendo",
          })
          .getByRole("textbox", { name: "Descreva o problema" }),
      ).toBeVisible();
      expect(seen.requests).toBe(0);
      expect(seen.whatsapp).toBe(0);
    });

    test.describe("SSR sem JavaScript", () => {
      test.use({ javaScriptEnabled: false });
      test("textarea e alternativa guiada continuam visíveis, sem enviar texto por URL", async ({
        context,
        page,
        baseURL,
      }) => {
        const seen = await isolate(context, page, baseURL!);
        const response = await page.goto("/" + query);
        expect(response?.status()).toBe(200);
        const section = page.getByRole("region", {
          name: "Conte o que o computador está fazendo",
        });
        const description = section.getByRole("textbox", {
          name: "Descreva o problema",
        });
        await expect(description).toBeVisible();
        await description.fill(symptom);
        await expect(
          section.getByRole("button", { name: "Indicar serviço" }),
        ).toBeDisabled();
        await expect(
          section.getByRole("link", { name: "Veja a triagem guiada" }),
        ).toHaveAttribute("href", "/diagnostico-60s");
        expect(seen.requests).toBe(0);
        expect(seen.whatsapp).toBe(0);
        expect(new URL(page.url()).search).toBe(query);
      });
    });
  });
}
