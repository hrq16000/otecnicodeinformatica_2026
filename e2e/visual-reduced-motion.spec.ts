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
                  ? [node.tagName, node.id, node.getAttribute("class")?.slice(0, 160), node.getAttribute("data-testid"), node.getAttribute("role"), node.hasAttribute("data-consent-banner-shell")]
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

// SSR streaming may paint a bottom-anchored empty shell before its controls
// arrive. The critical rule hides only that incomplete markup, never the
// completed consent options, without relying on JS or late stylesheets.
test("SSR consent stays stable when streamed controls arrive after first paint", async ({ page }) => {
  const response = await page.request.get("/empresas");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  const parts = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, "text/html");
    const banner = document.querySelector("[data-consent-banner-shell]");
    const style = document.querySelector("[data-consent-banner-critical]");
    if (!banner || !style) throw new Error("SSR consent markup incomplete");
    const shell = banner.cloneNode(false) as HTMLElement;
    return { shell: shell.outerHTML, children: banner.innerHTML, css: style.textContent };
  }, html);
  expect(parts.children).toContain("data-consent-banner-complete");
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.setContent("<!doctype html><html><head><style>" + parts.css + "</style></head><body>" + parts.shell + "</body></html>");
    const shell = page.locator("[data-consent-banner-shell]");
    await expect(shell).toBeHidden();
    await page.evaluate(() => {
      const qa = window as unknown as { __SSR_CONSENT_CLS__: number };
      qa.__SSR_CONSENT_CLS__ = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!entry.hadRecentInput) qa.__SSR_CONSENT_CLS__ += entry.value;
        }
      }).observe({ type: "layout-shift" });
    });
    await page.waitForTimeout(120);
    await shell.evaluate((node, children) => {
      const fragment = new DOMParser().parseFromString(children, "text/html");
      node.replaceChildren(...Array.from(fragment.body.childNodes).map((child) => document.importNode(child, true)));
    }, parts.children);
    await expect(shell).toBeVisible();
    for (const name of ["Recusar", "Só análise", "Aceitar tudo"]) {
      await expect(shell.getByRole("button", { name })).toBeVisible();
    }
    await page.waitForTimeout(400);
    const cls = await page.evaluate(() => (window as unknown as { __SSR_CONSENT_CLS__: number }).__SSR_CONSENT_CLS__);
    console.log(`[consent-stream] ${width}px CLS=${cls}`);
    expect(cls).toBeLessThanOrEqual(CLS_MAX);
  }
});

const campaignPath = "/oferta-suporte-curitiba?campanha=notebook&utm_source=qa&utm_medium=ci&utm_campaign=campaign_ssr_geometry";
const campaignPhoto = "**/fotos/home-2026/hero-*.webp";

function campaignPhotoBarrier(page: Page) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  const requested: string[] = [];
  const ready = page.route(campaignPhoto, async (route) => {
    requested.push(new URL(route.request().url()).pathname);
    await gate;
    await route.continue();
  });
  return { ready, requested, release };
}

async function campaignGeometry(page: Page) {
  const frame = page.locator(".oti-campaign-hero aside picture");
  const rect = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height };
  };
  return {
    frame: await frame.evaluate(rect),
    image: await frame.locator("img").evaluate(rect),
    next: await page.locator("#modalidades").evaluate(rect),
  };
}

async function verifyCampaignPhoto(page: Page, width: number, barrier: ReturnType<typeof campaignPhotoBarrier>) {
  const image = page.locator(".oti-campaign-hero aside picture img");
  const expected = width < 1024 ? [640, 360] : [1280, 720];
  const path = `/fotos/home-2026/hero-${expected[0]}.webp`;
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => barrier.requested).toContain(path);
  expect(await image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(0);
  const before = await campaignGeometry(page);
  expect(Math.abs(before.frame.height - before.frame.width * 9 / 16)).toBeLessThanOrEqual(1);
  barrier.release();
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => [
    el.naturalWidth, el.naturalHeight,
  ])).toEqual(expected);
  expect(await image.evaluate((el: HTMLImageElement) => new URL(el.currentSrc).pathname)).toBe(path);
  await image.evaluate((el: HTMLImageElement) => el.decode());
  const after = await campaignGeometry(page);
  for (const key of ["frame", "image", "next"] as const) {
    for (const dimension of ["x", "y", "width", "height"] as const) {
      expect(Math.abs(after[key][dimension] - before[key][dimension]),
        `photo load changes ${key}.${dimension} at ${width}px`).toBeLessThanOrEqual(0.5);
    }
  }
  console.log(`[campaign-photo] ${width}px ${path} decoded ${expected.join("x")} frame=${JSON.stringify(after.frame)} stable`);
}

// The campaign stylesheet must arrive in the document, not after JS hydration.
// The licensed photo is editorial and reserves its own geometry below the form.
test.describe("Campaign SSR without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const width of [390, 768, 1440]) {
    test(`campaign triage and photo preserve SSR geometry at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const barrier = campaignPhotoBarrier(page);
      await barrier.ready;
      try {
      const response = await page.goto(campaignPath, { waitUntil: "domcontentloaded" });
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
      await expect(image).toHaveAttribute("width", "1280");
      await expect(image).toHaveAttribute("height", "720");
      await expect(image).toHaveAttribute("alt", /notebook moderno/);
      await expect(image.locator("..").locator("source")).toHaveAttribute("width", "640");
      await expect(image.locator("..").locator("source")).toHaveAttribute("height", "360");
      const frame = await image.locator("..").boundingBox();
      expect(frame).not.toBeNull();
      expect(frame!.height).toBeLessThan(frame!.width);
      if (width < 1024) expect(frame!.y).toBeGreaterThan(844);
      await expect(page.locator("figure > figcaption a").first()).toHaveAttribute("href", /^https?:\/\//);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
      await verifyCampaignPhoto(page, width, barrier);
      } finally { barrier.release(); }
    });
  }
});

for (const width of [390, 768, 1440]) {
  test(`R12: campaign photo loads without layout shift at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await observarLayoutShift(page);
    const barrier = campaignPhotoBarrier(page);
    await barrier.ready;
    try {
      await page.goto(campaignPath, { waitUntil: "domcontentloaded" });
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
      await expect(breadcrumb.getByRole("link", { name: "Serviços" })).toBeVisible();
      // No async editorial font may resize the navigation during image decode.
      expect(await breadcrumb.evaluate((nav) => getComputedStyle(nav).fontFamily)).toContain("system-ui");
      const crumbGeometry = await breadcrumb.locator("li").evaluateAll((items) =>
        items.map((item) => { const r = item.getBoundingClientRect(); return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height }; }),
      );
      expect(crumbGeometry.every((geometry) => geometry.height >= 24)).toBe(true);
      await verifyCampaignPhoto(page, width, barrier);
      expect(await breadcrumb.locator("li").evaluateAll((items) =>
        items.map((item) => { const r = item.getBoundingClientRect(); return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height }; }),
      )).toEqual(crumbGeometry);
      // Allow buffered layout-shift entries to be delivered after decode/paint.
      await page.waitForTimeout(400);
      const { cls, sources } = await page.evaluate(() => {
        const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
        return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
      });
      console.log(`[campaign-cls] ${width}px: ${cls}`);
      expect(cls, JSON.stringify(sources)).toBe(0);
    } finally { barrier.release(); }
  });
}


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

/** R6 — regressão recuperada de #522/#521, sem mudar a lógica do funil. */
for (const width of widths) {
  test(`R6: progresso contextual estável e preferências em ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    let external = 0;
    await context.route(/^https:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//, (route) => {
      external += 1;
      return route.fulfill({ status: 204 });
    });
    await page.goto("/oferta-suporte-curitiba?utm_source=qa&utm_medium=e2e&utm_campaign=motion_r6");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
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
    await expect(progress).toHaveCSS("transform", "none");
    await expect(modal.getByText(/Qual o equipamento/i)).toBeVisible();
    const back = modal.getByRole("button", { name: "Voltar", exact: true });
    await expect(back).toBeVisible();
    await back.scrollIntoViewIfNeeded();
    const before = await back.boundingBox();
    await back.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(back).toBeFocused();
    const arrow = back.locator(".lucide-arrow-left");
    await expect.poll(() => arrow.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    expect(await back.boundingBox()).toEqual(before);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(modal).toHaveCSS("animation-name", "none");
    await expect(segment).toHaveCSS("transition-duration", "0s");
    await expect(arrow).toHaveCSS("transform", "none");
    await expect(progress).toHaveAttribute("aria-valuenow", "2");
    await back.click();
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    await expect(modal.getByRole("radio", { name: /Para mim ou minha residência/i })).toHaveAttribute("aria-checked", "true");
    // A saída com respostas exige confirmação do usuário (contrato F2).
    // O Playwright descarta dialogs nativos por padrão; testar a recusa e o aceite reais.
    const refused = page.waitForEvent("dialog");
    const firstEscape = page.keyboard.press("Escape");
    const refusal = await refused;
    expect(refusal.type()).toBe("confirm");
    expect(refusal.message()).toContain("Fechar a triagem?");
    await refusal.dismiss();
    await firstEscape;
    await expect(modal).toBeVisible();

    const accepted = page.waitForEvent("dialog");
    const secondEscape = page.keyboard.press("Escape");
    const confirmation = await accepted;
    expect(confirmation.type()).toBe("confirm");
    expect(confirmation.message()).toContain("Fechar a triagem?");
    await confirmation.accept();
    await secondEscape;
    await expect(modal).toBeHidden();
    expect(page.url()).toBe(origin);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/atendimento?utm_source=qa&utm_medium=e2e&utm_campaign=motion_r6");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "false");
    const funnel = page.getByRole("region", { name: "Funil de atendimento em quatro etapas" });
    const step = funnel.locator('[aria-current="step"]');
    await expect(step).toHaveText("1");
    await expect(step).toHaveCSS("transition-duration", "0.16s, 0.16s");
    await expect(funnel).toHaveAttribute("aria-busy", "false");
    await expect(page.getByTestId("whatsapp-float")).toHaveCount(0);
    await expect(page.getByRole("banner").getByRole("button", { name: "Iniciar atendimento técnico" })).toBeVisible();
    const description = funnel.getByLabel(/Conte com suas palavras/i);
    await expect(description).toBeEnabled();
    await description.pressSequentially("Computador lento");
    await expect(description).toHaveValue("Computador lento");
    const next = funnel.getByRole("button", { name: "Continuar", exact: true });
    await expect(next).toBeEnabled();
    await next.click();
    await expect(step).toHaveText("2");
    await page.locator("html").evaluate((el) => el.setAttribute("data-reduced-motion", "true"));
    await expect.poll(() => step.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(0.01);
    await funnel.getByRole("button", { name: "Voltar", exact: true }).click();
    await expect(step).toHaveText("1");
    await expect(description).toHaveValue("Computador lento");
    expect(external).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

/** #511 — a antiga saída não deve interromper nem competir com o CTA atual.
 * Mantém o fluxo real; os eventos exercitam os gatilhos históricos. */
for (const { width, path, cta } of [
  { width: 390, path: "/", cta: "cta_final" },
  { width: 768, path: "/oferta-suporte-curitiba", cta: "oferta_suporte_curitiba_hero" },
  { width: 1440, path: "/", cta: "cta_final" },
  { width: 1440, path: "/oferta-suporte-curitiba", cta: "oferta_suporte_curitiba_hero" },
]) {
  test(`R6: saída sem interrupção ${path} em ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    let external = 0;
    await context.route(/^https:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//, (route) => {
      external++;
      return route.fulfill({ status: 204 });
    });
    await page.goto(path + "?utm_source=qa&utm_medium=e2e&utm_campaign=exit_r6");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
    const origin = page.url();
    // Prazo mínimo real do gatilho legado (15 s); sem fast-forward nem skip.
    await page.waitForTimeout(16000);
    await page.evaluate(() => {
      document.dispatchEvent(new MouseEvent("mouseleave", { clientY: 0, bubbles: true }));
      document.dispatchEvent(new Event("visibilitychange"));
      window.scrollTo(0, 1500);
    });
    await expect(page.locator('[data-testid="exit-intent-dialog"]')).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, 700));
    await page.waitForTimeout(150);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await expect(page.locator('[data-testid="exit-intent-dialog"]')).toHaveCount(0);
    const entry = page.locator(`[data-cta-location="${cta}"]`);
    await expect(entry).toHaveAttribute("data-wa-funnel", "required");
    await entry.click();
    const modal = page.locator('[role="dialog"][data-triage="1"]');
    await expect(modal).toBeVisible();
    await expect(page.locator('[role="dialog"]')).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(page.locator('[data-testid="exit-intent-dialog"]')).toHaveCount(0);
    expect(page.url()).toBe(origin);
    expect(external).toBe(0);
  });
}

// R16: the responsive preload and picture must agree even without JavaScript.
// A 1x desktop avoids downloading the larger original; 2x retains its detail.
for (const { width, dpr, asset } of [
  { width: 1440, dpr: 1, asset: "hero-768.webp" },
  { width: 1600, dpr: 1, asset: "hero-960.webp" },
  { width: 1440, dpr: 2, asset: "hero-1280.webp" },
]) {
  test(`R16: Home desktop chooses only the matching photograph (${width}px, DPR ${dpr})`, async ({ browser, baseURL }) => {
    const url = new URL("/?utm_source=qa&utm_medium=e2e&utm_campaign=r16_lcp", baseURL);
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: dpr,
      javaScriptEnabled: false,
      reducedMotion: "reduce",
    });
    try {
      await context.route("**/*", async (route) => {
        const request = route.request();
        if (new URL(request.url()).origin !== url.origin || !["GET", "HEAD"].includes(request.method())) {
          return route.abort();
        }
        return route.continue();
      });
      const page = await context.newPage();
      const requested = new Set<string>();
      page.on("request", (request) => {
        const path = new URL(request.url()).pathname;
        if (/^\/fotos\/home-2026\/hero-(?:768|960|1280)\.webp$/.test(path)) requested.add(path);
      });
      const response = await page.goto(url.href, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      const image = page.locator("[data-hero-photo-rotation] > picture > img");
      await expect(image).toBeVisible();
      await expect.poll(() => image.evaluate((element) => {
        const img = element as HTMLImageElement;
        return img.complete && img.naturalWidth > 0 ? new URL(img.currentSrc).pathname : "";
      })).toBe("/fotos/home-2026/" + asset);
      await expect(image).toHaveAttribute("fetchpriority", "high");
      expect([...requested]).toEqual(["/fotos/home-2026/" + asset]);

      const responsive = page.locator('link[rel="preload"][as="image"][media="(min-width: 1024px)"]');
      const source = page.locator('[data-hero-photo-rotation] source[media="(min-width: 1024px)"]');
      await expect(responsive).toHaveCount(1);
      expect(await responsive.getAttribute("imagesrcset")).toBe(await source.getAttribute("srcset"));
      expect(await responsive.getAttribute("imagesizes")).toBe(await source.getAttribute("sizes"));
    } finally {
      await context.close();
    }
  });
}

test("R16: Água Verde retains its hero and JSON-LD before and after hydration on mobile", async ({ page, browser, baseURL }) => {
  const url = new URL("/bairros/agua-verde?utm_source=qa&utm_medium=e2e&utm_campaign=r16_lcp", baseURL);
  const blockExternal = async (context: import("@playwright/test").BrowserContext) => {
    await context.route("**/*", async (route) => {
      const request = route.request();
      if (new URL(request.url()).origin !== url.origin || !["GET", "HEAD"].includes(request.method())) {
        return route.abort();
      }
      return route.continue();
    });
  };
  const selector = "section.commercial-hero > div.container > div.max-w-3xl > p.mt-4";
  const cinematic = 'head link[rel="stylesheet"][href*="cinematic"]';
  const ssr = await browser.newContext({
    viewport: { width: 390, height: 900 },
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  let originalText: string;
  try {
    await blockExternal(ssr);
    const staticPage = await ssr.newPage();
    expect((await staticPage.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
    await expect(staticPage.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(staticPage.getByRole("heading", { level: 1 })).toContainText("Água Verde");
    await expect(staticPage.locator(selector)).toBeVisible();
    originalText = (await staticPage.locator(selector).innerText()).trim();
    expect(originalText.length).toBeGreaterThan(0);
    const schema = await staticPage.locator('script[type="application/ld+json"]').allTextContents();
    expect(schema.join("\n")).toContain('"FAQPage"');
    expect(schema.join("\n")).toContain('"BreadcrumbList"');
    await expect(staticPage.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(staticPage.locator(cinematic)).toHaveCount(0);
  } finally {
    await ssr.close();
  }

  await page.setViewportSize({ width: 390, height: 900 });
  await blockExternal(page.context());
  await observarLayoutShift(page);
  expect((await page.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator(selector)).toHaveText(originalText);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator(cinematic)).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(cinematic)).toHaveCount(0);
  const { cls, sources } = await page.evaluate(() => {
    const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
    return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
  });
  expect(cls, `Água Verde CLS sources: ${JSON.stringify(sources)}`).toBeLessThanOrEqual(CLS_MAX);
  // The route-scoped exclusion must not remove styling used by the Home.
  // Active Home now owns its own simulator CSS; the shared legacy sheet
  // must be absent on Home, yet available on the campaign which still uses it.
  // A correct URL alone can coexist with a failed route error boundary.
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error" && message.text().includes("[app:error-boundary]")) {
      pageErrors.push(message.text());
    }
  });
  await page.getByRole("navigation", { name: "Breadcrumb", exact: true })
    .getByRole("link", { name: "Início", exact: true }).click();
  await expect(page).toHaveURL(new URL("/", url.origin).href);
  await expect(page.locator(cinematic)).toHaveCount(0);
  await expect(page.locator(".oti-simulator")).toHaveCSS("background-color", "rgb(7, 25, 35)");
  await expect(page.locator("[data-home-local-first=active]")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Assistência técnica de informática");
  await expect(page.locator('script[data-schema-key="breadcrumb"]')).toHaveCount(0);
  await expect(page.locator('script[data-schema-key="web-page"]')).toHaveCount(1);
  await expect(page.locator('script[data-schema-key="faq"]')).toHaveCount(1);
  const homeSlots = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes =>
    nodes.map(node => ({ slot: (node as HTMLScriptElement).dataset.schemaKey, json: node.textContent ?? "" })),
  );
  expect(new Set(homeSlots.map(node => node.slot)).size).toBe(homeSlots.length);
  expect(homeSlots.map(node => node.json).join("\n")).not.toContain("/bairros/agua-verde#");
  expect(JSON.parse(homeSlots.find(node => node.slot === "web-page")!.json).url).toMatch(/\/$/);

  // History traversal must not reintroduce a detached node or stale schemas.
  await page.goBack();
  await expect(page).toHaveURL(url.href);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Água Verde");
  await expect(page.locator('script[data-schema-key="breadcrumb"]')).toHaveCount(1);
  await expect.poll(async () =>
    JSON.parse((await page.locator('script[data-schema-key="web-page"]').textContent()) ?? "{}").url,
  ).toMatch(/\/bairros\/agua-verde$/);
  await page.goForward();
  await expect(page).toHaveURL(new URL("/", url.origin).href);
  await expect(page.locator("[data-home-local-first=active]")).toBeVisible();
  await expect(page.locator('script[data-schema-key="breadcrumb"]')).toHaveCount(0);
  await expect(page.locator('script[data-schema-key="web-page"]')).toHaveCount(1);
  await expect(page.locator(cinematic)).toHaveCount(0);
  await expect(page.locator(".oti-simulator")).toHaveCSS("background-color", "rgb(7, 25, 35)");
  expect(pageErrors).toEqual([]);

  // Exercise a route that still depends on the legacy campaign rules.
  expect((await page.goto("/oferta-suporte-curitiba", { waitUntil: "load" }))?.status()).toBe(200);
  await expect(page.locator(cinematic)).toHaveCount(1);
  await expect(page.locator(".oti-campaign-hero")).toBeVisible();
});

// Route-owned content must remain visible without the Fizz reveal runtime.
for (const width of [390, 768, 1440]) {
  test(`R3-F5: local H1, canonical and JSON-LD remain visible without JS at ${width}px`, async ({ browser, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      javaScriptEnabled: false,
      reducedMotion: "reduce",
    });
    try {
      await context.route("**/*", (route) =>
        new URL(route.request().url()).origin === origin &&
        ["GET", "HEAD"].includes(route.request().method())
          ? route.continue()
          : route.abort(),
      );
      for (const [path, heading] of [
        ["/tecnico-informatica-curitiba", /Curitiba/i],
        ["/atendimento-domicilio", /domicílio/i],
        ["/tecnico-informatica-sao-jose-pinhais", /São José dos Pinhais/i],
      ] as const) {
        const page = await context.newPage();
        try {
          const url = new URL(path + "?utm_source=qa&utm_medium=e2e&utm_campaign=r3_f5_ssr", origin);
          expect((await page.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
          const h1 = page.getByRole("heading", { level: 1 });
          await expect(h1).toHaveCount(1);
          await expect(h1).toBeVisible();
          await expect(h1).toContainText(heading);
          expect(await h1.evaluate((el) => el.closest("[hidden]") === null)).toBe(true);
          const canonical = page.locator('link[rel="canonical"]');
          await expect(canonical).toHaveCount(1);
          expect(new URL((await canonical.getAttribute("href"))!).pathname).toBe(path);
          const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
          expect(schemas).toContain('"FAQPage"');
          expect(schemas).toContain('"BreadcrumbList"');
        } finally {
          await page.close();
        }
      }
    } finally {
      await context.close();
    }
  });
}

// A deliberately paused parser may keep FontFaceSet.ready pending until the
// rest of the document is parsed. Wait for the actual faces used by the hero,
// not document-wide font/layout completion, while the barrier is held.
async function waitForPartialHeroFonts(page: Page) {
  const loaded = await page.evaluate(async () => {
    const faces = await Promise.all([
      document.fonts.load('700 32px Outfit', document.querySelector("h1")?.textContent ?? "Informática"),
      document.fonts.load('400 16px Figtree', "Atendimento técnico em Curitiba"),
    ]);
    return faces.map((group) =>
      group.length > 0 && group.every((face) => face.status === "loaded"),
    );
  });
  expect(loaded).toEqual([true, true]);
}

// Reproduce the partial first paint seen in Lighthouse's 0.076 CLS filmstrip:
// the parser has delivered the service H1 but not the rest of the hero. A
// blocking, local synthetic script separates the two HTML segments without
// changing the real service markup, stylesheet or client bundles.
test("R16: redes e Wi-Fi desktop reserves the hero during partial SSR parsing", async ({ page, baseURL }) => {
  const url = new URL("/servicos/redes-e-wifi?utm_source=qa&utm_medium=e2e&utm_campaign=r16_cls", baseURL);
  await page.setViewportSize({ width: 1340, height: 930 });
  await observarLayoutShift(page);
  let release!: () => void;
  let parsingPaused!: () => void;
  const hold = new Promise<void>(resolve => { release = resolve; });
  const paused = new Promise<void>(resolve => { parsingPaused = resolve; });

  await page.route("**/*", route => new URL(route.request().url()).origin === url.origin
    && ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort());
  await page.route("**/__r16-hero-hold.js", async route => {
    parsingPaused();
    await hold;
    // Remove the synthetic script before React hydrates the real tree.
    await route.fulfill({ status: 200, contentType: "application/javascript", body: "document.currentScript?.remove();" });
  });
  await page.route(url.href, async route => {
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain("commercial-hero--redes");
    const h1 = /<h1\b[^>]*>[\s\S]*?<\/h1>/i;
    expect(html.match(h1)?.[0]).toContain("Wi-Fi e redes em Curitiba");
    const headers = response.headers();
    delete headers["content-length"];
    delete headers["content-encoding"];
    delete headers["transfer-encoding"];
    await route.fulfill({ status: 200, headers, body: html.replace(h1, "$&<script src=\"/__r16-hero-hold.js\"></script>") });
  });

  const hero = page.locator("section.commercial-hero--redes > div.container");
  try {
    expect((await page.goto(url.href, { waitUntil: "commit" }))?.status()).toBe(200);
    await paused;
    const heading = hero.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();
    await expect(hero.locator("p.tldr")).toHaveCount(0);
    // The lower edge must already extend beyond the visible viewport, not
    // expose the white area that appeared before the later content arrived.
    await expect.poll(() => hero.evaluate(el => el.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(930);
    await waitForPartialHeroFonts(page);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const before = await heading.boundingBox();
    expect(before).not.toBeNull();

    release();
    await expect(hero.locator("p.tldr")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expect(hero.locator('section[data-entry-surface="commercial"]')).toHaveCount(1);
    const after = await heading.boundingBox();
    expect(after).not.toBeNull();
    expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(1);
    const { cls, sources } = await page.evaluate(() => {
      const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
      return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
    });
    expect(cls, `CLS after partial hero SSR: ${JSON.stringify(sources)}`).toBeLessThanOrEqual(CLS_MAX);
  } finally {
    release();
  }
});

// R20: Lighthouse reported a 0.086 shift on this desktop hero container
// with fonts loaded and no unsized images. Exercise the same parser hold at
// the measured 1350 × 940 viewport, preserving the earlier R16 test.
test("R20: preventiva empresarial desktop reserves the hero during partial SSR parsing", async ({ page, baseURL }) => {
  const url = new URL("/servicos/manutencao-preventiva-empresas?utm_source=qa&utm_medium=e2e&utm_campaign=r20_cls", baseURL);
  await page.setViewportSize({ width: 1350, height: 940 });
  await observarLayoutShift(page);
  let release!: () => void;
  let parsingPaused!: () => void;
  const hold = new Promise<void>(resolve => { release = resolve; });
  const paused = new Promise<void>(resolve => { parsingPaused = resolve; });

  await page.route("**/*", route => new URL(route.request().url()).origin === url.origin
    && ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort());
  await page.route("**/__r20-hero-hold.js", async route => {
    parsingPaused();
    await hold;
    // Remove the synthetic script before React hydrates the real tree.
    await route.fulfill({ status: 200, contentType: "application/javascript", body: "document.currentScript?.remove();" });
  });
  await page.route(url.href, async route => {
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain("commercial-preventiva");
    const h1 = /<h1\b[^>]*>[\s\S]*?<\/h1>/i;
    expect(html.match(h1)?.[0]).toContain("Manutenção preventiva de computadores");
    const headers = response.headers();
    delete headers["content-length"];
    delete headers["content-encoding"];
    delete headers["transfer-encoding"];
    await route.fulfill({ status: 200, headers, body: html.replace(h1, "$&<script src=\"/__r20-hero-hold.js\"></script>") });
  });

  const hero = page.locator("main.commercial-preventiva > section.commercial-hero > div.container");
  try {
    expect((await page.goto(url.href, { waitUntil: "commit" }))?.status()).toBe(200);
    await paused;
    const heading = hero.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();
    await expect(hero.locator("p.tldr")).toHaveCount(0);
    // The lower edge must already extend beyond the visible viewport, not
    // expose the white area that appeared before the later content arrived.
    await expect.poll(() => hero.evaluate(el => el.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(940);
    await waitForPartialHeroFonts(page);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const before = await heading.boundingBox();
    expect(before).not.toBeNull();

    release();
    await expect(hero.locator("p.tldr")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expect(hero.locator('section[data-entry-surface="commercial"]')).toHaveCount(1);
    const after = await heading.boundingBox();
    expect(after).not.toBeNull();
    expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(1);
    const { cls, sources } = await page.evaluate(() => {
      const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
      return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
    });
    expect(cls, `CLS after partial hero SSR: ${JSON.stringify(sources)}`).toBeLessThanOrEqual(CLS_MAX);
  } finally {
    release();
  }
});

// Keep the preventive maintenance content (including deep technical blocks)
// fully SSR-rendered while the mobile browser can defer their offscreen layout.
// A known session also verifies the isolated post-hydration CTA update.
test("R16: preventiva mobile preserves SSR content, anchors and sticky CTA", async ({ page, browser, baseURL }) => {
  const url = new URL("/servicos/manutencao-preventiva-empresas?utm_source=qa&utm_medium=e2e&utm_campaign=r16_lcp", baseURL);
  const localOnly = async (context: import("@playwright/test").BrowserContext) => {
    await context.route("**/*", route => new URL(route.request().url()).origin === url.origin
      && ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort());
  };
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  const heading = "Manutenção preventiva de computadores para empresas menos paradas, decisões planejadas";
  const sticky = '[data-testid="mobile-servico-funnel-bar"] a';
  let faqText: string[];
  let message: string | null;
  try {
    await localOnly(context);
    const ssr = await context.newPage();
    expect((await ssr.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
    await expect(ssr.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(ssr.locator("#fluxo-preventiva li")).toHaveCount(8);
    await expect(ssr.locator("#prioridades tbody tr")).toHaveCount(4);
    faqText = await ssr.locator("#faq h3").allTextContents();
    expect(faqText.length).toBeGreaterThan(0);
    await expect(ssr.locator(sticky)).toHaveAttribute("data-cta-variant", "controle");
    message = await ssr.locator(sticky).getAttribute("data-wa-message");
    expect(message).toContain("/servicos/manutencao-preventiva-empresas");
    expect(await ssr.locator('script[type="application/ld+json"]').allTextContents()).toEqual(
      expect.arrayContaining([expect.stringContaining('"FAQPage"')]),
    );
  } finally {
    await context.close();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await localOnly(page.context());
  await observarLayoutShift(page);
  // This deterministic, synthetic session selects the existing "clareza" copy.
  await page.addInitScript(() => sessionStorage.setItem("funnel_session_id", "r16-qa-3"));
  expect((await page.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  await expect(page.locator(sticky)).toHaveAttribute("data-cta-variant", "clareza");
  await expect(page.locator(sticky)).toHaveAttribute("data-wa-message", message!);
  await expect(page.locator(sticky)).toHaveAttribute("data-wa-funnel", "required");
  await expect(page.locator(sticky)).toContainText(/rotina preventiva/i);
  expect(await page.locator("#faq h3").allTextContents()).toEqual(faqText!);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await page.evaluate(() => (window as unknown as { __CLS__: number }).__CLS__)).toBeLessThanOrEqual(CLS_MAX);

  // The optimization must not apply to the LCP element or hide deep content.
  await expect(page.locator("section.commercial-hero")).toHaveCSS("content-visibility", "visible");
  await expect(page.locator("#fluxo-preventiva")).toHaveCSS("content-visibility", "auto");
  await page.locator('nav[aria-label="Nesta página"] a[href="#fluxo-preventiva"]').click();
  await expect(page.locator("#fluxo-preventiva h2")).toBeInViewport();
  await expect(page.locator("#fluxo-preventiva")).toHaveCSS("content-visibility", "visible");
  await expect(page.locator("#fluxo-preventiva li")).toHaveCount(8);
  await page.locator("#prioridades").scrollIntoViewIfNeeded();
  await expect(page.locator("#prioridades tbody tr")).toHaveCount(4);
  await page.locator("#faq h2").scrollIntoViewIfNeeded();
  await expect(page.locator("#faq h2")).toBeInViewport();
  await expect(page.locator(sticky)).toBeVisible();
});

// R17: the measured FCP is the editorial lead, not the licensed photo.
// The text/schema must be available without JavaScript or the photo, and
// cinematic styling must remain available on the Home after SPA navigation.
test("R17: Tela Azul paints SSR text independently of noncritical photo and cinematic CSS", async ({ page, browser, baseURL }) => {
  const url = new URL("/problemas/tela-azul?utm_source=qa&utm_medium=e2e&utm_campaign=r17_fcp", baseURL);
  const original = "/fotos/placa-eletronica.jpg";
  const optimized = "/fotos/placa-eletronica-1024.webp";
  const imageSelector = `img[src="${original}"]`;
  const cinematic = 'head link[rel="stylesheet"][href*="cinematic"]';
  const keepLocal = (route: import("@playwright/test").Route) =>
    new URL(route.request().url()).origin === url.origin
      && ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort();
  const ssr = await browser.newContext({
    viewport: { width: 412, height: 823 },
    deviceScaleFactor: 1.75,
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  let lead: string;
  try {
    await ssr.route("**/*", keepLocal);
    await ssr.route("**/fotos/placa-eletronica*", route => route.abort());
    const staticPage = await ssr.newPage();
    expect((await staticPage.goto(url.href, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
    await expect(staticPage.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(staticPage.getByRole("heading", { level: 1 })).toContainText("Tela azul no Windows");
    await expect(staticPage.locator(".f5-editorial-lead")).toBeVisible();
    lead = (await staticPage.locator(".f5-editorial-lead").innerText()).trim();
    expect(lead.length).toBeGreaterThan(100);
    await expect(staticPage.locator(cinematic)).toHaveCount(0);
    await expect(staticPage.locator(imageSelector)).toHaveAttribute("srcset", `${optimized} 1x`);
    await expect(staticPage.locator('link[rel="canonical"]')).toHaveCount(1);
    const schema = (await staticPage.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
    for (const type of ["FAQPage", "TechArticle", "ImageObject", "BreadcrumbList"]) expect(schema).toContain(`"${type}"`);
    expect(schema).toContain(original);
  } finally {
    await ssr.close();
  }

  await page.setViewportSize({ width: 412, height: 823 });
  await page.context().route("**/*", keepLocal);
  await observarLayoutShift(page);
  const requests: string[] = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path === original || path === optimized) requests.push(path);
  });
  expect((await page.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  await expect(page.locator(".f5-editorial-lead")).toHaveText(lead);
  await expect(page.locator(cinematic)).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => (window as unknown as { __CLS__: number }).__CLS__)).toBeLessThanOrEqual(CLS_MAX);
  const image = page.locator(imageSelector);
  await expect(image).toHaveAttribute("loading", "lazy");
  await expect(image).toHaveAttribute("fetchpriority", "low");
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((el: HTMLImageElement) =>
    el.complete && el.naturalWidth > 0 ? new URL(el.currentSrc).pathname : "")).toBe(optimized);
  expect(requests).toEqual([optimized]);
  await expect(image.locator("xpath=ancestor::figure").locator("figcaption")).toContainText("Steve A Johnson");
  const consent = page.getByRole("button", { name: /^Recusar$/i });
  if (await consent.isVisible()) await consent.click();
  await page.getByRole("navigation", { name: "Breadcrumb", exact: true }).getByRole("link", { name: "Início", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-home-local-first=active]")).toBeVisible();
  await expect(page.locator(cinematic)).toHaveCount(0);
  await expect(page.locator(".oti-simulator")).toHaveCSS("background-color", "rgb(7, 25, 35)");
});

// Replay the actual campaign SSR up to the end of the float icon, before its
// label is parsed. A local parser barrier preserves all real CSS and markup.
test("R23: campaign float reserves its full desktop width during partial SSR", async ({ page, baseURL }) => {
  const url = new URL("/oferta-suporte-curitiba?utm_source=qa&utm_medium=e2e&utm_campaign=r23_float", baseURL);
  await page.setViewportSize({ width: 1440, height: 844 });
  await observarLayoutShift(page);
  let release!: () => void;
  let pause!: () => void;
  const hold = new Promise<void>((resolve) => { release = resolve; });
  const paused = new Promise<void>((resolve) => { pause = resolve; });

  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === url.origin
      && ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort());
  await page.route("**/__r23-float-hold.js", async (route) => {
    pause();
    await hold;
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "document.currentScript?.remove();",
    });
  });
  await page.route(url.href, async (route) => {
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    const html = await response.text();
    const icon = /<a\b[^>]*data-testid="whatsapp-float"[^>]*>[\s\S]*?<\/svg>/;
    expect(html.match(icon)?.[0]).toContain("lucide-message-circle");
    const headers = response.headers();
    delete headers["content-length"];
    delete headers["content-encoding"];
    delete headers["transfer-encoding"];
    await route.fulfill({
      status: 200,
      headers,
      body: html.replace(icon, '$&<script src="/__r23-float-hold.js"></script>'),
    });
  });

  const button = page.getByTestId("whatsapp-float");
  try {
    expect((await page.goto(url.href, { waitUntil: "commit" }))?.status()).toBe(200);
    await paused;
    await expect(button).toBeVisible();
    await expect(button.locator("span")).toHaveCount(0);
    await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const before = await button.boundingBox();
    expect(before).not.toBeNull();

    release();
    await expect(button.getByText("Fale com Técnico")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const after = await button.boundingBox();
    expect(after).not.toBeNull();
    for (const key of ["x", "width", "height"] as const) {
      expect(Math.abs(after![key] - before![key]), `float geometry ${key}`).toBeLessThanOrEqual(0.5);
    }
    await expect(button).toHaveAttribute("data-wa-funnel", "required");
    await expect(button).toHaveAttribute("href", "/contato");
    await expect(button).toHaveAccessibleName("Iniciar atendimento técnico");
  } finally {
    release();
  }
});

test("R23: backup mobile defers only deep layout and keeps SSR anchors and CTA", async ({ browser, baseURL }) => {
  const url = new URL("/servicos/backup-para-empresas?utm_source=qa&utm_medium=e2e&utm_campaign=r23_tbt", baseURL);
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  try {
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === url.origin
        && ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort());
    const page = await context.newPage();
    expect((await page.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
    await expect(page.locator("main.commercial-backup > section.commercial-hero")).toHaveCSS("content-visibility", "visible");
    await expect(page.locator("#como-funciona")).toHaveCSS("content-visibility", "visible");
    await expect(page.locator("#politica-atendimento")).toHaveCSS("content-visibility", "visible");
    await expect(page.locator("#fluxo-backup")).toHaveCSS("content-visibility", "auto");
    await expect(page.locator("#fluxo-backup li")).toHaveCount(8);
    expect(await page.locator("#faq h3").count()).toBeGreaterThan(0);
    expect(await page.locator('script[type="application/ld+json"]').allTextContents()).toEqual(
      expect.arrayContaining([expect.stringContaining('"FAQPage"')]),
    );
    const sticky = page.locator('[data-testid="mobile-servico-funnel-bar"] a');
    await expect(sticky).toHaveAttribute("data-wa-funnel", "required");
    await expect(sticky).toHaveAttribute("data-wa-message", /\/servicos\/backup-para-empresas/);
    await page.locator('nav[aria-label="Nesta página"] a[href="#fluxo-backup"]').click();
    await expect(page.locator("#fluxo-backup")).toHaveCSS("content-visibility", "visible");
    await expect(page.locator("#fluxo-backup h2")).toBeInViewport();
    await expect(page.locator("#fluxo-backup li")).toHaveCount(8);
    await expect(sticky).toBeVisible();
  } finally {
    await context.close();
  }
});

test("R16: Água Verde stays stable when its brand fonts arrive late", async ({ browser, baseURL }) => {
  const url = new URL("/bairros/agua-verde?utm_source=qa&utm_medium=e2e&utm_campaign=r16_font_delay", baseURL);
  const context = await browser.newContext({
    viewport: { width: 390, height: 900 },
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  const delayed = new Set<string>();
  try {
    await context.route("**/*", async (route) => {
      const request = route.request();
      const resource = new URL(request.url());
      if (resource.origin !== url.origin || !["GET", "HEAD"].includes(request.method())) {
        return route.abort();
      }
      if (/^\/fonts\/(?:figtree|outfit)-var\.woff2$/.test(resource.pathname)) {
        delayed.add(resource.pathname);
        await new Promise<void>((resolve) => setTimeout(resolve, 1500));
      }
      return route.continue();
    });
    const page = await context.newPage();
    await observarLayoutShift(page);
    expect((await page.goto(url.href, { waitUntil: "load" }))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Água Verde");
    await expect(page.locator('[data-stable-local-fonts="agua-verde"]')).toHaveCount(1);
    await expect(page.locator("section.commercial-hero p.mt-4")).toBeVisible();
    expect(await page.getByRole("heading", { level: 1 }).evaluate((heading) => getComputedStyle(heading).fontFamily)).toContain("Outfit Stable");
    await page.evaluate(() => document.fonts.ready);
    expect([...delayed].sort()).toEqual(["/fonts/figtree-var.woff2", "/fonts/outfit-var.woff2"]);
    await page.waitForTimeout(500);
    const { cls, sources } = await page.evaluate(() => {
      const qa = window as unknown as { __CLS__: number; __CLS_SOURCES__: unknown[] };
      return { cls: qa.__CLS__, sources: qa.__CLS_SOURCES__ };
    });
    expect(cls, `Água Verde late-font CLS sources: ${JSON.stringify(sources)}`).toBeLessThanOrEqual(CLS_MAX);
  } finally {
    await context.close();
  }
});

/** R7 notebook: new cover and thermal gallery remain operable without motion. */
for (const width of [390, 768, 1440]) {
  test(`Notebook R7 mantém CTA, índice e inspeção acessíveis em ${width}px`, async ({
    page,
    context,
  }) => {
    await context.route(
      /^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/,
      (request) => request.abort(),
    );
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const url =
      "/servicos/manutencao-de-notebook?utm_source=qa&utm_medium=test";
    expect((await page.goto(url))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator("h1")).toHaveCount(1);
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    await expect(reject).toBeVisible();
    const firstAction = page.locator(".service-cinematic-actions a").first();
    await expect(firstAction).toBeVisible();
    expect(await firstAction.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return r.bottom <= innerHeight && el.contains(hit);
    })).toBe(true);
    await reject.click();
    await expect(reject).toBeHidden();
    const cover = page.locator(".repair-notebook-cover-media img");
    await expect(cover).toBeVisible();
    expect(
      await cover.evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const symptom = page.locator(".repair-notebook-index summary").first();
    await symptom.focus();
    await symptom.press("Enter");
    await expect(
      page.locator(".repair-notebook-index details").first(),
    ).toHaveAttribute("open", "");
    await expect(page.locator(".repair-notebook-index details")).toHaveCount(7);
    await expect(page.locator(".repair-notebook-record").first()).toContainText(
      "Registre antes",
    );
    await expect(page.locator(".repair-notebook-record").first()).toContainText(
      "O que pode ser avaliado",
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /manutencao-social\.jpg/,
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      /manutencao-social\.jpg/,
    );
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
      "content",
      /fotografia editorial de inspeção técnica/,
    );
    await expect(page.locator('meta[property="og:image:type"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute(
      "content",
      "image/jpeg",
    );
    await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveCount(1);
    const contextual = page.getByRole("link", {
      name: "Iniciar atendimento: Não carrega",
      exact: true,
    });
    await expect(contextual).toHaveAttribute("data-wa-funnel", "required");
    await expect(contextual).toHaveAttribute("data-wa-message", /Não carrega/);
    const cta = page.getByRole("link", {
      name: "Solicitar diagnóstico",
      exact: true,
    });
    await expect(cta).toHaveAttribute("data-wa-funnel", "required");
    await cta.click();
    await expect(page.locator('[role="dialog"][data-triage="1"]')).toHaveCount(
      1,
    );
    expect(new URL(page.url()).pathname).toBe(
      "/servicos/manutencao-de-notebook",
    );
  });

  test(`Limpeza Notebook R7 mantém oferta e controle manual em ${width}px`, async ({
    page,
    context,
  }) => {
    await context.route(
      /^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/,
      (request) => request.abort(),
    );
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const url =
      "/servicos/limpeza-interna-notebook?utm_source=qa&utm_medium=test";
    expect((await page.goto(url))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator("h1")).toHaveCount(1);
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    await expect(reject).toBeVisible();
    await reject.click();
    await expect(reject).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const slider = page.getByRole("slider").first();
    await slider.focus();
    await slider.press("Home");
    await expect(slider).toHaveAttribute("aria-valuetext", "0% de abertura");
    await slider.press("End");
    await expect(slider).toHaveAttribute("aria-valuetext", "100% de abertura");
    const cta = page
      .locator(".nc-hero--r7")
      .getByRole("link", { name: "Agendar limpeza de notebook", exact: true });
    await expect(cta).toHaveAttribute("data-wa-funnel", "required");
    await cta.click();
    await expect(page.locator('[role="dialog"][data-triage="1"]')).toHaveCount(
      1,
    );
    expect(new URL(page.url()).pathname).toBe(
      "/servicos/limpeza-interna-notebook",
    );
  });
}
