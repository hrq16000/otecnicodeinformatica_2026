import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const baseRef = process.env.GITHUB_BASE_REF || "main";
const base = "origin/" + baseRef;
// O checkout de pull_request no Actions usa o merge commit como HEAD.
// O diff base→HEAD evita depender de merge-base, que pode não existir em clones rasos.
const changedFiles = execFileSync("git", ["diff", "--name-only", base, "HEAD"], {
  encoding: "utf8",
})
  .split(/\r?\n/)
  .map((file) => file.trim())
  .filter(Boolean);

const routesByFile = new Map([
  ["src/routes/index.tsx", ["/"]],
  ["src/routes/seguranca-eletronica.tsx", ["/seguranca-eletronica"]],
  ["src/pages/ProjecttSecurityCampaign.tsx", ["/seguranca-eletronica"]],
  ["src/components/ProjecttFunnel.tsx", ["/seguranca-eletronica"]],
  ["src/pages/projectt/markup.html", ["/seguranca-eletronica"]],
  ["public/campaigns/projectt/assets/projectt-access.webp", ["/seguranca-eletronica"]],
  ["public/campaigns/projectt/assets/projectt-app.webp", ["/seguranca-eletronica"]],
  ["public/campaigns/projectt/assets/projectt-dashboard.webp", ["/seguranca-eletronica"]],
  ["public/campaigns/projectt/assets/projectt-logo.webp", ["/seguranca-eletronica"]],
  ["public/campaigns/projectt/assets/projectt-presentation.mp4", ["/seguranca-eletronica"]],
  ["public/campaigns/projectt/assets/projectt-product-motion.mp4", ["/seguranca-eletronica"]],
  ["public/campaigns/projectt/assets/projectt-video-poster.webp", ["/seguranca-eletronica"]],
  ["src/lib/os/osPrehydration.ts", ["/ordem-de-servico"]],
  ["src/pages/Index.tsx", ["/"]],
  ["src/routes/problemas.tsx", ["/problemas"]],
  ["src/pages/problemas/ProblemasHub.tsx", ["/problemas"]],
  ["src/routes/problemas_.tela-azul.tsx", ["/problemas/tela-azul"]],
  ["src/pages/ProblemaPage.tsx", ["/problemas/tela-azul"]],
  ["src/pages/problemas/ClusterProblemaPage.tsx", ["/problemas/tela-azul"]],
  ["src/routes/empresas.tsx", ["/empresas"]],
  ["src/pages/Empresas.tsx", ["/empresas"]],
  ["src/routes/assistencia-tecnica-curitiba.tsx", ["/assistencia-tecnica-curitiba"]],
  ["src/pages/AssistenciaTecnicaCuritiba.tsx", ["/assistencia-tecnica-curitiba"]],
  ["src/routes/termos-e-condicoes.tsx", ["/termos-e-condicoes"]],
  ["src/pages/TermosCondicoes.tsx", ["/termos-e-condicoes"]],
  ["src/routes/oferta-suporte-curitiba.tsx", ["/oferta-suporte-curitiba"]],
  ["src/pages/OfertaSuporteCuritiba.tsx", ["/oferta-suporte-curitiba"]],
  ["src/routes/servicos_.manutencao-preventiva-empresas.tsx", ["/servicos/manutencao-preventiva-empresas"]],
  ["src/routes/servicos_.backup-para-empresas.tsx", ["/servicos/backup-para-empresas"]],
  ["src/routes/servicos_.redes-e-wifi.tsx", ["/servicos/redes-e-wifi"]],
  ["src/pages/servicos/ServicoCore.tsx", [
    "/servicos/manutencao-preventiva-empresas",
    "/servicos/backup-para-empresas",
    "/servicos/redes-e-wifi",
  ]],
  ["src/routes/bairros_.batel.tsx", ["/bairros/batel"]],
  ["src/pages/bairros/Batel.tsx", ["/bairros/batel"]],
  ["src/routes/bairros_.agua-verde.tsx", ["/bairros/agua-verde"]],
  ["src/pages/bairros/AguaVerde.tsx", ["/bairros/agua-verde"]],
  ["src/pages/bairros/AguaVerdeBairro.tsx", ["/bairros/agua-verde"]],
  ["src/routes/tecnico-informatica-sao-jose-pinhais.tsx", ["/tecnico-informatica-sao-jose-pinhais"]],
  ["src/pages/TecnicoInformaticaSaoJosePinhais.tsx", ["/tecnico-informatica-sao-jose-pinhais"]],
]);

function isDocumentationOrTest(file) {
  return /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(file) ||
    /^(docs|e2e)\//.test(file) ||
    /^\.github\/workflows\//.test(file) ||
    /^\.lighthouseci/.test(file) ||
    /^scripts\/__tests__\//.test(file) ||
    /^(AGENTS\.md|README\.md|\.gitignore)$/.test(file) ||
    [
      // Alterações do runner/dependências são validadas pelo build + verify, sem matriz global de páginas.
      "package.json",
      "package-lock.json",
      "scripts/run-ts.mjs",
      "scripts/prepare-lighthouse-pr.mjs",
      "scripts/check-performance-budgets.mjs",
      "scripts/check-perf-regression.mjs",
      "scripts/report-lighthouse-summary.mjs",
    ].includes(file);
}

const selectedRoutes = new Set();
let fullMatrix = changedFiles.length === 0;

for (const file of changedFiles) {
  const mapped = routesByFile.get(file);
  if (mapped) {
    for (const route of mapped) selectedRoutes.add(route);
    continue;
  }
  if (isDocumentationOrTest(file)) continue;
  // Mudança compartilhada ou rota não mapeada: preservar a matriz completa.
  fullMatrix = true;
}

// PRs exclusivamente documentais/CI usam Home como smoke barato, sem auditar todas as rotas.
if (!fullMatrix && selectedRoutes.size === 0) selectedRoutes.add("/");

const runnerTemp = process.env.RUNNER_TEMP || process.cwd();
mkdirSync(runnerTemp, { recursive: true });
const configFiles = [
  ["desktop", "lighthouserc.json"],
  ["mobile", "lighthouserc.mobile.json"],
];
let allSelectedUrls = [];

for (const [device, source] of configFiles) {
  const config = JSON.parse(readFileSync(source, "utf8"));
  const sourceUrls = config.ci.collect.url;
  const selectedUrls = fullMatrix
    ? sourceUrls
    : [
        ...sourceUrls.filter((url) => selectedRoutes.has(new URL(url).pathname)),
        ...[...selectedRoutes]
          .filter((route) => !sourceUrls.some((url) => new URL(url).pathname === route))
          .map((route) => new URL(route, sourceUrls[0]).toString()),
      ];

  if (selectedUrls.length === 0) {
    throw new Error("No Lighthouse URL matched the changed route scope for " + device + ".");
  }

  config.ci.collect.url = selectedUrls;
  allSelectedUrls = selectedUrls;
  writeFileSync(
    join(runnerTemp, "lhci-pr-" + device + ".json"),
    JSON.stringify(config, null, 2) + "\n",
  );
}

const uniqueRoutes = [...new Set(allSelectedUrls.map((url) => new URL(url).pathname))];
const diagnostic = !fullMatrix && uniqueRoutes.length > 0 && uniqueRoutes.length <= 3;
const diagnosticPath = join(runnerTemp, "lighthouse-pr-diagnostic-routes.txt");
writeFileSync(diagnosticPath, diagnostic ? uniqueRoutes.join("\n") + "\n" : "");

const scope = fullMatrix ? "full" : "changed-routes";
const repetitions = JSON.parse(readFileSync(configFiles[0][1], "utf8")).ci.collect.numberOfRuns;
const summaryLines = [
  "## Lighthouse PR — escopo de execução",
  "",
  "- Escopo: " + scope,
  "- Rotas verificadas: " + uniqueRoutes.length,
  "- Repetições por rota/dispositivo: " + repetitions,
  "- Assertions e limites: herdados sem alteração dos arquivos LHCI oficiais.",
  "",
  ...uniqueRoutes.map((route) => "- " + route),
  "",
];
const summary = summaryLines.join("\n");
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    "scope=" + scope + "\ndiagnostic=" + (diagnostic ? "true" : "false") + "\nroute_count=" + uniqueRoutes.length + "\n",
  );
}
