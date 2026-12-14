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
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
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

// Same isolated SSR/browser transport as R2. Only the new CTA continuity is
// compared; the existing R2 six journeys need not be re-investigated.
const fixtures = JSON.parse(
  readFileSync(new URL("../local-r2-f3/fixtures.json", import.meta.url)),
);
const cases = [
  { fixture: fixtures[0], width: 390, location: "tecnico_curitiba_final" },
  { fixture: fixtures[1], width: 768, location: "cidade_final" },
  { fixture: fixtures[2], width: 1440, location: "final_cta_location" },
];
for (const { fixture, width, location } of cases) {
  const c = await context(width);
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept());
  const row = { path: fixture.path, width, location };
  const modal = p.locator('[role="dialog"][data-triage="1"]');
  const field = p.locator("[data-local-priority-entry] textarea");
  const link = p.locator('a[data-cta-location="' + location + '"]');
  const current = async () => {
    const step = Number(
      await modal.getByRole("progressbar").getAttribute("aria-valuenow"),
    );
    const city =
      step === 3 ? await modal.locator("#bairro").inputValue() : null;
    const checked = await modal
      .locator('[aria-checked="true"]')
      .allTextContents();
    return {
      step,
      city,
      checked,
      count: await modal.count(),
      wa: await p.evaluate(() => window.__localQaWA.length),
    };
  };
  async function trigger() {
    await link.focus();
    await p.keyboard.press("Enter");
    await modal.waitFor({ state: "visible", timeout: 25000 });
    return current();
  }
  try {
    await p.goto(origin + fixture.path + qa);
    await p.locator('html[data-hydrated="1"]').waitFor({ timeout: 20000 });
    const reject = p.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
    await field.fill(fixture.description);
    row.first = await trigger();
    await p.screenshot({
      path: out + "/" + width + ".jpg",
      type: "jpeg",
      quality: 80,
    });
    await p.keyboard.press("Escape");
    await modal.waitFor({ state: "hidden" });
    row.draftPreserved = (await field.inputValue()) === fixture.description;
    row.reopen = await trigger();
    row.originPreserved = (await p.evaluate(() => location.search)) === qa;
    row.pass =
      row.first.step === 3 &&
      row.first.city === fixture.expected.locality &&
      row.reopen.city === row.first.city &&
      row.reopen.count === 1 &&
      row.first.count === 1 &&
      row.first.wa === 0 &&
      row.reopen.wa === 0 &&
      row.draftPreserved &&
      row.originPreserved &&
      JSON.stringify(row.first.checked) === JSON.stringify(row.reopen.checked);
  } catch (e) {
    row.error = String(e).slice(0, 600);
    row.pass = false;
  }
  results.push(row);
  console.log(JSON.stringify(row));
  await c.close();
  await browser.close();
}
writeFileSync(
  out + "/cta-continuity.json",
  JSON.stringify(results, null, 2) + "\n",
);
if (process.argv.includes("--assert") && results.some((r) => !r.pass))
  process.exitCode = 1;
