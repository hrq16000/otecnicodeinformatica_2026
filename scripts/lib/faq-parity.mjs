import { CATEGORIES, LOCAIS, localizedFaqs } from "./category-local.mjs";

const norm = (s) =>
  String(s ?? "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const flatten = (n) =>
  Array.isArray(n)
    ? n.flatMap(flatten)
    : n && typeof n === "object"
      ? Array.isArray(n["@graph"])
        ? n["@graph"].flatMap(flatten)
        : [n]
      : [];

const typesOf = (n) =>
  Array.isArray(n?.["@type"]) ? n["@type"] : n?.["@type"] ? [n["@type"]] : [];

const visible = (html) =>
  norm(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );

// Mapa das FAQs esperadas por rota localizada (fonte única).
const expectedByRoute = new Map();
for (const cat of CATEGORIES) {
  for (const local of LOCAIS) {
    expectedByRoute.set(
      `/${cat.slug}/${local.slug}`,
      localizedFaqs(cat, local),
    );
  }
}

export function inspectFaqParity(route, html) {
  const errors = [];
  let pages = 0;
  let questions = 0;
  const blocks = [
    ...html.matchAll(
      /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ]
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  const faqNodes = blocks
    .flatMap(flatten)
    .filter((n) => typesOf(n).includes("FAQPage"));
  if (!faqNodes.length) {
    if (expectedByRoute.has(route))
      errors.push(
        `${route}: FAQPage ausente (esperado 5 perguntas localizadas)`,
      );
    return { errors, pages, questions };
  }
  if (faqNodes.length > 1)
    errors.push(`${route}: ${faqNodes.length} nós FAQPage (esperado 1)`);
  pages++;

  const text = visible(html);
  const entries = [].concat(faqNodes[0].mainEntity ?? []);
  const seen = new Set();
  for (const q of entries) {
    questions++;
    const name = norm(q?.name);
    if (!name) {
      errors.push(`${route}: Question sem name`);
      continue;
    }
    if (seen.has(name)) errors.push(`${route}: pergunta duplicada "${q.name}"`);
    seen.add(name);
    if (!text.includes(name))
      errors.push(`${route}: pergunta fora do conteúdo visível — "${q.name}"`);
    const answer = norm(q?.acceptedAnswer?.text)
      .split(" ")
      .slice(0, 12)
      .join(" ");
    if (!answer) errors.push(`${route}: resposta ausente para "${q.name}"`);
    else if (!text.includes(answer))
      errors.push(`${route}: resposta fora do conteúdo visível — "${q.name}"`);
  }

  // 1:1 estrito nas rotas localizadas.
  const expected = expectedByRoute.get(route);
  if (expected) {
    const expectedNorm = expected.map((f) => norm(f.q));
    if (entries.length !== expected.length)
      errors.push(
        `${route}: FAQPage com ${entries.length} perguntas (esperado ${expected.length})`,
      );
    for (const e of expectedNorm) {
      if (!seen.has(e))
        errors.push(`${route}: pergunta esperada ausente do JSON-LD — "${e}"`);
    }
    for (const s of seen) {
      if (!expectedNorm.includes(s))
        errors.push(`${route}: pergunta extra no JSON-LD — "${s}"`);
    }
  }
  return { errors, pages, questions };
}
