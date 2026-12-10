import { chromium } from "playwright";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, extname } from "node:path";
import { pathToFileURL } from "node:url";
const folder = resolve(process.argv[2]),
  out = resolve(process.argv[3]);
mkdirSync(out, { recursive: true });
const worker = (await import(pathToFileURL(folder + "/server/index.mjs")))
  .default;
const origin = "http://oti-r2.test",
  qa = "?utm_source=qa-f3&utm_medium=e2e&utm_campaign=local-r2";
const routes = [
  "/tecnico-informatica-curitiba",
  "/tecnico-informatica-sao-jose-pinhais",
  "/atendimento-domicilio",
];
const mime = {
  ".js": "application/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".avif": "image/avif",
};
let browser;
const launch = () =>
  chromium.launch({
    args: ["--no-sandbox", "--single-process", "--disable-crash-reporter"],
  });
const results = [];
async function context(width, javascript = true, delay = 0) {
  browser = await launch();
  const c = await browser.newContext({
    viewport: { width, height: 900 },
    javaScriptEnabled: javascript,
    reducedMotion: "reduce",
  });
  await c.addInitScript(() => {
    window.__localQaWA = [];
    window.open = (url) => {
      window.__localQaWA.push(String(url));
      return null;
    };
  });
  await c.route("**/*", async (r) => {
    const req = r.request(),
      u = new URL(req.url());
    if (
      u.origin !== origin ||
      !["GET", "HEAD"].includes(req.method()) ||
      u.pathname.startsWith("/_serverFn/")
    )
      return r.abort();
    const files = [
      folder + "/client" + u.pathname,
      folder + "/public" + u.pathname,
    ].filter((p) => extname(p) && existsSync(p));
    if (files.length) {
      if (delay && u.pathname.endsWith(".js"))
        await new Promise((r) => setTimeout(r, delay));
      return r.fulfill({
        body: readFileSync(files[0]),
        contentType: mime[extname(files[0])] || "application/octet-stream",
      });
    }
    if (extname(u.pathname)) return r.abort();
    try {
      const res = await worker.fetch(
        new Request(req.url()),
        {},
        { waitUntil() {} },
      );
      return r.fulfill({
        status: res.status,
        headers: Object.fromEntries(res.headers),
        body: Buffer.from(await res.arrayBuffer()),
      });
    } catch (e) {
      return r.abort();
    }
  });
  return c;
}
for (const width of [390, 768, 1440]) {
  const c = await context(width);
  for (const [i, path] of routes.entries()) {
    const p = await c.newPage();
    p.on("dialog", (d) => d.accept());
    const item = { path, width };
    try {
      item.status = (await p.goto(origin + path + qa)).status();
      await p.locator('html[data-hydrated="1"]').waitFor({ timeout: 20000 });
      await p.locator("h1").waitFor({ state: "visible" });
      const reject = p.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible()) await reject.click();
      const field = p.locator("[data-local-priority-entry] textarea"),
        submit = p.locator('[data-local-priority-entry] button[type="submit"]');
      item.field = await field.boundingBox();
      item.submit = await submit.boundingBox();
      item.composers = await p.locator(".oti-entry").count();
      item.overflow = await p.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      await p.screenshot({
        path: out + "/" + i + "-" + width + ".jpg",
        type: "jpeg",
        quality: 57,
      });
      const first = p
        .locator("[data-local-priority-entry] .oti-entry__suggestions button")
        .first();
      await first.focus();
      await p.keyboard.press("Enter");
      item.keyboard =
        (await field.inputValue()).includes("lento") &&
        (await field.evaluate((e) => e === document.activeElement));
      const link = p.locator("a[data-wa-editorial-ready]").first();
      await link.focus();
      await p.keyboard.press("Enter");
      const modal = p.locator('[role="dialog"][data-triage="1"]');
      await modal.waitFor({ state: "visible", timeout: 18000 });
      item.modals = await modal.count();
      item.focus = await p.evaluate(
        () => !!document.activeElement.closest('[data-triage="1"]'),
      );
      if (width === 390) {
        const res = modal
          .getByText(/para mim|residencial|pessoa física/i)
          .last();
        if (await res.isVisible()) await res.click();
        await p.waitForTimeout(1000);
        item.stepBefore = await modal
          .getByRole("progressbar")
          .getAttribute("aria-valuenow");
        await p.keyboard.press("Escape");
        await modal.waitFor({ state: "hidden" });
        await link.focus();
        await p.keyboard.press("Enter");
        await modal.waitFor({ state: "visible" });
        item.stepReopen = await modal
          .getByRole("progressbar")
          .getAttribute("aria-valuenow");
      }
      item.wa = await p.evaluate(() => window.__localQaWA.length);
      await p.keyboard.press("Escape");
    } catch (e) {
      item.error = String(e).slice(0, 400);
    }
    results.push(item);
    await p.close();
    console.log(JSON.stringify(item));
  }
  await c.close();
  await browser.close();
}
for (const [js, delay] of [
  [false, 0],
  [true, 1200],
]) {
  const c = await context(390, js, delay);
  for (const path of routes) {
    const item = { path, mode: js ? "slow-hydration" : "no-js" };
    const p = await c.newPage();
    try {
      item.status = (
        await p.goto(origin + path + qa, { waitUntil: "commit" })
      ).status();
      const link = p.locator("a[data-wa-editorial-ready]").first();
      if (!js) {
        await p.waitForLoadState("domcontentloaded");
        item.h1Visible = await p.locator("h1").isVisible();
        item.linkVisible = await link.isVisible();
        item.href = await link.getAttribute("href", { timeout: 3000 });
      } else {
        await link.waitFor({ state: "visible", timeout: 12000 });
        item.readiness = await link.getAttribute("data-wa-editorial-ready");
        await link.click();
        const modal = p.locator('[role="dialog"][data-triage="1"]');
        await modal.waitFor({ state: "visible", timeout: 25000 });
        item.modals = await modal.count();
        item.wa = await p.evaluate(() => window.__localQaWA.length);
      }
    } catch (e) {
      item.error = String(e).slice(0, 380);
    }
    results.push(item);
    await p.close();
    console.log(JSON.stringify(item));
  }
  await c.close();
  await browser.close();
}
writeFileSync(out + "/geometry.json", JSON.stringify(results, null, 2) + "\n");
