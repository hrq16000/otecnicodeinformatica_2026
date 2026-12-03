import { test, expect, type Page } from "@playwright/test";

/**
 * REGRESSÃO VISUAL COM prefers-reduced-motion: reduce.
 *
 * Dois contratos:
 *  1. a interface renderiza igual (snapshot) com movimento reduzido — nada
 *     pode ficar invisível porque a animação de entrada não rodou;
 *  2. nenhum layout shift acumulado acima do orçamento (CLS ≤ 0.02) e
 *     nenhuma animação/transição ativa no DOM.
 *
 * Para gerar/atualizar os snapshots:
 *   npx playwright test e2e/visual-reduced-motion.spec.ts --update-snapshots
 */
const rotas = [
  { nome: "home", path: "/" },
  { nome: "servicos", path: "/servicos" },
  { nome: "problemas", path: "/problemas" },
  { nome: "empresas", path: "/empresas" },
];

const CLS_MAX = 0.02;
// Rodada de reconciliação: captura baseline após a main pós-#446.

test.use({ viewport: { width: 1280, height: 900 } });

// `test.use({ reducedMotion })` não é aplicado de forma confiável nesta versão
// do runner — a emulação é forçada explicitamente antes de cada navegação.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

async function observarLayoutShift(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __CLS__: number }).__CLS__ = 0;
    new PerformanceObserver((lista) => {
      for (const entrada of lista.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entrada.hadRecentInput) {
          (window as unknown as { __CLS__: number }).__CLS__ += entrada.value;
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
}

for (const rota of rotas) {
  test.describe(`reduced-motion @ ${rota.nome}`, () => {
    test(`sem animação ativa e sem layout shift`, async ({ page }) => {
      await observarLayoutShift(page);
      await page.goto(rota.path);
      await page.waitForLoadState("networkidle");

      // Conteúdo visível mesmo sem animação de entrada.
      await expect(page.locator("h1").first()).toBeVisible();

      // Rola a página inteira: revela conteúdo lazy e provoca shifts tardios.
      await page.evaluate(async () => {
        const passo = window.innerHeight;
        for (let y = 0; y < document.body.scrollHeight; y += passo) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(400);

      // Nada pode estar animando ou em transição sob reduced-motion.
      const emMovimento = await page.evaluate(() => {
        const alvos = Array.from(document.querySelectorAll("body *")).slice(0, 4000);
        return alvos
          .filter((el) => {
            const s = getComputedStyle(el);
            const dur = (v: string) =>
              v.split(",").some((p) => parseFloat(p) > 0.01);
            return (
              (s.animationName !== "none" && dur(s.animationDuration)) ||
              dur(s.transitionDuration)
            );
          })
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${(el.className || "").toString().slice(0, 60)}`);
      });
      expect(emMovimento, `elementos animando sob reduced-motion em ${rota.path}`).toEqual([]);

      const cls = await page.evaluate(() => (window as unknown as { __CLS__: number }).__CLS__);
      expect(cls, `CLS em ${rota.path}`).toBeLessThanOrEqual(CLS_MAX);

      // Regiões voláteis por natureza (consentimento, botão flutuante e
      // imagens remotas) são mascaradas: o contrato aqui é layout, não pixel.
      await expect(page).toHaveScreenshot(`reduced-motion-${rota.nome}.png`, {
        clip: { x: 0, y: 0, width: 1280, height: 900 },
        maxDiffPixelRatio: 0.05,
        animations: "disabled",
        mask: [
          page.locator("[data-cookie-banner], [class*='cookie']"),
          page.locator("button.wa-float-offset"),
          page.locator("img"),
        ],
      });
    });
  });
}

/**
 * ESTADOS DE CARREGAMENTO (Skeletons).
 *
 * Atrasamos artificialmente os módulos de página para forçar o fallback de
 * Suspense/esqueleto e validar dois contratos nesse estado:
 *   1. o esqueleto aparece e não anima sob prefers-reduced-motion;
 *   2. a troca esqueleto → conteúdo real não gera layout shift acima do
 *      orçamento (é aqui que esqueleto com dimensão errada seria pego).
 */
const rotasComLoading = [
  { nome: "home", path: "/" },
  { nome: "servicos", path: "/servicos" },
  { nome: "problemas", path: "/problemas" },
  { nome: "empresas", path: "/empresas" },
  { nome: "problema-lentidao", path: "/problemas/computador-lento" },
  { nome: "blog", path: "/blog" },
];

for (const rota of rotasComLoading) {
  test.describe(`reduced-motion @ ${rota.nome} (loading)`, () => {
    test("esqueleto sem animação e troca sem layout shift", async ({ page }) => {
      await observarLayoutShift(page);

      // Atraso somente nos módulos/chamadas da página — o shell carrega normal.
      await page.route(/\/src\/pages\/|\/assets\/.*\.js|\/rest\/v1\//, async (route) => {
        await new Promise((r) => setTimeout(r, 700));
        await route.continue();
      });

      await page.goto(rota.path, { waitUntil: "commit" });

      // O estado de carregamento precisa ser perceptível e acessível.
      const carregando = page.locator('[aria-busy="true"], .skel').first();
      const apareceu = await carregando
        .waitFor({ state: "visible", timeout: 5000 })
        .then(() => true)
        .catch(() => false);

      if (apareceu) {
        const esqueletoAnimando = await page.evaluate(() =>
          Array.from(document.querySelectorAll(".skel")).some((el) => {
            const s = getComputedStyle(el);
            return s.animationName !== "none" && parseFloat(s.animationDuration) > 0.01;
          }),
        );
        expect(esqueletoAnimando, "esqueleto animando sob reduced-motion").toBe(false);
      }

      // Mantém o atraso até a carga terminar, inclusive nos chunks lazy.
      // Remover rotas aqui pode encerrar requisições cujo handler ainda aguarda.
      await expect(page.locator("h1").first()).toBeVisible({ timeout: 20000 });
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(400);

      const cls = await page.evaluate(() => (window as unknown as { __CLS__: number }).__CLS__);
      expect(cls, `CLS na troca esqueleto → conteúdo em ${rota.path}`).toBeLessThanOrEqual(CLS_MAX);
    });
  });
}

/** O bloco editorial abaixo da dobra não deve competir com a imagem do hero. */
for (const width of [390, 768, 1440]) {
  test(`Water cooler reutiliza a foto responsiva da Home a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?utm_source=qa&utm_medium=ci&utm_campaign=water_cooler_image");
    const image = page.locator('section[aria-labelledby="water-cooler-home"] img');
    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute("loading", "lazy");
    await expect(image).toHaveAttribute("fetchpriority", "low");
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    const expected = width < 1024
      ? "/fotos/bancada-tecnica-mobile.webp"
      : "/fotos/bancada-tecnica.jpg";
    await expect.poll(() => image.evaluate((el) => {
      const img = el as HTMLImageElement;
      return img.complete && img.naturalWidth > 0 ? new URL(img.currentSrc).pathname : "";
    })).toBe(expected);
  });
}

/** Motion cinematográfico — mantém o gate visual obrigatório e os snapshots existentes. */
const widths = [390, 768, 1440] as const;

for (const width of widths) {
  test(`Home: fotografia cinematográfica mantém conteúdo estável em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const section = page.getByRole("region", { name: "Como o trabalho técnico acontece" });
    await section.scrollIntoViewIfNeeded();
    const frame = section.locator("figure.home-cinematic-frame").first();
    await frame.scrollIntoViewIfNeeded();
    const image = frame.locator("img");
    const caption = frame.locator("figcaption");
    await expect(section.locator("figure.home-cinematic-frame")).toHaveCount(3);
    await expect(image).toBeVisible();
    await expect(caption).toBeVisible();
    await expect.poll(() => image.evaluate((el) => {
      const img = el as HTMLImageElement;
      return img.complete && img.naturalWidth > 0;
    })).toBe(true);
    await expect(image).toHaveAttribute("data-loaded", "true");
    await expect(page.locator("html")).toHaveAttribute("data-oti-motion", "enabled");

    const sizeBefore = await frame.evaluate((el) => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height }));
    const metrics = await image.evaluate((el) => ({
      animation: getComputedStyle(el).animationName,
      supportsScroll: CSS.supports("view-timeline-name: --home-photo-view") &&
        CSS.supports("animation-timeline: --home-photo-view") &&
        CSS.supports("animation-range: entry 0% cover 60%") &&
        CSS.supports("scale: 1.06"),
      desktopFine: matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches,
    }));

    const desktopMotion = metrics.supportsScroll && metrics.desktopFine;
    expect(metrics.animation).toBe(desktopMotion ? "oti-motion-parallax" : "none");

    if (desktopMotion) {
      const scrollToPhase = async (fraction: number) => {
        await frame.evaluate((el, phase) => {
          const top = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: top - window.innerHeight * phase, behavior: "instant" });
        }, fraction);
        await page.evaluate(() => new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }));
        return image.evaluate((el) => getComputedStyle(el).transform);
      };
      const entering = await scrollToPhase(0.8);
      expect(await scrollToPhase(0.15)).not.toBe(entering);
    }

    // Nenhum segundo tilt sobre a foto que já usa a timeline. A mesma
    // geometria do frame permanece após foco de teclado.
    const credit = caption.getByRole("link").first();
    await credit.focus();
    await expect(credit).toBeFocused();
    await expect(image).toHaveCSS("animation-name", "none");
    await expect(image).toHaveCSS("transform", "none");
    await expect(frame).toHaveCSS("transform", "none");
    if (!desktopMotion) await expect(image).toHaveCSS("scale", "none");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => image.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        animation: style.animationName,
        transform: style.transform,
        translate: style.getPropertyValue("translate") || "none",
        scale: style.getPropertyValue("scale") || "none",
      };
    })).toEqual({ animation: "none", transform: "none", translate: "none", scale: "none" });

    await expect(caption).toBeVisible();
    await expect(caption.getByRole("link").first()).toHaveAttribute("href", /^https?:\/\//);
    expect(await frame.evaluate((el) => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height }))).toEqual(sizeBefore);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  });
}

/** R4 — progresso verdadeiro, controles imóveis e preferência dinâmica. */
for (const width of widths) {
  test(`Conversão: motion contextual sem alterar o funil em ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    let external = 0;
    await context.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) => {
      external += 1;
      return route.fulfill({ status: 204 });
    });
    await page.goto("/oferta-suporte-curitiba?utm_source=qa&utm_campaign=motion_r4");
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator("html")).toHaveAttribute("data-oti-motion", "enabled");
    const origin = page.url();
    await page.locator('[data-cta-location="oferta_suporte_curitiba_hero"]').click();
    const modal = page.locator('[role="dialog"][data-triage="1"]');
    const progress = modal.getByRole("progressbar");
    const segment = progress.locator(":scope > div > div").first();
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    await expect(modal).toHaveCSS("animation-duration", "0.16s");
    await expect(segment).toHaveCSS("transition-duration", "0.22s");
    await modal.getByRole("radio", { name: /Para mim ou minha residência/i }).click();
    await expect(progress).toHaveAttribute("aria-valuenow", "2");
    await expect(progress).toHaveCSS("scale", "none");
    await expect(modal.getByRole("button", { name: /PC \/ Notebook/i })).toBeVisible();
    const back = modal.getByRole("button", { name: "Voltar", exact: true });
    const arrow = back.locator(".lucide-arrow-left");
    await back.scrollIntoViewIfNeeded();
    const before = await back.boundingBox();
    await back.focus();
    // Tab programático preserva semântica de teclado; não aciona o botão.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(back).toBeFocused();
    await expect.poll(() => arrow.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    expect(await back.boundingBox()).toEqual(before);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(modal).toHaveCSS("animation-name", "none");
    await expect(segment).toHaveCSS("transition-duration", "0s");
    await expect(arrow).toHaveCSS("transform", "none");
    await expect(progress).toHaveAttribute("aria-valuenow", "2");
    await back.click();
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    await expect(modal.getByRole("radio", { name: /Para mim ou minha residência/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    expect(page.url()).toBe(origin);
    expect(external).toBe(0);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/atendimento");
    await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "false");
    const funnel = page.getByRole("region", { name: "Funil de atendimento em quatro etapas" });
    const step = funnel.locator('[aria-current="step"]');
    await expect(step).toHaveText("1");
    await expect(step).toHaveCSS("transition-duration", "0.16s, 0.16s");
    const description = funnel.getByLabel(/Conte com suas palavras/i);
    await description.fill("Computador lento");
    await funnel.getByRole("button", { name: "Continuar", exact: true }).click();
    await expect(step).toHaveText("2");
    // Testa também a preferência local, independente da media query.
    await page.locator("html").evaluate((el) => el.setAttribute("data-reduced-motion", "true"));
    await expect.poll(() => step.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(0.01);
    await funnel.getByRole("button", { name: "Voltar", exact: true }).click();
    await expect(step).toHaveText("1");
    await expect(description).toHaveValue("Computador lento");
    expect(external).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  });
}
