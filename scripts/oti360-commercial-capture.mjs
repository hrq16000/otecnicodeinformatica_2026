#!/usr/bin/env node
// R2: cold contexts, identical local SSR environment, no external POST/GET.
// Measures real Chromium timings, NOT Lighthouse's simulated metrics.
import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [phase, out, sha] = process.argv.slice(2);
const base = process.env.SSR_BASE_URL;
if (
  !["before", "after"].includes(phase) ||
  !out ||
  !/^[0-9a-f]{40}$/.test(sha ?? "") ||
  !/^http:\/\/127\.0\.0\.1:\d+$/.test(base ?? "")
) {
  throw new Error("Use local SSR: before|after OUTPUT SHA");
}
const lot = {
  cabral: ["infra-empresa", "computadores"],
  "afonso-pena": ["infra-empresa", "redes"],
  aviacao: ["infra-empresa", "redes"],
  "cidade-jardim-sjp": ["infra-empresa", "computadores"],
  merces: ["infra-empresa", "backup"],
  xaxim: ["estacao-trabalho", "upgrades"],
  "agua-verde": ["bancada-tecnica", "bancada-notebook"],
  portao: ["bancada-tecnica", "diagnostico"],
  centro: ["bancada-tecnica", "diagnostico"],
  cic: ["bancada-tecnica", "bancada-notebook"],
};
const output = join(out, phase);
await mkdir(output, { recursive: true });
const before =
  phase === "after"
    ? JSON.parse(await readFile(join(out, "before", "metrics.json"), "utf8"))
    : [];
const browser = await chromium.launch();
const records = [];
const selector = 'section[aria-labelledby="foto-tecnica"]';
const fail = (value, message) => {
  if (!value) throw new Error(message);
};
const rounded = (n) => Math.round(n * 100) / 100;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const dimensionsEqual = (a, b) => a.every((n, i) => Math.abs(n - b[i]) < 1);
const save = () =>
  writeFile(join(output, "metrics.json"), JSON.stringify(records, null, 2));
const urlFor = (slug) =>
  base +
  "/bairros/" +
  slug +
  "?utm_source=qa&utm_medium=ci&utm_campaign=oti360_r2_visual";
async function contextFor(width, javaScriptEnabled = true) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    javaScriptEnabled,
  });
  await context.route("**/*", (r) =>
    new URL(r.request().url()).origin === base &&
    ["GET", "HEAD"].includes(r.request().method())
      ? r.continue()
      : r.abort(),
  );
  return context;
}

async function delayedProof(slug, width, key) {
  const context = await contextFor(width, false);
  let release;
  const hold = new Promise((resolve) => {
    release = resolve;
  });
  try {
    const page = await context.newPage();
    const folder = key === "diagnostico" ? "batel" : "comercial-2026";
    const pattern = new RegExp(
      "/fotos/" + folder + "/" + key + "-(480|768)\\.avif$",
    );
    await page.route(pattern, async (route) => {
      await hold;
      await route.continue();
    });
    const response = await page.goto(urlFor(slug), {
      waitUntil: "domcontentloaded",
    });
    fail(response?.status() === 200, "SSR sem JavaScript não respondeu 200");
    const section = page.locator(selector);
    const frame = section.locator("picture");
    const image = frame.locator("img");
    await section.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const a = await frame.boundingBox();
    fail(a && Math.abs(a.width / a.height - 1.6) < 0.01, "Quadro sem reserva");
    fail(
      !(await image.evaluate((i) => i.complete)),
      "AVIF não permaneceu retido",
    );
    release();
    await image.evaluate((i) => i.decode());
    const b = await frame.boundingBox();
    fail(
      b &&
        dimensionsEqual(
          [a.x, a.y, a.width, a.height],
          [b.x, b.y, b.width, b.height],
        ),
      "Quadro deslocado ao decodificar",
    );
    return {
      before: a,
      after: b,
      selected: await image.evaluate((i) => new URL(i.currentSrc).pathname),
    };
  } finally {
    release();
    await context.close();
  }
}

try {
  for (const [slug, [legacy, key]] of Object.entries(lot)) {
    for (const width of [390, 768, 1440]) {
      const context = await contextFor(width);
      const record = { phase, sha, slug, width };
      records.push(record);
      try {
        const page = await context.newPage();
        const requests = [];
        page.on("request", (r) => {
          if (new URL(r.url()).origin === base)
            requests.push(new URL(r.url()).pathname);
        });
        await page.addInitScript(() => {
          window.__oti360 = { shifts: [], lcp: [], longtasks: [] };
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              if (!e.hadRecentInput)
                window.__oti360.shifts.push({
                  value: e.value,
                  at: e.startTime,
                });
          }).observe({ type: "layout-shift", buffered: true });
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              window.__oti360.lcp.push({
                at: e.startTime,
                size: e.size,
                url: e.url,
                element: e.element?.tagName,
                className: e.element?.getAttribute("class")?.slice(0, 180),
              });
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              window.__oti360.longtasks.push({
                at: e.startTime,
                duration: e.duration,
              });
          }).observe({ type: "longtask", buffered: true });
        });
        const response = await page.goto(urlFor(slug), {
          waitUntil: "domcontentloaded",
        });
        fail(response?.status() === 200, "HTTP " + response?.status());
        await page
          .locator("html[data-hydrated='1']")
          .waitFor({ timeout: 30000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForLoadState("load");
        await page.waitForTimeout(200);
        const section = page.locator(selector);
        const img = section.locator("img");
        record.firstFold = await page.evaluate((selector) => {
          const photo = document.querySelector(selector + " img");
          const first = performance.getEntriesByType("resource");
          const nav = performance.getEntriesByType("navigation")[0];
          const paint = performance.getEntriesByName(
            "first-contentful-paint",
          )[0]?.startTime;
          const state = window.__oti360;
          const counts = {};
          for (const entry of first) {
            const path = new URL(entry.name).pathname;
            const type = /\.(woff2?|ttf)$/.test(path)
              ? "font"
              : /\.css$/.test(path)
                ? "css"
                : /\.js$/.test(path)
                  ? "script"
                  : /\.(avif|webp|jpg|png|jpeg)$/.test(path)
                    ? "photo"
                    : "other";
            const group = (counts[type] ??= {
              count: 0,
              transfer: 0,
              lastEnd: 0,
            });
            group.count++;
            group.transfer += entry.transferSize;
            group.lastEnd = Math.max(group.lastEnd, entry.responseEnd);
          }
          const lcp = state.lcp.at(-1);
          return {
            fcp: paint,
            lcp,
            ttfb: nav.responseStart,
            longTaskBlockingMs: state.longtasks
              .filter((e) => e.at + e.duration >= paint)
              .reduce((n, e) => n + Math.max(0, e.duration - 50), 0),
            hydratedObservedAt: performance.now(),
            resources: counts,
            photoTop: photo.getBoundingClientRect().top,
            viewportHeight: innerHeight,
            fontStatus: document.fonts.status,
            preloads: [...document.querySelectorAll('link[rel="preload"]')].map(
              (e) => ({
                as: e.as,
                href: e.getAttribute("href"),
                srcset: e.getAttribute("imagesrcset"),
              }),
            ),
            title: document.title,
            h1: document.querySelector("h1").textContent,
            description: document.querySelector('meta[name="description"]')
              ?.content,
            canonical: document.querySelector('link[rel="canonical"]')?.href,
            robots: document.querySelector('meta[name="robots"]')?.content,
            heroText: document.querySelector("section.commercial-hero")
              .textContent,
            cta: [
              ...document.querySelectorAll('main [data-wa-funnel="required"]'),
            ].map((e) => [
              e.textContent,
              e.getAttribute("href"),
              e.getAttribute("data-wa-funnel"),
            ]),
          };
        }, selector);
        // Screenshots are from the actual page; dismiss only the ordinary
        // consent overlay using the same real action in both phases.
        const reject = page.getByRole("button", { name: /^Recusar$/i });
        if (await reject.isVisible()) await reject.click();
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: join(output, slug + "-" + width + "-hero.png"),
          animations: "disabled",
        });
        await section.scrollIntoViewIfNeeded();
        await img.evaluate((i) => i.decode());
        await section.screenshot({
          path: join(output, slug + "-" + width + "-foto.png"),
          animations: "disabled",
        });
        record.photo = await page.evaluate((selector) => {
          const section = document.querySelector(selector);
          const i = section.querySelector("img");
          const r = i.getBoundingClientRect();
          const n = performance.getEntriesByName(i.currentSrc)[0];
          const links = [...section.querySelectorAll("figcaption a")].map(
            (e) => [e.textContent, e.href],
          );
          const jsonld = [];
          function visit(value) {
            if (Array.isArray(value)) value.forEach(visit);
            else if (value && typeof value === "object") {
              if (value["@type"] === "ImageObject") jsonld.push(value);
              Object.values(value).forEach(visit);
            }
          }
          for (const e of document.querySelectorAll(
            'script[type="application/ld+json"]',
          )) {
            try {
              visit(JSON.parse(e.textContent));
            } catch {
              /* an absent ImageObject fails below */
            }
          }
          const schema = jsonld.find((e) =>
            e["@id"]?.endsWith("#primaryimage"),
          );
          let cls = 0,
            sum = 0,
            start = 0,
            last = 0;
          for (const s of window.__oti360.shifts) {
            if (s.at - last > 1000 || s.at - start > 5000) {
              sum = 0;
              start = s.at;
            }
            sum += s.value;
            last = s.at;
            cls = Math.max(cls, sum);
          }
          return {
            src: new URL(i.currentSrc).pathname,
            fallback: i.getAttribute("src"),
            alt: i.alt,
            intrinsic: [
              Number(i.getAttribute("width")),
              Number(i.getAttribute("height")),
            ],
            rendered: [r.width, r.height],
            loading: i.loading,
            priority: i.fetchPriority,
            sizes: i.sizes,
            srcset: i.srcset,
            avif: section.querySelector("source[type='image/avif']")?.srcset,
            transferBytes: n?.transferSize,
            encodedBytes: n?.encodedBodySize,
            credit: links,
            disclaimer: section.querySelector("figcaption")?.textContent,
            schema,
            cls,
            shifts: window.__oti360.shifts,
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
          };
        }, selector);
        const p = record.photo;
        const relevant = [
          p.fallback,
          p.src,
          ...(p.srcset ?? "").split(",").map((x) => x.trim().split(" ")[0]),
          ...(p.avif ?? "").split(",").map((x) => x.trim().split(" ")[0]),
        ]
          .filter(Boolean)
          .map((x) => new URL(x, base).pathname);
        record.photoRequests = requests.filter(
          (path) =>
            relevant.includes(path) || path.startsWith("/fotos/" + legacy),
        );
        fail(p.encodedBytes > 0, "Imagem não medida: " + p.src);
        // Actual click; only open the existing funnel, never send a lead or WhatsApp.
        const cta = page.locator(
          'section.commercial-hero [data-ai-entry-slot="neighborhood"] a',
        );
        fail((await cta.count()) === 1, "CTA local ausente/duplicado");
        const origin = page.url();
        await cta.click();
        const dialog = page.locator('[role="dialog"][data-triage="1"]');
        await dialog.waitFor({ state: "visible" });
        record.cta = {
          dialogCount: await dialog.count(),
          sameUrl: page.url() === origin,
        };
        fail(
          record.cta.dialogCount === 1 && record.cta.sameUrl,
          "CTA não preservou funil/rota",
        );
        if (phase === "before") {
          fail(
            p.src.includes("/fotos/" + legacy),
            "Foto histórica diferente do inventário",
          );
        } else {
          const ref = before.find((r) => r.slug === slug && r.width === width);
          fail(ref, "Sem comparação de base");
          const f = record.firstFold,
            old = ref.firstFold;
          const folder = key === "diagnostico" ? "batel" : "comercial-2026";
          fail(
            p.src.startsWith("/fotos/" + folder + "/" + key + "-") &&
              p.src.endsWith(".avif"),
            "AVIF incorreto",
          );
          fail(
            p.intrinsic[0] === 768 &&
              p.intrinsic[1] === 432 &&
              p.loading === "lazy" &&
              p.priority === "low",
            "Contrato intrínseco/prioridade",
          );
          fail(
            p.avif?.includes("480w") &&
              p.avif?.includes("768w") &&
              p.srcset.includes("480w") &&
              p.srcset.includes("768w"),
            "Fallback incompleto",
          );
          fail(
            p.credit.length === 2 &&
              p.disclaimer.includes("não é registro deste atendimento"),
            "Licença/disclaimer",
          );
          fail(
            p.schema &&
              p.schema.url.endsWith(p.fallback) &&
              p.schema.creditText === p.credit[0][0] &&
              p.schema.license === p.credit[1][1],
            "ImageObject divergente",
          );
          fail(
            record.photoRequests.length === 1 &&
              record.photoRequests[0] === p.src,
            "Download duplicado ou legado: " + record.photoRequests,
          );
          fail(
            p.transferBytes < ref.photo.transferBytes,
            "Transferência não reduziu",
          );
          fail(
            p.cls <= 0.02 &&
              p.scrollWidth <= p.clientWidth &&
              dimensionsEqual(p.rendered, ref.photo.rendered),
            "CLS/overflow/geometria",
          );
          fail(
            [
              "title",
              "h1",
              "description",
              "canonical",
              "robots",
              "heroText",
              "cta",
            ].every((k) => same(f[k], old[k])),
            "Delta comercial/SEO",
          );
          record.delayed = await delayedProof(slug, width, key);
        }
        console.log(JSON.stringify(record));
      } catch (error) {
        record.error = String(error);
        console.error(slug, width, error);
      } finally {
        await context.close();
        await save();
      }
    }
  }
  const errors = records.filter((r) => r.error);
  if (errors.length)
    throw new Error(
      errors.length +
        " medições reprovadas: " +
        errors.map((r) => r.slug + "/" + r.width + ": " + r.error).join("; "),
    );
} finally {
  await browser.close();
}
