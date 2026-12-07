#!/usr/bin/env node
/**
 * RELATÓRIO PÓS-DEPLOY — RICH RESULTS E CONSISTÊNCIA NAP/ORGANIZATION
 *
 * Valida no HTML estático das P0 + /precos-e-politicas:
 *   - FAQPage: presente, com mainEntity não vazio e respostas com texto
 *   - Home: catálogo ItemList de serviços e LocalBusiness da marca;
 *   - demais P0 + preços: Service com provider Organization ou LocalBusiness
 *     da própria rota, vinculado e consistente com a Organization oficial
 *   - Organization/LocalBusiness: @id único, name, url, telephone e areaServed
 *     idênticos em todas as páginas (NAP consistente)
 *   - ausência de rating/review inventados
 *
 * Uso: node scripts/report-post-deploy.mjs [dist]
 * Saída: reports/post-deploy-rich-results.md (+ exit 1 em inconsistência)
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { P0_PATHS, PRECOS_PATH, BASE_URL } from "./lib/priority-urls.mjs";
import { PRIORITY_FAQ_PATHS } from "./lib/priority-faq.mjs";

/** Só exigimos FAQPage onde a página realmente exibe perguntas frequentes. */
const FAQ_EXPECTED = new Set(PRIORITY_FAQ_PATHS);

const DIST =
  process.argv[2] && !process.argv[2].startsWith("--")
    ? process.argv[2]
    : "dist";
const ORG_ID = `${BASE_URL}/#organization`;
const ROUTES = [...P0_PATHS, PRECOS_PATH];
const errors = [];
const warnings = [];
const rows = [];

if (!existsSync(DIST)) {
  console.error(
    `✖ ${DIST}/ ausente — rode "npm run build" antes do relatório.`,
  );
  process.exit(1);
}

const flatten = (node, acc = []) => {
  if (Array.isArray(node)) node.forEach((n) => flatten(n, acc));
  else if (node && typeof node === "object") {
    acc.push(node);
    if (Array.isArray(node["@graph"]))
      node["@graph"].forEach((n) => flatten(n, acc));
    for (const v of Object.values(node))
      if (v && typeof v === "object") flatten(v, acc);
  }
  return acc;
};

const napSignatures = new Map();

for (const path of ROUTES) {
  const file = join(
    DIST,
    path === "/" ? "" : path.replace(/^\//, ""),
    "index.html",
  );
  if (!existsSync(file)) {
    errors.push(`${path}: HTML estático ausente em ${DIST}`);
    rows.push({ path, faq: "—", service: "—", nap: "ausente" });
    continue;
  }
  const html = readFileSync(file, "utf8");
  const nodes = [];
  for (const m of html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    try {
      flatten(JSON.parse(m[1].trim()), nodes);
    } catch (e) {
      errors.push(`${path}: JSON-LD inválido (${e.message})`);
    }
  }
  const typed = (t) =>
    nodes.filter((n) => [].concat(n["@type"] ?? []).includes(t));

  // FAQPage
  const faqs = typed("FAQPage");
  const faqQuestions = faqs.flatMap((f) => [].concat(f.mainEntity ?? []));
  const faqExpected = FAQ_EXPECTED.has(path);
  if (!faqs.length && faqExpected) errors.push(`${path}: FAQPage ausente`);
  else if (!faqs.length)
    warnings.push(`${path}: sem bloco de FAQ visível — FAQPage não aplicável`);
  else if (!faqQuestions.length) errors.push(`${path}: FAQPage sem mainEntity`);
  else {
    const empty = faqQuestions.filter(
      (q) => !q?.name || !(q?.acceptedAnswer?.text || "").toString().trim(),
    );
    if (empty.length)
      errors.push(`${path}: ${empty.length} pergunta(s) de FAQ sem resposta`);
  }

  // Organization / LocalBusiness (NAP)
  const orgs = nodes.filter((n) =>
    []
      .concat(n["@type"] ?? [])
      .some((t) => ["Organization", "LocalBusiness"].includes(t)),
  );
  const org = orgs.find((o) => o["@id"] === ORG_ID) ?? orgs[0] ?? null;
  if (!org) errors.push(`${path}: Organization/LocalBusiness ausente`);
  else {
    if (org["@id"] !== ORG_ID)
      errors.push(`${path}: Organization @id "${org["@id"]}" ≠ ${ORG_ID}`);
    const signature = JSON.stringify({
      name: org.name ?? null,
      url: org.url ?? null,
      telephone: org.telephone ?? null,
      areaServed: org.areaServed ?? null,
      address: org.address ?? null,
    });
    napSignatures.set(path, signature);
  }

  // Service: a Home é um catálogo da organização, não um serviço único.
  // Não inventar Service ali para satisfazer o relatório. Exigir suas
  // entidades efetivas; nas demais rotas manter Service obrigatório.
  const services = typed("Service");
  const localId = `${BASE_URL}${path === "/" ? "/" : path}#localbusiness`;
  const local = typed("LocalBusiness").find((n) => n["@id"] === localId);
  const localMatches = Boolean(
    local &&
    org &&
    org["@id"] === ORG_ID &&
    local.parentOrganization?.["@id"] === ORG_ID &&
    typeof org.name === "string" &&
    org.name.trim() &&
    typeof org.telephone === "string" &&
    org.telephone.trim() &&
    local.name === org.name &&
    local.telephone === org.telephone,
  );
  let serviceSummary = services.length ? String(services.length) : "ausente";
  if (path === "/") {
    const catalog = typed("ItemList").find(
      (n) => n["@id"] === `${BASE_URL}/#services-list`,
    );
    const entries = catalog?.itemListElement;
    if (!localMatches)
      errors.push(
        `${path}: LocalBusiness da Home ausente ou divergente da Organization`,
      );
    if (
      !Array.isArray(entries) ||
      !entries.length ||
      catalog.numberOfItems !== entries.length ||
      new Set(entries.map((item) => item?.url)).size !== entries.length ||
      entries.some(
        (item, index) =>
          item?.["@type"] !== "ListItem" ||
          item.position !== index + 1 ||
          typeof item.name !== "string" ||
          !item.name.trim() ||
          typeof item.url !== "string" ||
          !item.url.startsWith(`${BASE_URL}/`),
      )
    ) {
      errors.push(`${path}: ItemList de serviços ausente ou inválido`);
    } else {
      serviceSummary = `catálogo (${entries.length} serviços)`;
    }
  } else if (!services.length) {
    errors.push(`${path}: Service ausente`);
  }
  for (const s of services) {
    const provider = s.provider?.["@id"] ?? s.provider?.url ?? null;
    if (provider !== ORG_ID && !(provider === localId && localMatches))
      errors.push(
        `${path}: Service.provider "${provider}" não resolve para a Organization oficial nem LocalBusiness vinculado`,
      );
  }

  // Ratings inventados
  if (nodes.some((n) => n.aggregateRating || n.review || n.reviews))
    errors.push(
      `${path}: contém aggregateRating/review — proibido sem prova verificável`,
    );

  rows.push({
    path,
    faq: faqs.length ? `${faqQuestions.length} perguntas` : "ausente",
    service: serviceSummary,
    nap: org ? "ok" : "ausente",
  });
}

const uniqueNap = new Set(napSignatures.values());
if (uniqueNap.size > 1) {
  errors.push(
    `NAP divergente entre páginas: ${[...napSignatures.entries()]
      .map(([p, s]) => `${p}=${s.slice(0, 120)}`)
      .join(" | ")}`,
  );
}

mkdirSync("reports", { recursive: true });
writeFileSync(
  "reports/post-deploy-rich-results.md",
  [
    `# Pós-deploy — rich results e NAP`,
    ``,
    `Gerado em ${new Date().toISOString()} sobre \`${DIST}/\`.`,
    ``,
    `| URL | FAQPage | Service | Organization |`,
    `| --- | --- | --- | --- |`,
    ...rows.map((r) => `| ${r.path} | ${r.faq} | ${r.service} | ${r.nap} |`),
    ``,
    `NAP consistente entre páginas: **${uniqueNap.size <= 1 ? "sim" : "não"}**`,
    ``,
    warnings.length
      ? `## Observações\n\n${warnings.map((w) => `- ${w}`).join("\n")}\n`
      : "",
    errors.length
      ? `## Falhas\n\n${errors.map((e) => `- ${e}`).join("\n")}`
      : `Sem falhas.`,
  ].join("\n"),
);

console.log("── Relatório pós-deploy (rich results + NAP) ──");
for (const r of rows)
  console.log(
    `  ${r.path}: FAQ ${r.faq} · Service ${r.service} · Org ${r.nap}`,
  );
for (const w of warnings) console.log(`  ⚠ ${w}`);
if (errors.length) {
  console.error(
    `\n✖ ${errors.length} problema(s):\n${errors.map((e) => `  · ${e}`).join("\n")}`,
  );
  process.exit(1);
}
console.log(
  "\n✔ FAQPage, catálogo/Service e NAP/Organization consistentes nas P0 e em /precos-e-politicas.",
);
