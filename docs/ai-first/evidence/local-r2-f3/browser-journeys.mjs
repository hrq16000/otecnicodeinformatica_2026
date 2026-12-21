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

const fixtures = JSON.parse(
  readFileSync(new URL("./fixtures.json", import.meta.url)),
);
const selections = {
  lento: [
    "Computador desktop",
    "Liga e inicia normalmente",
    "Remover vírus ou lentidão",
  ],
  notebook: ["Notebook", "Não liga", "Não liga ou possível defeito de placa"],
  impressora: [
    "Computador desktop",
    "Liga e inicia normalmente",
    "Configurar impressora ou periférico",
  ],
  wifi: ["Computador desktop", "Liga e inicia normalmente", "Outro"],
  montagem: [
    "Computador desktop",
    "Não sei informar",
    "Trocar ou instalar componente",
  ],
  visita: [
    "Computador desktop",
    "Liga e inicia normalmente",
    "Configurar impressora ou periférico",
  ],
};
for (const f of fixtures) {
  const c = await context(390);
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept());
  const row = { id: f.id, steps: [], noEarlyWA: true };
  const modal = p.locator('[role="dialog"][data-triage="1"]');
  const step = async () =>
    Number(await modal.getByRole("progressbar").getAttribute("aria-valuenow"));
  const choose = async (label, group) => {
    const radio = modal
      .locator('[aria-labelledby="' + group + '-label"]')
      .getByRole("radio", { name: label, exact: true });
    if (
      (await radio.isVisible()) &&
      (await radio.getAttribute("aria-checked")) !== "true"
    )
      await radio.click();
  };
  try {
    await p.goto(origin + f.path + qa);
    await p.locator('html[data-hydrated="1"]').waitFor({ timeout: 20000 });
    const reject = p.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
    const composer = p.locator("[data-local-priority-entry] .oti-entry");
    await composer.locator("textarea").fill(f.description);
    await composer.locator('button[type="submit"]').focus();
    await p.keyboard.press("Enter");
    await modal.waitFor({ state: "visible", timeout: 25000 });
    row.modals = await modal.count();
    for (let i = 0; i < 10; i++) {
      const current = await step();
      row.steps.push(current);
      if ((await p.evaluate(() => window.__localQaWA.length)) !== 0)
        row.noEarlyWA = false;
      if (current === 7) break;
      if (current === 2)
        await modal
          .getByRole("button", { name: "PC / Notebook", exact: true })
          .click();
      if (current === 3) {
        row.locality = await modal.locator("#bairro").inputValue();
        await modal.locator("#nome").fill("Cliente QA");
        for (let j = 0; j < 3; j++) {
          if ((await step()) !== current) break;
          await choose(selections[f.id][j], ["tipo", "liga", "symptom"][j]);
        }
      }
      if (current === 4) {
        await choose("Há poucos dias", "__event");
        await choose("Hoje", "__event");
      }
      if (current === 6) {
        row.acceptance = await modal
          .getByText(/Registro de ciência e aceite eletrônico/)
          .isVisible();
        const distance = modal.locator("#faixa-coleta");
        if (await distance.isVisible()) await distance.selectOption("f3");
        for (const cb of await modal.getByRole("checkbox").all())
          if ((await cb.getAttribute("aria-checked")) !== "true")
            await cb.click();
      }
      await p.waitForTimeout(550);
      if ((await step()) === current) {
        const next = modal.getByRole("button", {
          name: "Continuar",
          exact: true,
        });
        await next.click({ timeout: 3000 });
        await p.waitForTimeout(700);
      }
    }
    row.review = await modal
      .getByText("Triagem completa", { exact: true })
      .isVisible();
    if (row.review) {
      const preview = modal.getByRole("button", {
        name: /Prévia da mensagem do WhatsApp/,
      });
      if ((await preview.getAttribute("aria-expanded")) !== "true")
        await preview.click();
      row.preview = await modal.locator("pre").innerText();
      row.beforeFinal = await p.evaluate(() => window.__localQaWA.length);
      await modal.getByRole("button", { name: "Agendar agora" }).click();
      await p.waitForFunction(
        () => window.__localQaWA.length === 1,
        {},
        { timeout: 15000 },
      );
      const u = new URL(await p.evaluate(() => window.__localQaWA[0]));
      row.handoff = {
        origin: u.origin,
        utm_source: u.searchParams.get("utm_source"),
        utm_medium: u.searchParams.get("utm_medium"),
        utm_campaign: u.searchParams.get("utm_campaign"),
        routePresent: u.searchParams.get("text")?.includes(f.path),
        count: await p.evaluate(() => window.__localQaWA.length),
      };
      row.receipt = await modal.innerText();
    }
  } catch (e) {
    row.error = String(e).slice(0, 900);
  }
  results.push(row);
  console.log(
    JSON.stringify({
      id: row.id,
      steps: row.steps,
      locality: row.locality,
      noEarlyWA: row.noEarlyWA,
      handoff: row.handoff,
      error: row.error,
    }),
  );
  writeFileSync(
    out + "/journeys.json",
    JSON.stringify(results, null, 2) + "\n",
  );
  await c.close();
  await browser.close();
}
