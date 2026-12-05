import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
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
    type ShiftSource = { node?: Node | null; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly };
    const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: Array<{ value: number; time: number; sources: unknown[] }> };
    qa.__CLS__ = 0;
    qa.__CLS_SOURCES__ = [];
    const rect = (r: DOMRectReadOnly) => [r.x, r.y, r.width, r.height].map(Math.round);
    new PerformanceObserver((lista) => {
      for (const entrada of lista.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: ShiftSource[];
      })[]) {
        if (!entrada.hadRecentInput) {
          qa.__CLS__ += entrada.value;
          // Diagnóstico local de layout: somente seletores estruturais, geometria
          // e instante; nunca texto, dados do cliente ou eventos externos.
          if (qa.__CLS_SOURCES__.length < 30) {
            qa.__CLS_SOURCES__.push({
              value: entrada.value,
              time: entrada.startTime,
              sources: (entrada.sources ?? []).map(({ node, previousRect, currentRect }) => ({
                element: node instanceof Element
                  ? [node.tagName, node.id, node.getAttribute("class")?.slice(0, 160), node.getAttribute("data-testid")]
                  : null,
                previous: rect(previousRect),
                current: rect(currentRect),
              })),
            });
          }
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

      const { cls, sources } = await page.evaluate(() => {
        const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
        return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
      });
      expect(cls, `CLS em ${rota.path}: ${JSON.stringify(sources)}`).toBeLessThanOrEqual(CLS_MAX);

      // Regiões voláteis por natureza (consentimento, botão flutuante e
      // imagens remotas) são mascaradas: o contrato aqui é layout, não pixel.
      await expect(page).toHaveScreenshot(`reduced-motion-${rota.nome}.png`, {
        clip: { x: 0, y: 0, width: 1280, height: 900 },
        maxDiffPixelRatio: 0.05,
        animations: "disabled",
        mask: [
          page.locator("[data-cookie-banner], [class*='cookie']"),
          page.getByTestId("whatsapp-float"),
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

      const { cls, sources } = await page.evaluate(() => {
        const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
        return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
      });
      console.log(`[visual-cls] ${rota.path} 1280px loading: ${cls}`);
      expect(cls, `CLS na troca esqueleto → conteúdo em ${rota.path}: ${JSON.stringify(sources)}`).toBeLessThanOrEqual(CLS_MAX);
    });
  });
}

/** O bloco editorial abaixo da dobra não deve competir com a imagem do hero. */
for (const width of [390, 768, 1440]) {
  test(`Water cooler reutiliza a foto responsiva da Home a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?utm_source=qa&utm_medium=ci&utm_campaign=water_cooler_image");
    const disclosure = page.locator("summary").filter({ hasText: "Pequenos sinais que mudam o diagnóstico" });
    await expect(disclosure).toBeVisible();
    await disclosure.focus();
    await disclosure.press("Enter");
    const image = page.locator('section[aria-labelledby="water-cooler-home"] img');
    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute("loading", "lazy");
    await expect(image).toHaveAttribute("fetchpriority", "low");
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    const expected = "/fotos/home-2026/diagnostico.webp";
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
    const disclosure = page.locator("summary").filter({ hasText: "Como o trabalho técnico acontece — fotografias licenciadas" });
    await expect(disclosure).toBeVisible();
    await disclosure.focus();
    await disclosure.press("Enter");
    const section = page.getByRole("region", { name: "Como o trabalho técnico acontece", exact: true });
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

    const sizeBefore = await frame.evaluate((el) => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height }));
    const metrics = await image.evaluate((el) => ({
      animation: getComputedStyle(el).animationName,
      supportsScroll: CSS.supports("view-timeline-name: --home-photo-view") &&
        CSS.supports("animation-timeline: --home-photo-view") &&
        CSS.supports("animation-range: entry 0% exit 100%") &&
        CSS.supports("scale: 1.08"),
      finePointer: matchMedia("(hover: hover) and (pointer: fine)").matches,
    }));

    expect(metrics.animation).toBe(metrics.supportsScroll ? "homePhotoDrift" : "none");

    if (metrics.supportsScroll) {
      const scrollToPhase = async (fraction: number) => {
        await frame.evaluate((el, phase) => {
          const top = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: top - window.innerHeight * phase, behavior: "instant" });
        }, fraction);
        await page.evaluate(() => new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }));
        return image.evaluate((el) => getComputedStyle(el).translate);
      };
      const entering = await scrollToPhase(0.8);
      expect(await scrollToPhase(0.15)).not.toBe(entering);
    }

    if (metrics.finePointer) {
      await image.hover();
      await expect.poll(() => image.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    }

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

// Geometria de consentimento: conciliação focal do teste de Motion #586.
const preflight = readFileSync(createRequire(import.meta.url).resolve("tailwindcss/preflight.css"), "utf8");

// Reproduce the initial CSS race from Lighthouse F0 without changing consent,
// opening WhatsApp or performing six full navigations.
test("SSR consent dialog geometry survives late CSS preflight", async ({ page }) => {
  const response = await page.request.get("/bairros/agua-verde");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  const stylesheetHrefs = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    return [...doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((link) => link.getAttribute("href") ?? "");
  }, html);
  const origin = new URL(response.url()).origin;
  const stylesheets = await Promise.all(stylesheetHrefs.filter(href => href && new URL(href, origin).origin === origin).map(async href => {
    const css = await page.request.get(new URL(href, origin).href);
    expect(css.ok()).toBe(true);
    return css.text();
  }));
  expect(stylesheets.length).toBeGreaterThan(0);
  const markup = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    return doc.querySelector('[role="dialog"][aria-label="Aviso de privacidade e cookies"]')?.outerHTML;
  }, html);
  expect(markup).toBeTruthy();
  const rects = () => page.getByRole("dialog").evaluate((banner) =>
    [banner, ...banner.querySelectorAll("p, button")].map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x, y, width, height];
    })
  );
  for (const width of [320, 360, 390, 412, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.setContent("<!doctype html><html><body>" + markup + "</body></html>");
    await expect(page.getByRole("dialog")).toBeVisible();
    const before = await rects();
    await page.addStyleTag({ content: preflight });
    const after = await rects();
    expect(after, `dialog and control geometry at ${width}px`).toEqual(before);
    for (const css of stylesheets) await page.addStyleTag({ content: css });
    expect(await rects(), `dialog geometry with actual SSR CSS at ${width}px`).toEqual(before);
  }
});

// The campaign stylesheet must arrive in the document, not after JS hydration.
// The licensed photo is editorial and reserves its own geometry below the form.
test.describe("Campaign SSR without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const width of [390, 768, 1440]) {
    test(`campaign triage and photo preserve SSR geometry at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const response = await page.goto("/oferta-suporte-curitiba?campanha=notebook&utm_source=qa&utm_medium=ci&utm_campaign=campaign_ssr_geometry");
      expect(response?.status()).toBe(200);
      const quick = page.locator(".oti-quick");
      await expect(quick).toBeVisible();
      await expect(quick).toHaveCSS("background-color", "rgb(12, 38, 48)");
      await expect(quick.locator(".oti-quick__options").first()).toHaveCSS("display", "grid");
      const fieldset = quick.locator("fieldset").first();
      // Native fieldset disables its descendant controls; verify the HTML contract
      // and the actual disabled state of every radio, rather than an ARIA matcher
      // which does not consistently classify a fieldset itself as a control.
      await expect(fieldset).toHaveAttribute("disabled", "");
      const radios = fieldset.locator('input[type="radio"]');
      expect(await radios.count()).toBeGreaterThan(0);
      for (const radio of await radios.all()) await expect(radio).toBeDisabled();
      await expect(quick.getByTestId("campaign-quick-continue")).toBeDisabled();
      const image = page.locator(".oti-campaign-hero aside picture img");
      await expect(image).toHaveCount(1);
      await expect(image).toHaveAttribute("loading", "lazy");
      await expect(image).toHaveAttribute("fetchpriority", "low");
      await expect(image).toHaveAttribute("width", "960");
      await expect(image).toHaveAttribute("height", "720");
      const frame = await image.locator("..").boundingBox();
      expect(frame).not.toBeNull();
      expect(frame!.height).toBeLessThan(frame!.width);
      if (width < 1024) expect(frame!.y).toBeGreaterThan(844);
      await expect(page.locator("figure > figcaption a").first()).toHaveAttribute("href", /^https?:\/\//);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    });
  }
});


/**
 * R3 — real SSR/slow hydration geometry at the three target viewports.
 * Delay the same real page modules as the original gate, without stubbing
 * responses, hiding elements, adjusting CLS_MAX or waiting away shifts.
 */
for (const width of widths) {
  for (const path of ["/blog", "/servicos"]) {
    test(`R3: ${path} preserves initial geometry at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await observarLayoutShift(page);
      await page.route(/\/src\/pages\/|\/assets\/.*\.js|\/rest\/v1\//, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 700));
        await route.continue();
      });
      const response = await page.goto(`${path}?utm_source=qa&utm_medium=ci&utm_campaign=fila_zero_f3_r3`, { waitUntil: "commit" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible({ timeout: 20000 });
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width + 1);
      const { cls, sources } = await page.evaluate(() => {
        const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
        return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
      });
      console.log(`[visual-cls] ${path} ${width}px loading: ${cls}`);
      expect(cls, `CLS ${path} at ${width}px: ${JSON.stringify(sources)}`).toBeLessThanOrEqual(CLS_MAX);
    });
  }
}

test.describe("R3 — editorial and catalogue SSR without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("Blog includes its final masthead geometry in the document CSS", async ({ page }) => {
    await page.goto("/blog?utm_source=qa&utm_medium=ci&utm_campaign=fila_zero_f3_r3");
    await expect(page.locator(".f5-editorial-masthead-inner")).toBeVisible();
    const headingStyle = await page.locator(".f5-editorial-masthead h1").evaluate((el) => {
      const style = getComputedStyle(el);
      return parseFloat(style.lineHeight) / parseFloat(style.fontSize);
    });
    expect(headingStyle).toBeCloseTo(1.13, 2);
    await expect(page.locator(".f5-editorial-masthead svg").last()).toHaveAttribute("height", "60");
  });

  test("Services keeps its optional controls unavailable without JavaScript", async ({ page }) => {
    await page.goto("/servicos?utm_source=qa&utm_medium=ci&utm_campaign=fila_zero_f3_r3");
    const controls = page.locator(".oti-catalog__controls").first();
    await expect(controls).toHaveAttribute("data-catalog-pending", "");
    await expect(controls).toHaveCSS("display", "none");
    await expect(controls.locator("select").first()).toBeHidden();
    await expect(controls.locator("select").first()).toBeDisabled();
    await expect(page.locator("#servicos-faq-busca")).toBeHidden();
    await expect(page.locator("#servicos-faq-busca")).toBeDisabled();
    await expect(page.locator("[data-service-id]").first()).toBeVisible();
  });
});


test("Services reserves identical control geometry during delayed hydration", async ({ page }) => {
  // Hold actual JS responses long enough to inspect the SSR state. Never
  // replace a response or use this measurement to bypass the CLS gate.
  let release!: () => void;
  const pending = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/\/src\/pages\/|\/assets\/.*\.js/, async (route) => {
    await pending;
    await route.continue();
  });
  const controls = page.locator(".oti-catalog__controls").first();
  const size = () => controls.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return [r.width, r.height];
  });
  let before: number[] = [];
  try {
    await page.goto("/servicos?utm_source=qa&utm_medium=ci&utm_campaign=fila_zero_f3_r3", { waitUntil: "commit" });
    await expect(controls).toHaveAttribute("data-catalog-pending", "");
    await expect(controls).toHaveCSS("display", "grid");
    await expect(controls).toBeHidden();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    before = await size();
    expect(before[1]).toBeGreaterThan(0);
  } finally {
    release();
  }
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  await expect(controls).not.toHaveAttribute("data-catalog-pending");
  await expect(controls).toBeVisible();
  await expect(controls.locator("select").first()).toBeEnabled();
  const after = await size();
  expect(after[0]).toBeCloseTo(before[0], 1);
  expect(after[1]).toBeCloseTo(before[1], 1);
});
