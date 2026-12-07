// Exercise the actual native pair in the same isolated runner. Never upload reports.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const dir = process.argv[2];
assert.ok(
  dir,
  "Usage: node scripts/test-oti360-roundtrip.mjs <report-directory>",
);
const files = await readdir(dir);
const jsonNames = files.filter((name) => name.endsWith(".json"));
const htmlNames = files.filter((name) => name.endsWith(".html"));
assert.equal(jsonNames.length, 1, "Expected one native JSON");
assert.equal(htmlNames.length, 1, "Expected one native HTML");
assert.equal(
  jsonNames[0].slice(0, -5),
  htmlNames[0].slice(0, -5),
  "Mismatched native pair",
);
const nativeJson = resolve(dir, jsonNames[0]);
const nativeHtml = resolve(dir, htmlNames[0]);
const nativeBytes = await readFile(nativeJson);
const native = JSON.parse(nativeBytes.toString("utf8"));
const sha256 = (buffer) => createHash("sha256").update(buffer).digest("hex");
const fingerprint = { sha256: sha256(nativeBytes), bytes: nativeBytes.length };
assert.equal(native.collectorVersion, "2.1.0");
assert.equal(native.version, "2.0.0");
assert.equal(native.demo, false);
assert.equal(native.cancelled, false);
assert.equal(Object.keys(native.sections).length, 17);
for (const name of ["system", "cpu", "ram", "disks", "volumes"]) {
  assert.equal(native.sections[name].status, "ok", "Missing essential section");
  assert.ok(native.sections[name].data.length, "No essential records");
}
const editor = pathToFileURL(
  resolve("public/diagnostico360/v2/laudo.html"),
).href;
const tmp = await mkdtemp(join(tmpdir(), "oti360-roundtrip-"));
const browser = await chromium.launch({
  headless: true,
  ...(process.env.OTI_CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.OTI_CHROMIUM_EXECUTABLE }
    : {}),
});
try {
  const context = await browser.newContext({
    offline: true,
    acceptDownloads: true,
  });
  let externalRequests = 0;
  const pageErrors = [];
  context.on("request", (request) => {
    if (/^https?:\/\//i.test(request.url())) externalRequests++;
  });
  context.on("page", (page) =>
    page.on("pageerror", () => pageErrors.push("pageerror")),
  );
  const local = await context.newPage();
  await local.goto(pathToFileURL(nativeHtml).href);
  assert.equal(await local.locator("#order").inputValue(), native.order);
  assert.ok(
    (await local.locator("#metrics").innerText()).includes("núcleo(s)"),
    "Native HTML did not render CPU",
  );
  assert.equal(await local.locator("#evidence .evidence").count(), 17);

  const web = await context.newPage();
  await web.goto(editor);
  const importJson = async (page, file) => {
    await page.locator("#current-json").setInputFiles(file);
    await page.waitForFunction(() =>
      document
        .getElementById("import-status")
        .textContent.includes("Laudo importado localmente"),
    );
  };
  await importJson(web, nativeJson);
  assert.equal(await web.locator("#order").inputValue(), native.order);
  assert.ok(
    (await web.locator("#import-evidence").innerText()).includes(
      fingerprint.sha256,
    ),
  );
  assert.ok((await web.locator("#metrics").innerText()).includes("núcleo(s)"));
  assert.equal(await web.locator("#evidence .evidence").count(), 17);
  await web.locator("#browser-run").click();
  assert.ok(
    (await web.locator("#browser-results").innerText()).includes(
      "Realizadas nesta sessão",
    ),
  );
  assert.ok(
    (await web.locator("#browser-results").innerText()).includes(
      "Memória de trabalho (64 KiB)",
    ),
  );
  await web.locator("#browser-portal").click();
  await web.waitForFunction(() =>
    document
      .getElementById("browser-results")
      .textContent.includes("Medição indisponível"),
  );
  await web
    .locator("#manual-conclusion")
    .fill("QA — ciclo local, sem atendimento real.");
  await web.locator("#custom-name").fill("Item QA");
  await web.locator("#custom-price").fill("123,45");
  await web.locator("#add").click();
  await web
    .getByLabel("Decisão: Item QA", { exact: true })
    .selectOption("include");
  const exportFile = async (page, button, filename) => {
    const promise = page.waitForEvent("download");
    await page.locator(button).click();
    const download = await promise;
    const path = join(tmp, filename);
    await download.saveAs(path);
    return path;
  };
  const json = await exportFile(web, "#export-json", "edited.json");
  const html = await exportFile(web, "#export-html", "edited.html");
  const editedBytes = await readFile(json);
  const edited = JSON.parse(editedBytes.toString("utf8"));
  assert.deepEqual(
    edited.sections,
    native.sections,
    "Native evidence changed during edit",
  );
  assert.deepEqual(edited.sourceFileFingerprint, fingerprint);
  assert.equal(edited.browserDiagnostics.local.memory, "passed");
  assert.equal(edited.browserDiagnostics.portal.status, "unavailable");
  assert.equal(edited.browserDiagnostics.portal.ms, null);
  assert.equal(
    edited.manualConclusion,
    "QA — ciclo local, sem atendimento real.",
  );
  assert.equal(
    edited.quote.items.find((x) => x.title === "Item QA").price,
    12345,
  );

  const reopened = await context.newPage();
  await reopened.goto(pathToFileURL(html).href);
  assert.equal(
    await reopened.locator("#manual-conclusion").inputValue(),
    edited.manualConclusion,
  );
  assert.ok((await reopened.locator("#total").innerText()).includes("123,45"));
  assert.ok(
    (await reopened.locator("#browser-results").innerText()).includes(
      "Resultados importados; não reexecutados",
    ),
  );
  assert.ok(
    (await reopened.locator("#browser-results").innerText()).includes(
      "Medição indisponível",
    ),
  );
  const storedText = await reopened.locator("#import-evidence").innerText();
  assert.ok(
    storedText.includes(fingerprint.sha256) &&
      storedText.includes("não verificada nesta abertura"),
    "Reopened HTML lost source reference",
  );
  await reopened.emulateMedia({ media: "print" });
  assert.equal(
    await reopened.locator("#print-source-evidence").isVisible(),
    true,
  );
  assert.ok(
    (await reopened.locator("#print-source-evidence").innerText()).includes(
      fingerprint.sha256,
    ),
  );
  assert.equal(await reopened.locator("#browser-results").isVisible(), true);
  const pdf = await reopened.pdf({ printBackground: true });
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.length > 1000, "Empty PDF");
  await reopened.emulateMedia({ media: "screen" });

  // Reimporting an edited copy must distinguish its digest from the original reference.
  await importJson(reopened, json);
  const importedText = await reopened.locator("#import-evidence").innerText();
  assert.ok(
    importedText.includes(fingerprint.sha256) &&
      importedText.includes(sha256(editedBytes)),
  );
  assert.ok(importedText.includes("não verificada nesta abertura"));
  const roundtrip = await exportFile(
    reopened,
    "#export-json",
    "roundtrip.json",
  );
  assert.deepEqual(
    JSON.parse(await readFile(roundtrip, "utf8")).sourceFileFingerprint,
    fingerprint,
  );
  const invalid = {
    ...edited,
    sourceFileFingerprint: { sha256: "invalid", bytes: -1 },
  };
  await reopened.locator("#current-json").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(invalid)),
  });
  await reopened.waitForFunction(() =>
    document
      .getElementById("import-status")
      .textContent.includes("Importação não realizada"),
  );
  assert.equal(
    await reopened.locator("#manual-conclusion").inputValue(),
    edited.manualConclusion,
  );
  assert.equal(externalRequests, 0, "Unexpected network access");
  assert.equal(pageErrors.length, 0, "Browser runtime error");
  await context.close();
  console.log(
    "PASS: native HTML, native JSON import, edited pair, reopening offline, PDF, source SHA-256, invalid reference rejection, browser checks retained and offline portal unavailable; zero network requests.",
  );
  // Test a real HTTP response in Chromium without contacting production or
  // submitting any native report data. The offline context above is separate.
  const editorPath = "/diagnostico360/v2/laudo.html";
  const checksumPath =
    "/diagnostico360/v2/OTI-Diagnostico360-R2.1-portatil.zip.sha256";
  const editorBytes = await readFile(resolve("public" + editorPath));
  const checksumBytes = await readFile(resolve("public" + checksumPath));
  const probeRequests = [];
  const server = createServer((request, response) => {
    if (request.url === editorPath && request.method === "GET") {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(editorBytes);
    } else if (request.url === checksumPath) {
      probeRequests.push({
        method: request.method,
        cookie: request.headers.cookie,
        referer: request.headers.referer,
      });
      response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(checksumBytes);
    } else {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const online = await browser.newContext({ acceptDownloads: true });
  try {
    let outsideRequests = 0;
    await online.route("**/*", async (route) => {
      if (
        !route
          .request()
          .url()
          .startsWith(base + "/")
      ) {
        outsideRequests++;
        await route.abort();
      } else await route.continue();
    });
    await online.addCookies([
      { name: "qa_synthetic", value: "never-send", url: base },
    ]);
    const portal = await online.newPage();
    portal.on("pageerror", () => pageErrors.push("pageerror"));
    await portal.goto(base + editorPath);
    const priorKeys = await portal.evaluate(() => Object.keys(sessionStorage));
    await portal.locator("#client").fill("QA sintético");
    await portal.locator("#browser-run").click();
    for (const name of [
      "Memória de trabalho",
      "Canvas 2D",
      "Armazenamento de sessão",
    ]) {
      const row = portal
        .locator("#browser-results")
        .getByRole("row")
        .filter({ hasText: name });
      assert.ok((await row.innerText()).includes("Resposta esperada"));
    }
    assert.deepEqual(
      await portal.evaluate(() => Object.keys(sessionStorage)),
      priorKeys,
    );
    assert.equal(probeRequests.length, 0);
    await portal.locator("#browser-portal").click();
    await portal.waitForFunction(() =>
      document
        .getElementById("browser-results")
        .textContent.includes("Recurso validado em"),
    );
    assert.deepEqual(probeRequests, [
      { method: "GET", cookie: undefined, referer: undefined },
    ]);
    const onlineJson = await exportFile(portal, "#export-json", "online.json");
    const onlineData = JSON.parse(await readFile(onlineJson, "utf8"));
    assert.equal(onlineData.browserDiagnostics.portal.status, "passed");
    assert.equal(typeof onlineData.browserDiagnostics.portal.ms, "number");
    await importJson(portal, onlineJson);
    assert.ok(
      (await portal.locator("#browser-results").innerText()).includes(
        "Resultado importado; não reexecutado",
      ),
    );
    assert.equal(probeRequests.length, 1);
    await portal.locator("#browser-clear").click();
    assert.ok(
      (await portal.locator("#browser-results").innerText()).includes(
        "Nenhuma verificação",
      ),
    );
    assert.equal(await portal.locator("#client").inputValue(), "QA sintético");
    assert.equal(outsideRequests, 0);
    assert.equal(pageErrors.length, 0);
    console.log(
      "PASS: Chromium HTTP, real checksum response, Canvas 2D, memory and session storage, explicit request without cookies/referrer, import and clear; no external network.",
    );
  } finally {
    await online.close();
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
} finally {
  await browser.close();
  await rm(tmp, { recursive: true, force: true });
}
