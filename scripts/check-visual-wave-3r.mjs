// ─────────────────────────────────────────────────────────────
// GATE — RODADA 3R (sistema visual das páginas de sintomas)
//
// Valida, sobre o código-fonte das páginas do cluster /problemas/*:
//   • hub, dois owners dedicados e 13 sintomas do template (zero URL nova);
//   • padrão visual presente nas duas (eyebrow, resumo, CTA, TrustStrip, sumário);
//   • alerta de risco na página notebook-nao-liga;
//   • nenhum procedimento invasivo/perigoso recomendado;
//   • no máximo três CTAs de triagem por página;
//   • TrustStrip sem duplicação;
//   • WebPage + FAQPage não vazio; nenhum Service/Offer/preço;
//   • breadcrumb de Problemas aponta para o hub existente;
//   • páginas de serviço sem template de sintoma.
// ─────────────────────────────────────────────────────────────
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { JSDOM } from "jsdom";
import { PROBLEMAS } from "./lib/curated-urls.mjs";
import {
  prepararSsr,
  htmlDaRota,
  statusDaRota,
  abortarSeBloqueado,
} from "./lib/ssr-harness.mjs";
import {
  parseNos,
  tiposDoGrafo,
  faqSchema,
} from "./lib/schema-fingerprint.mjs";

const errors = [];
const ok = [];
const fail = (m) => errors.push(m);
const pass = (m) => ok.push(m);

const DIR = "src/pages/problemas";
const OWNERS = ["ComputadorLento.tsx", "NotebookNaoLiga.tsx"];
const ESPERADAS = [...OWNERS, "ClusterProblemaPage.tsx", "ProblemasHub.tsx"].sort();
const rotas = PROBLEMAS.map((p) => p.path);
const hub = "/problemas";
const sintomas = rotas.filter((p) => p !== hub);
const dedicadas = new Set([
  "/problemas/computador-lento",
  "/problemas/notebook-nao-liga",
]);

// ── 1. Escopo: hub, dois owners e template compartilhado ──────
const arquivos = existsSync(DIR)
  ? readdirSync(DIR).filter((f) => f.endsWith(".tsx")).sort()
  : [];
if (arquivos.join(",") !== ESPERADAS.join(",")) {
  fail(`Arquivos do cluster divergentes: ${arquivos.join(", ") || "nenhum"}`);
}
if (
  sintomas.length !== 15 ||
  new Set(rotas).size !== 16 ||
  !rotas.includes(hub) ||
  [...dedicadas].some((p) => !sintomas.includes(p))
) {
  fail("Inventário de sintomas divergente: esperado hub + 15 curados.");
}
for (const path of sintomas) {
  const slug = path.slice("/problemas/".length);
  if (!existsSync(`src/routes/problemas_.${slug}.tsx`)) {
    fail(`${path}: wrapper de rota não encontrado.`);
  }
}
if (!existsSync("src/routes/problemas.tsx")) fail("Hub sem rota.");
if (!existsSync("src/routes/problemas_.$slug.tsx")) fail("Template sem rota.");
pass("Escopo separado: hub, owners dedicados e template.");

// Procedimentos perigosos que nunca podem ser recomendados.
const PERIGOSOS = [
  /secador de cabelo/i,
  /\bfreezer\b/i,
  /\breflow\b/i,
  /curto\s+(nos?\s+)?pinos/i,
  /aquecer a placa/i,
  /remova a bateria interna/i,
  /desmonte o (notebook|computador)/i,
  /fonte improvisada/i,
];
const SCHEMAS_PROIBIDOS = [/"@type":\s*"Service"/, /"@type":\s*"Offer"/, /"@type":\s*"Product"/, /"@type":\s*"HowTo"/, /aggregateRating/];

for (const arquivo of OWNERS.filter((f) => arquivos.includes(f))) {
  const src = readFileSync(`${DIR}/${arquivo}`, "utf8");
  const nome = arquivo.replace(".tsx", "");

  // Padrão visual compartilhado
  for (const [rotulo, re] of [
    ["TrustStrip", /<TrustStrip\s*\/>/],
    ["sumário navegável", /<PageTableOfContents/],
    ["WebPage schema", /SCHEMA_SLOTS\.webPage/],
    ["FAQPage schema", /SCHEMA_SLOTS\.faq/],
    ["breadcrumb visual", /<Breadcrumbs/],
  ]) {
    if (re.test(src)) pass(`${nome}: ${rotulo} presente.`);
    else fail(`${nome}: ${rotulo} ausente.`);
  }

  // TrustStrip sem duplicação
  const trust = (src.match(/<TrustStrip\s*\/>/g) ?? []).length;
  if (trust > 1) fail(`${nome}: TrustStrip duplicada (${trust} ocorrências).`);

  // O hub existe; sintomas devem apontar para ele.
  if (!/label:\s*"Problemas",\s*href:\s*"\/problemas"/.test(src)) {
    fail(`${nome}: breadcrumb deve linkar para o hub /problemas.`);
  }
  if (/label:\s*"Serviços"/.test(src)) {
    fail(`${nome}: "Serviços" não pode ser o nível pai do breadcrumb.`);
  }

  // CTAs de triagem: máximo três
  const ctas = (src.match(/ctaLocation:\s*"problema_/g) ?? []).length;
  if (ctas === 0) fail(`${nome}: nenhum CTA de triagem com contexto encontrado.`);
  else if (ctas > 3) fail(`${nome}: ${ctas} CTAs de triagem (máximo 3).`);
  else pass(`${nome}: ${ctas} CTA(s) de triagem dentro do limite.`);

  // FAQ não vazio
  const faqs = (src.match(/question:/g) ?? []).length;
  if (faqs < 3) fail(`${nome}: FAQPage com poucas perguntas (${faqs}).`);

  // Schemas proibidos
  for (const re of SCHEMAS_PROIBIDOS) {
    if (re.test(src)) fail(`${nome}: schema proibido em página de sintoma (${re}).`);
  }
  if (/R\$\s?\d/.test(src)) fail(`${nome}: página de sintoma não pode exibir preço.`);

  // Segurança técnica
  for (const re of PERIGOSOS) {
    if (re.test(src)) fail(`${nome}: procedimento invasivo/perigoso mencionado como orientação (${re}).`);
  }
}

// ── 2. Notebook não liga: alerta de risco antes das orientações ──
const notebook = existsSync(`${DIR}/NotebookNaoLiga.tsx`) ? readFileSync(`${DIR}/NotebookNaoLiga.tsx`, "utf8") : "";
if (notebook) {
  const alerta = notebook.indexOf('id="nao-insistir"');
  const testes = notebook.indexOf('id="testes"');
  if (alerta === -1) fail("notebook-nao-liga: alerta de risco ausente.");
  else if (testes !== -1 && alerta > testes) fail("notebook-nao-liga: alerta de risco deve vir antes das verificações.");
  else pass("notebook-nao-liga: alerta de risco antes das orientações.");

  if (!/role="alert"/.test(notebook)) fail("notebook-nao-liga: alerta de risco sem role=\"alert\".");
  for (const rota of ["/servicos/manutencao-de-notebook", "/servicos/recuperacao-de-dados"]) {
    if (!notebook.includes(rota)) fail(`notebook-nao-liga: link obrigatório ausente (${rota}).`);
  }
}

// ── 3. Regressão: páginas de serviço sem template de sintoma ──
const servicosDir = "src/pages/servicos";
if (existsSync(servicosDir)) {
  for (const f of readdirSync(servicosDir).filter((x) => x.endsWith(".tsx"))) {
    const src = readFileSync(`${servicosDir}/${f}`, "utf8");
    if (/data-cta-location="problema_|ctaLocation:\s*"problema_/.test(src)) fail(`${f}: página de serviço com CTA exclusivo de sintoma.`);
  }
  pass("Páginas de serviço sem elementos exclusivos do template de sintoma.");
}

// ── 4. Template e hub: contratos reais + HTML SSR de todo o inventário ──
const templatePath = `${DIR}/ClusterProblemaPage.tsx`;
const template = existsSync(templatePath) ? readFileSync(templatePath, "utf8") : "";
for (const [nome, re] of [
  ["WebPage", /SCHEMA_SLOTS\.webPage/],
  ["FAQPage", /SCHEMA_SLOTS\.faq/],
  ["breadcrumb", /<Breadcrumbs/],
  ["triagem contextual", /portalCta\(/],
  ["verificações", /dados\.antesDeChamar\.map/],
  ["limites de segurança", /dados\.naoFaca\.map/],
]) {
  if (!re.test(template)) fail(`Template: ${nome} ausente.`);
}
for (const re of SCHEMAS_PROIBIDOS) {
  if (re.test(template)) fail(`Template: schema proibido (${re}).`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

await prepararSsr(rotas);
abortarSeBloqueado("visual-wave-3r");
for (const path of rotas) {
  const html = htmlDaRota(path);
  if (!html || statusDaRota(path) !== 200) {
    fail(`${path}: SSR indisponível ou não-200.`);
    continue;
  }
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const main = doc.querySelector("main");
  if (!main || main.querySelectorAll("h1").length !== 1) {
    fail(`${path}: H1/main ausente ou duplicado.`);
    dom.window.close();
    continue;
  }
  const nav = main.querySelector('nav[aria-label="breadcrumb" i]');
  if (!nav || !nav.textContent.includes("Problemas")) {
    fail(`${path}: breadcrumb ausente.`);
  } else if (path !== hub && !nav.querySelector('a[href="/problemas"]')) {
    fail(`${path}: link para o hub ausente.`);
  }
  const graph = parseNos(html);
  const types = tiposDoGrafo(graph);
  if (types.includes("PARSE_ERROR") || !types.includes("BreadcrumbList")) {
    fail(`${path}: JSON-LD inválido ou breadcrumb ausente.`);
  }
  for (const type of ["Service", "Offer", "Product", "HowTo"]) {
    if (types.includes(type)) fail(`${path}: schema ${type} incompatível.`);
  }
  if (path === hub) {
    for (const symptom of sintomas) {
      if (!main.querySelector(`a[href="${symptom}"]`)) {
        fail(`Hub: link para ${symptom} ausente.`);
      }
    }
  } else {
    const faq = faqSchema(graph);
    const faqNodes = graph.filter((n) => [n["@type"]].flat().includes("FAQPage"));
    if (!types.includes("WebPage") || faqNodes.length !== 1 || !faq ||
        faq.length < 3 || faq.some((f) => !f.q || !f.a)) {
      fail(`${path}: WebPage/FAQPage ausente, duplicado ou incompleto.`);
    }
    const ctas = [...main.querySelectorAll('a[data-wa-funnel="required"]')];
    if (!ctas.length || ctas.some((a) =>
      a.getAttribute("data-ai-entry-route") !== path ||
      !a.getAttribute("data-cta-location") ||
      !a.getAttribute("data-wa-message")
    )) {
      fail(`${path}: CTA contextual ausente ou sem contexto de origem.`);
    }
    if (dedicadas.has(path) && ctas.filter((a) =>
      (a.getAttribute("data-cta-location") || "").startsWith("problema_")
    ).length > 3) {
      fail(`${path}: mais de três CTAs dedicados.`);
    }
    for (const link of main.querySelectorAll('a[href*="wa.me"], a[href*="api.whatsapp.com"], a[href*="web.whatsapp.com"]')) {
      if (link.getAttribute("data-wa-funnel") !== "required") {
        fail(`${path}: WhatsApp sem funil obrigatório.`);
      }
    }
    if (!dedicadas.has(path)) {
      const before = main.querySelector('[aria-labelledby="antes"]');
      const avoid = main.querySelector('[aria-labelledby="nao-faca"]');
      if (!before?.querySelector("li") || !avoid?.querySelector("li")) {
        fail(`${path}: verificações ou limites ausentes.`);
      }
      // Advertências em "O que evitar" não são recomendações perigosas.
      for (const re of PERIGOSOS) {
        if (re.test(before?.textContent || "")) {
          fail(`${path}: procedimento perigoso nas verificações (${re}).`);
        }
      }
    }
  }
  dom.window.close();
}
pass("Cobertura SSR do hub e dos 15 sintomas curados.");

// ── Relatório ────────────────────────────────────────────────
console.log(`\nGATE check:visual-wave-3r — ${ok.length} verificações OK`);
ok.forEach((m) => console.log(`  ✓ ${m}`));
if (errors.length) {
  console.error(`\n${errors.length} falha(s):`);
  errors.forEach((m) => console.error(`  ✗ ${m}`));
  process.exit(1);
}
console.log("\nRODADA 3R: padrão visual de sintomas validado.\n");
