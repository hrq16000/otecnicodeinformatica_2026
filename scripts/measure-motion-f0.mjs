/**
 * F0: execute against the locally built SSR preview, never production.
 * node scripts/measure-motion-f0.mjs http://127.0.0.1:4173 /tmp/f0-after
 * Add --interactions-only to repeat only the Event Timing measurements.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "@playwright/test";

const [, , address, output, ...flags] = process.argv;
if (!address || !output) throw new Error("Informe URL loopback e diretório de saída.");
const base = new URL(address);
if (base.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(base.hostname)) {
  throw new Error("A medição F0 usa exclusivamente o preview SSR local.");
}
const dir = resolve(output);
mkdirSync(dir, { recursive: true });
const profiles = [
  { width: 390, height: 844, mobile: true, dpr: 1.75 },
  { width: 768, height: 1024, mobile: true, dpr: 1.75 },
  { width: 1440, height: 900, mobile: false, dpr: 1 },
];
const routes = { home: "/", curitiba: "/oferta-suporte-curitiba" };
const chromeFlags = [
  "--headless", "--no-sandbox", "--disable-dev-shm-usage",
  "--disable-background-networking", "--proxy-server=http://127.0.0.1:9",
];
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const result = { source: base.origin, navigation: [], interactions: [] };
const save = () => writeFileSync(join(dir, "summary.json"), JSON.stringify(result, null, 2) + "\n");

for (const [name, path] of Object.entries(routes)) {
  for (const p of profiles) {
    const url = new URL(path, base);
    url.search = "?utm_source=qa&utm_medium=baseline_motion";
    if (!flags.includes("--interactions-only")) {
      const samples = [];
      const options = [
        ...(p.mobile ? [
          "--form-factor=mobile", "--throttling.rttMs=150",
          "--throttling.throughputKbps=1638.4", "--throttling.cpuSlowdownMultiplier=4",
        ] : ["--preset=desktop"]),
        `--screenEmulation.mobile=${p.mobile}`, `--screenEmulation.width=${p.width}`,
        `--screenEmulation.height=${p.height}`, `--screenEmulation.deviceScaleFactor=${p.dpr}`,
        "--screenEmulation.disabled=false",
      ];
      for (let i = 1; i <= 3; i++) {
        const file = join(dir, `${name}-${p.width}-${i}.json`);
        const run = spawnSync(process.execPath, [
          "node_modules/lighthouse/cli/index.js", url.href, ...options,
          `--chrome-flags=${chromeFlags.join(" ")}`, "--output=json", `--output-path=${file}`, "--quiet",
        ], { stdio: "inherit", timeout: 180_000 });
        if (run.status !== 0) throw new Error(`Lighthouse falhou: ${name}/${p.width}/${i}`);
        const report = JSON.parse(readFileSync(file, "utf8"));
        const a = report.audits;
        const number = (key) => {
          const value = a?.[key]?.numericValue;
          if (!Number.isFinite(value)) throw new Error(`Auditoria ausente: ${key} (${file})`);
          return value;
        };
        if (report.runtimeError || report.configSettings?.screenEmulation?.width !== p.width) {
          throw new Error(`Relatório inválido: ${file}`);
        }
        samples.push({
          lcp: Math.round(number("largest-contentful-paint")),
          cls: Number(number("cumulative-layout-shift").toFixed(3)),
          tbt: Math.round(number("total-blocking-time")),
          ttfb: Math.round(number("server-response-time")),
          unusedJs: a["unused-javascript"]?.details?.overallSavingsBytes ?? null,
        });
      }
      result.navigation.push({
        route: path, width: p.width, samples,
        lcp: median(samples.map((s) => s.lcp)),
        cls: Math.max(...samples.map((s) => s.cls)),
        tbt: median(samples.map((s) => s.tbt)),
        ttfb: median(samples.map((s) => s.ttfb)),
      });
      save();
    }
    // Lab interaction latency is not field INP. Entries below 16 ms can be
    // absent. Use a real click + typing + Escape; no requests or leads outside
    // the isolated preview, including third-party telemetry and WhatsApp.
    const browser = await chromium.launch({ args: chromeFlags });
    try {
      const context = await browser.newContext({
        viewport: { width: p.width, height: p.height },
        deviceScaleFactor: p.dpr,
        isMobile: p.mobile,
        hasTouch: p.mobile,
        serviceWorkers: "block",
      });
      await context.route("**/*", async (route) => {
        const req = route.request();
        if (new URL(req.url()).origin !== base.origin || !["GET", "HEAD"].includes(req.method())) {
          await route.abort();
        } else {
          await route.continue();
        }
      });
      await context.addInitScript(() => {
        window.__f0Timings = [];
        window.__f0EventTiming = PerformanceObserver.supportedEntryTypes.includes("event");
        if (window.__f0EventTiming) {
          new PerformanceObserver((list) => {
            for (const event of list.getEntries()) {
              if (event.interactionId > 0) {
                window.__f0Timings.push({ id: event.interactionId, duration: event.duration });
              }
            }
          }).observe({ type: "event", buffered: true, durationThreshold: 16 });
        }
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error" && /hydrat|Minified React error #(418|423|425)/i.test(msg.text())) {
          errors.push(msg.text());
        }
      });
      const response = await page.goto(url.href, { waitUntil: "load" });
      if (!response?.ok()) throw new Error(`Preview HTTP ${response?.status()}`);
      await page.getByRole("button", { name: "Buscar no portal", exact: true }).click();
      const search = page.getByPlaceholder("Descreva o problema ou busque um guia...");
      await search.waitFor({ state: "visible" });
      await search.pressSequentially("notebook", { delay: 60 });
      await page.keyboard.press("Escape");
      await search.waitFor({ state: "hidden" });
      // Flush Event Timing after the next presentation.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const sample = await page.evaluate(() => {
        const interactions = new Map();
        for (const { id, duration } of window.__f0Timings) {
          interactions.set(id, Math.max(interactions.get(id) ?? 0, duration));
        }
        const img = document.querySelector("picture img[fetchpriority=high]");
        return {
          eventTimingSupported: window.__f0EventTiming,
          observedInteractions: interactions.size,
          longestObservedMs: interactions.size ? Math.max(...interactions.values()) : null,
          horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
          heroImage: img?.currentSrc ?? null,
        };
      });
      result.interactions.push({ route: path, width: p.width, ...sample, errors });
      save();
      if (errors.length || sample.horizontalOverflow) throw new Error(`Falha de hidratação/layout: ${name}/${p.width}`);
      await context.close();
    } finally {
      await browser.close();
    }
  }
}
console.log(`F0: resultados em ${join(dir, "summary.json")}`);
