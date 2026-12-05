#!/usr/bin/env node
/**
 * GATE — Paridade 1:1 entre FAQPage (JSON-LD) e a FAQ visível.
 *
 * Cobre todas as páginas do dist/ que declaram FAQPage e exige:
 *   • cada pergunta do JSON-LD presente no conteúdo visível;
 *   • cada resposta (trecho inicial) presente no conteúdo visível;
 *   • nenhuma pergunta visível fora do JSON-LD (1:1 nos dois sentidos)
 *     nas famílias localizadas (serviço × cidade/bairro);
 *   • no máximo um nó FAQPage por página e perguntas sem duplicatas.
 *
 * Uso: node scripts/check-faq-parity.mjs [dist]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { inspectFaqParity } from "./lib/faq-parity.mjs";

const DIST = path.resolve(process.argv[2] || "dist");
if (!existsSync(DIST)) {
  console.error(`BLOQUEADO: ${DIST} não existe — rode "npm run build" antes.`);
  process.exit(1);
}

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const full = path.join(dir, e);
    if (statSync(full).isDirectory()) walk(full);
    else if (e.endsWith(".html")) files.push(full);
  }
})(DIST);

const errors = [];
let pages = 0;
let questions = 0;

for (const file of files.sort()) {
  const rel =
    "/" +
    path
      .relative(DIST, file)
      .replace(/index\.html$/, "")
      .replace(/\\/g, "/");
  const route = rel.replace(/\/$/, "") || "/";
  const result = inspectFaqParity(route, readFileSync(file, "utf8"));
  errors.push(...result.errors);
  pages += result.pages;
  questions += result.questions;
}

if (errors.length) {
  console.error(`BLOQUEADO — ${errors.length} divergência(s) de FAQ 1:1:`);
  errors.slice(0, 40).forEach((e) => console.error(`  • ${e}`));
  if (errors.length > 40) console.error(`  … +${errors.length - 40}`);
  process.exit(1);
}

console.log(
  `OK — ${questions} perguntas em ${pages} FAQPage(s) com paridade 1:1 com o conteúdo visível.`,
);
