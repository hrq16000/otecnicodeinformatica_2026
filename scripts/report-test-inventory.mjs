#!/usr/bin/env node
/**
 * INVENTÁRIO DE TESTES — prova de que cada runner coleta apenas o seu universo.
 *
 * Executa os "listers" oficiais (sem rodar teste algum) e registra números reais:
 *   • Vitest    → arquivos/testes por projeto (unit | integration | scripts)
 *   • Playwright→ arquivos/testes do diretório e2e
 *
 * Fail-closed:
 *   - Vitest coletando qualquer caminho sob e2e/ ou playwright/  → exit 1
 *   - Playwright coletando arquivo fora de e2e/                  → exit 1
 *   - Suíte crítica com zero testes                              → exit 1
 *
 * Saída: reports/test-inventory.json
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";

const ROOT = process.cwd();
const AQUISICAO_MINIMA = {
  "src/lib/funnelAnalytics.acquisition.test.ts": 4,
  "src/lib/funnelAnalytics.determinismo.test.ts": 2,
};
const rel = (p) => relative(ROOT, p).replaceAll("\\", "/");

function run(cmd, args) {
  return execFileSync(cmd, args, {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

// ── Vitest ────────────────────────────────────────────────────────────────
function vitestInventory() {
  const out = run("npx", ["vitest", "list", "--json"]);
  const json = JSON.parse(out.slice(out.indexOf("[")));
  const porProjeto = new Map();
  const aquisicao = Object.fromEntries(
    Object.keys(AQUISICAO_MINIMA).map((p) => [p, 0]),
  );
  const arquivos = new Set();
  for (const t of json) {
    const projeto = t.projectName || t.project || "unit";
    const arquivo = rel(resolve(ROOT, t.file ?? t.filepath ?? ""));
    arquivos.add(arquivo);
    if (projeto === "unit" && Object.prototype.hasOwnProperty.call(aquisicao, arquivo))
      aquisicao[arquivo] += 1;
    const p = porProjeto.get(projeto) ?? { arquivos: new Set(), testes: 0 };
    p.arquivos.add(arquivo);
    p.testes += 1;
    porProjeto.set(projeto, p);
  }
  return {
    arquivos: [...arquivos].sort(),
    testes: json.length,
    aquisicao,
    projetos: Object.fromEntries(
      [...porProjeto].map(([k, v]) => [
        k,
        { arquivos: v.arquivos.size, testes: v.testes },
      ]),
    ),
  };
}

// ── Playwright ────────────────────────────────────────────────────────────
function playwrightInventory() {
  const out = run("npx", ["playwright", "test", "--list", "--reporter=json"]);
  const json = JSON.parse(out.slice(out.indexOf("{")));
  const arquivos = new Set();
  let testes = 0;
  // O reporter JSON emite `file` relativo ao testDir do projeto; para provar
  // isolamento precisamos do caminho real relativo à raiz do repositório.
  const testDir = json.config?.projects?.[0]?.testDir ?? resolve(ROOT, "e2e");
  const walk = (suites = []) => {
    for (const s of suites) {
      if (s.file) arquivos.add(rel(resolve(testDir, s.file)));
      testes += (s.specs ?? []).length;
      walk(s.suites);
    }
  };
  walk(json.suites);
  return { arquivos: [...arquivos].sort(), testes };
}

const vitest = vitestInventory();
const playwright = playwrightInventory();

const vitestVazouE2e = vitest.arquivos.filter((f) =>
  /^(e2e|playwright)\//.test(f),
);
const playwrightVazouUnit = playwright.arquivos.filter(
  (f) => !/^e2e\//.test(f),
);

const relatorio = {
  geradoEm: new Date().toISOString(),
  vitest: { ...vitest, arquivosTotais: vitest.arquivos.length },
  playwright: { ...playwright, arquivosTotais: playwright.arquivos.length },
  vereditos: {
    vitestColetouPlaywright: vitestVazouE2e.length > 0,
    playwrightColetouUnit: playwrightVazouUnit.length > 0,
    suiteVazia: vitest.testes === 0 || playwright.testes === 0,
    aquisicaoIncompleta: Object.entries(AQUISICAO_MINIMA).some(
      ([arquivo, minimo]) => vitest.aquisicao[arquivo] < minimo,
    ),
  },
};

mkdirSync("reports", { recursive: true });
writeFileSync(
  "reports/test-inventory.json",
  JSON.stringify(relatorio, null, 2) + "\n",
);

console.log(
  `Vitest      : ${vitest.arquivos.length} arquivos / ${vitest.testes} testes`,
);
for (const [p, v] of Object.entries(vitest.projetos)) {
  console.log(`  [${p}] ${v.arquivos} arquivos / ${v.testes} testes`);
}
console.log(
  `Playwright  : ${playwright.arquivos.length} arquivos / ${playwright.testes} testes`,
);

for (const [arquivo, minimo] of Object.entries(AQUISICAO_MINIMA)) {
  console.log(
    `  [unit] ${arquivo}: ${vitest.aquisicao[arquivo]}/${minimo} testes mínimos`,
  );
}

const falhas = [];
for (const [arquivo, minimo] of Object.entries(AQUISICAO_MINIMA)) {
  if (vitest.aquisicao[arquivo] < minimo) {
    falhas.push(
      `Regressão de aquisição/determinismo fora da suíte unit: ${arquivo} (${vitest.aquisicao[arquivo]}/${minimo})`,
    );
  }
}
if (vitestVazouE2e.length)
  falhas.push(`Vitest coletou specs Playwright: ${vitestVazouE2e.join(", ")}`);
if (playwrightVazouUnit.length)
  falhas.push(
    `Playwright coletou testes fora de e2e/: ${playwrightVazouUnit.join(", ")}`,
  );
if (vitest.testes === 0)
  falhas.push("Vitest coletou ZERO testes (falso verde).");
if (playwright.testes === 0)
  falhas.push("Playwright coletou ZERO testes (falso verde).");

if (falhas.length) {
  console.error("\nFAIL — isolamento de runners violado:");
  for (const f of falhas) console.error(` • ${f}`);
  process.exit(1);
}
console.log("\nPASS — cada runner coleta apenas o seu universo.");
