#!/usr/bin/env node
// Before/after only on compiled local SSR; no production or analytics requests.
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
const output = join(out, phase);
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const records = [];
const before =
  phase === "after"
    ? JSON.parse(await readFile(join(out, "before", "metrics.json"), "utf8"))
    : [];
try {
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await context.route("**/*", (r) =>
      new URL(r.request().url()).origin === base &&
      ["GET", "HEAD"].includes(r.request().method())
        ? r.continue()
        : r.abort(),
    );
    await page.addInitScript(() => {
      window.__shifts = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          if (!e.hadRecentInput)
            window.__shifts.push({ v: e.value, s: e.startTime });
      }).observe({ type: "layout-shift", buffered: true });
    });
    const response = await page.goto(
      base +
        "/bairros/batel?utm_source=qa&utm_medium=ci&utm_campaign=oti360_visual",
      { waitUntil: "domcontentloaded" },
    );
    if (response.status() !== 200) throw Error("HTTP " + response.status());
    await page.locator("html[data-hydrated='1']").waitFor({ timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: join(output, width + "-hero.png"),
      animations: "disabled",
    });
    const section = page.locator('section[aria-labelledby="foto-tecnica"]');
    const img = section.locator("img");
    await section.scrollIntoViewIfNeeded();
    await img.evaluate(async (i) => {
      await i.decode();
    });
    await section.screenshot({
      path: join(output, width + "-foto.png"),
      animations: "disabled",
    });
    const metrics = await page.evaluate(() => {
      const i = document.querySelector(
        'section[aria-labelledby="foto-tecnica"] img',
      );
      const r = i.getBoundingClientRect();
      const n = performance.getEntriesByName(i.currentSrc)[0];
      const nav = performance.getEntriesByType("navigation")[0];
      let max = 0,
        total = 0,
        start = 0,
        last = 0;
      for (const e of window.__shifts) {
        if (e.s - last > 1000 || e.s - start > 5000) {
          total = 0;
          start = e.s;
        }
        total += e.v;
        last = e.s;
        max = Math.max(max, total);
      }
      return {
        title: document.title,
        h1: document.querySelector("h1").textContent,
        canonical: document.querySelector("link[rel=canonical]")?.href,
        src: new URL(i.currentSrc).pathname,
        alt: i.alt,
        intrinsic: [i.naturalWidth, i.naturalHeight],
        rendered: [r.width, r.height],
        loading: i.loading,
        priority: i.fetchPriority,
        transferBytes: n?.transferSize,
        encodedBytes: n?.encodedBodySize,
        cls: max,
        layoutShifts: window.__shifts,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        ttfb: nav.responseStart,
        fcp: performance.getEntriesByName("first-contentful-paint")[0]
          ?.startTime,
        description: document.querySelector('meta[name="description"]')
          ?.content,
        cta: [...document.querySelectorAll("main a[href]")]
          .filter(
            (a) =>
              a.href.includes("wa.me") ||
              a.textContent.toLowerCase().includes("atendimento"),
          )
          .map((a) => [a.textContent, a.getAttribute("href")]),
      };
    });
    const reference = before.find((item) => item.width === width);
    const semanticDelta =
      phase === "after" &&
      (!reference ||
        ["h1", "title", "canonical", "description", "cta"].some(
          (key) =>
            JSON.stringify(metrics[key]) !== JSON.stringify(reference[key]),
        ));
    if (
      phase === "after" &&
      (semanticDelta ||
        !metrics.src.startsWith("/fotos/batel/") ||
        metrics.cls > 0.02 ||
        metrics.scrollWidth > metrics.clientWidth ||
        Math.abs(metrics.rendered[0] / metrics.rendered[1] - 1.6) > 0.01)
    ) {
      records.push({ phase, sha, width, ...metrics });
      await writeFile(
        join(output, "metrics.json"),
        JSON.stringify(records, null, 2),
      );
      throw Error("Regressão visual/CLS: " + JSON.stringify(metrics));
    }
    records.push({ phase, sha, width, ...metrics });
    console.log(JSON.stringify(records.at(-1)));
    await context.close();
  }
  await writeFile(
    join(output, "metrics.json"),
    JSON.stringify(records, null, 2),
  );
} finally {
  await browser.close();
}
