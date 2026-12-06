#!/usr/bin/env node
// Capture real, built SSR pages. No production requests or write interactions.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [phase, out, sha] = process.argv.slice(2);
const base = process.env.SSR_BASE_URL;
if (
  !["before", "after"].includes(phase) ||
  !out ||
  !/^[0-9a-f]{40}$/.test(sha ?? "") ||
  !/^http:\/\/127\.0\.0\.1:\d+$/.test(base ?? "")
) {
  throw new Error(
    "usage: SSR_BASE_URL=http://127.0.0.1:8080 node scripts/r12-visual-capture.mjs before|after OUTPUT SHA",
  );
}
const directory = join(out, phase);
await mkdir(directory, { recursive: true });
const routes = [
  {
    name: "oferta",
    path: "/oferta-suporte-curitiba?campanha=notebook",
    sections: {
      foto: ".oti-campaign-hero aside",
      credito: "main figure > figcaption",
    },
  },
  {
    name: "servicos",
    path: "/servicos",
    sections: {
      formatacao: 'article:has([data-service-id="formatacao"])',
      notebook: 'article:has([data-service-id="manutencao-de-notebook"])',
      montagem: 'article:has([data-service-id="montagem-de-pc"])',
      upgrade: 'article:has([data-service-id="upgrade-ssd-ram"])',
      dados: 'article:has([data-service-id="recuperacao-de-dados"])',
      empresarial:
        'article:has([data-service-id="suporte-tecnico-empresarial"])',
      monitor: 'article:has([data-service-id="conserto-monitor"])',
      diagnostico: 'section[aria-labelledby="water-cooler-servicos"]',
    },
  },
  {
    name: "empresas",
    path: "/empresas",
    sections: {
      cenarios: ".f3-scenarios",
      operacao: 'section[aria-labelledby="water-cooler-empresas"]',
    },
  },
];
const browser = await chromium.launch(
  process.env.R12_CHROMIUM_PATH
    ? { executablePath: process.env.R12_CHROMIUM_PATH }
    : {},
);
const metrics = [];
try {
  for (const width of [390, 768, 1440]) {
    for (const route of routes) {
      const context = await browser.newContext({
        viewport: { width, height: 844 },
        reducedMotion: "reduce",
        deviceScaleFactor: 1,
      });
      try {
        const page = await context.newPage();
        // Isolate public/local presentation only; no access to hosted backends,
        // analytics, external images or customer data. No mock responses.
        await page.route("**/*", (r) =>
          new URL(r.request().url()).origin === base ? r.continue() : r.abort(),
        );
        await page.addInitScript(() => {
          window.__r12Shifts = [];
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                const rect = ({ x, y, width, height }) => [x, y, width, height];
                window.__r12Shifts.push({
                  value: entry.value,
                  time: entry.startTime,
                  sources: (entry.sources ?? []).map(
                    ({ node, previousRect, currentRect }) => ({
                      element:
                        node instanceof Element
                          ? {
                              tag: node.tagName,
                              id: node.id,
                              class: node.getAttribute("class")?.slice(0, 160),
                            }
                          : null,
                      previous: rect(previousRect),
                      current: rect(currentRect),
                    }),
                  ),
                });
              }
            }
          }).observe({ type: "layout-shift", buffered: true });
        });
        const url = new URL(route.path, base);
        url.searchParams.set("utm_source", "qa");
        url.searchParams.set("utm_medium", "ci");
        url.searchParams.set("utm_campaign", "r12_visual_before_after");
        const response = await page.goto(url.href, {
          waitUntil: "domcontentloaded",
        });
        if (response?.status() !== 200)
          throw new Error(`${route.name}: HTTP ${response?.status()}`);
        await page
          .locator("html[data-hydrated='1']")
          .waitFor({ timeout: 30_000 });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: join(directory, `${route.name}-${width}-hero.png`),
          animations: "disabled",
        });
        const images = {};
        for (const [section, selector] of Object.entries(route.sections)) {
          const target = page.locator(selector).first();
          await target.waitFor({ state: "visible" });
          await target.scrollIntoViewIfNeeded();
          // Decode actual local photo(s) before the capture rather than taking
          // a screenshot of a loading state or a broken image.
          const actual = await target
            .locator("img")
            .evaluateAll(async (nodes) => {
              const local = nodes.filter(
                (img) =>
                  new URL(img.currentSrc || img.src).origin === location.origin,
              );
              await Promise.all(
                local.map(async (img) => {
                  img.loading = "eager";
                  await img.decode();
                }),
              );
              return local.map((img) => {
                const rect = img.getBoundingClientRect();
                return {
                  src: new URL(img.currentSrc).pathname,
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                  renderedWidth: rect.width,
                  renderedHeight: rect.height,
                  alt: img.alt,
                };
              });
            });
          images[section] = actual;
          await target.screenshot({
            path: join(directory, `${route.name}-${width}-${section}.png`),
            animations: "disabled",
          });
        }
        const geometry = await page.evaluate(() => ({
          cls: window.__r12Shifts.reduce((sum, shift) => sum + shift.value, 0),
          layoutShifts: window.__r12Shifts,
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        const row = {
          phase,
          sha,
          route: route.path,
          viewport: width,
          ...geometry,
          images,
        };
        metrics.push(row);
        await writeFile(
          join(directory, "metrics.json"),
          JSON.stringify(metrics, null, 2),
        );
        console.log(JSON.stringify(row));
        if (phase === "after") {
          if (
            geometry.scrollWidth > geometry.clientWidth + 1 ||
            geometry.cls > 0.02
          )
            throw new Error(
              `Layout regression at ${route.path} ${width}px: ${JSON.stringify(geometry)}`,
            );
          if (route.name === "oferta") {
            const photo = images.foto[0];
            const expected = width < 1024 ? 640 : 1280;
            if (
              !photo ||
              photo.width !== expected ||
              photo.height !== (expected * 9) / 16 ||
              photo.src !== `/fotos/home-2026/hero-${expected}.webp`
            )
              throw new Error(`Wrong campaign image at ${width}px`);
          }
        }
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
