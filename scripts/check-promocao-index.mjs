#!/usr/bin/env node
/**
 * GATE — PROMOÇÃO noindex → index (fail-closed).
 *
 * Toda URL editorial marcada como INDEXÁVEL (EDITORIAL_WAVE) precisa sustentar
 * os critérios objetivos da política de promoção:
 *   • >= 700 palavras próprias no corpo;
 *   • similaridade de corpo <= 0.60 contra qualquer outro artigo indexável;
 *   • fonte primária registrada (blogEditorialSources.ts);
 *   • capa registrada (blogEditorialCovers.ts);
 *   • ponte no Atlas / links de entrada declarados.
 *
 * Falhar aqui significa: o artigo não pode estar indexável. Volta a noindex
 * ou é reescrito. Não há exceção silenciosa.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { EDITORIAL_WAVE } from "./lib/editorial-wave.mjs";
import { getBlogPosts } from "./prerender-cities.mjs";
import {
  articleEvidenceIssues,
  isInheritedPromotionDebt,
  readEditorialEvidence,
  repositorySourceIssues,
} from "./lib/editorial-promotion-evidence.mjs";

const ROOT = process.cwd();
const read = (p) =>
  existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "";

// Dívida herdada: artigos que JÁ estavam indexáveis quando a política de
// promoção passou a ser medida. Ficam registrados como exceção explícita e
// aparecem no relatório como dívida a quitar. Nenhuma promoção NOVA pode
// entrar aqui — slug novo fora do padrão quebra o build.
const BASELINE_PATH = "config/promocao-index-baseline.json";
const baseline = new Set(
  (JSON.parse(read(BASELINE_PATH) || '{"legado":[]}').legado ?? []).map((x) =>
    typeof x === "string" ? x : x.slug,
  ),
);

const MIN_PALAVRAS = 700;
const MAX_SIM = 0.6;

const STOPWORDS = new Set(
  (
    "a o e de da do das dos em no na nos nas um uma uns umas para por com sem que se ao aos à às " +
    "os as ou como mais menos muito pouco já não sim seu sua seus suas ele ela eles elas isso isto " +
    "esse essa este esta aquele aquela quando onde qual quais quem porque pois entre sobre até " +
    "também depois antes cada todo toda todos todas ser está estão foi são pode podem deve devem " +
    "fazer faz feito ter tem têm há vai vão nesse nessa neste nesta pelo pela pelos pelas"
  ).split(/\s+/),
);

const tokenize = (txt) =>
  txt
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w));

const contarPalavras = (txt) =>
  txt.split(/\s+/).filter((w) => w.length > 1).length;

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter += 1;
  return inter / (a.size + b.size - inter);
}

const { posts, duplicates } = await getBlogPosts();
if (duplicates.length) {
  console.error(
    `[check:promocao-index] colisões editoriais inesperadas: ${duplicates.join(", ")}`,
  );
  process.exit(1);
}

const artigos = new Map(posts.map((post) => [post.slug, post.raw]));

const textoVisivel = (raw) =>
  raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\{[^{}]{0,120}\}/g, " ")
    .replace(/[{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const srcFontes = read("src/lib/blogEditorialSources.ts");
const srcCapas = read("src/lib/blogEditorialCovers.ts");
const srcAtlas = read("src/lib/atlasPontesArtigos.ts");
const srcInbound = read("src/lib/editorialInboundLinks.ts");
const srcClusters = read("src/lib/editorialClusters.ts");
const temRegistro = (src, slug) =>
  src.includes(`"${slug}"`) ||
  src.includes(`/${slug}"`) ||
  src.includes(`/${slug}'`);

const perfis = [];
const erros = [];
const evidence = readEditorialEvidence(srcFontes);
const repositorySources = JSON.parse(
  read("config/editorial-primary-repository-sources.json") || '{"sources": []}',
).sources;
const fail = (message, slugs = []) => erros.push({ message, slugs });
for (const issue of repositorySourceIssues(evidence, repositorySources))
  fail(issue);

for (const item of EDITORIAL_WAVE) {
  const raw = artigos.get(item.slug);
  if (!raw) {
    fail(
      `${item.slug}: indexável, mas sem conteúdo localizado nas fontes de artigos.`,
      [item.slug],
    );
    continue;
  }
  const texto = textoVisivel(raw);
  const tokens = tokenize(texto);
  const palavras = contarPalavras(texto);
  perfis.push({ slug: item.slug, tokens: new Set(tokens), palavras });

  if (palavras < MIN_PALAVRAS) {
    fail(
      `${item.slug}: ${palavras} palavras no corpo (mínimo ${MIN_PALAVRAS}).`,
      [item.slug],
    );
  }
  if (!temRegistro(srcFontes, item.slug))
    fail(`${item.slug}: sem fonte primária registrada.`, [item.slug]);
  // Evidência de revisão é obrigatória, inclusive para o estoque anteriormente aprovado.
  for (const issue of articleEvidenceIssues(evidence, item.slug))
    fail(`${item.slug}: ${issue}.`);
  if (!temRegistro(srcCapas, item.slug))
    fail(`${item.slug}: sem capa registrada.`, [item.slug]);
  if (
    !temRegistro(srcAtlas, item.slug) &&
    !temRegistro(srcInbound, item.slug) &&
    !temRegistro(srcClusters, item.slug)
  ) {
    fail(`${item.slug}: sem ponte no Atlas nem links de entrada declarados.`, [
      item.slug,
    ]);
  }
}

for (let i = 0; i < perfis.length; i += 1) {
  for (let j = i + 1; j < perfis.length; j += 1) {
    const s = jaccard(perfis[i].tokens, perfis[j].tokens);
    if (s > MAX_SIM) {
      fail(
        `${perfis[i].slug} × ${perfis[j].slug}: similaridade ${s.toFixed(2)} acima do teto ${MAX_SIM}.`,
        [perfis[i].slug, perfis[j].slug],
      );
    }
  }
}

const bloqueantes = erros
  .filter((e) => !isInheritedPromotionDebt(e.slugs, baseline))
  .map((e) => e.message);
const divida = erros
  .filter((e) => isInheritedPromotionDebt(e.slugs, baseline))
  .map((e) => e.message);

for (const d of divida)
  console.warn(`[check:promocao-index] dívida herdada: ${d}`);

if (bloqueantes.length) {
  console.error(
    `\n[check:promocao-index] ${bloqueantes.length} promoção(ões) fora da política:`,
  );
  for (const e of bloqueantes) console.error(`  ✗ ${e}`);
  process.exit(1);
}

console.log(
  `[check:promocao-index] OK — ${EDITORIAL_WAVE.length} indexável(is) · 0 promoção fora da política · ${divida.length} pendência(s) de dívida herdada.`,
);
